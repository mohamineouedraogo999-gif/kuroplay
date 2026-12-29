# Security Specification — KuroPlay Firestore Rules

## 1. Data Invariants
1. **Unicité & Propriété des Avis (`games/{gameId}/reviews/{userId}`)**:
   - L'identifiant de document `userId` doit correspondre exactement à `request.auth.uid` et au champ `userId` du payload.
   - `gameId` dans le payload doit correspondre au paramètre de chemin `{gameId}`.
   - Aucune donnée personnelle (email, téléphone, adresse) n'est stockée dans les avis publics.
   - `rating` est un entier compris entre `1` et `5`.
   - `comment` a une longueur comprise entre `3` et `1200` caractères.
   - `isPublic` vaut strictement `true`.
   - Les horodatages `createdAt` et `updatedAt` sont validés via `request.time`; `createdAt` et `userId` et `gameId` sont immuables lors des mises à jour.
2. **Intégrité des Statistiques (`gameStats/{gameId}`)**:
   - `gameId` du payload correspond au `{gameId}` du chemin.
   - Lors de la création, `downloadsCount` doit valoir exactement `1`.
   - Lors d'une mise à jour, `downloadsCount` ne peut qu'augmenter de exactement `+1` (`incoming().downloadsCount == existing().downloadsCount + 1`).
   - Seul un utilisateur authentifié et vérifié peut incrémenter un compteur.
3. **Isolation des Favoris (`users/{userId}/favorites/{gameId}`)**:
   - Lecture (`get`, `list`), création et suppression strictement réservées au propriétaire `request.auth.uid == userId`.
   - `gameId` et `userId` doivent correspondre aux paramètres du chemin.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Spoofed Review Author**: Créer `/games/valorant/reviews/victim-uid` avec `userId: "victim-uid"` en tant que `attacker-uid`.
2. **Shadow Field Injection on Review**: Créer un avis incluant un champ fantôme `isAdmin: true`.
3. **Rating Out of Range (High)**: Créer un avis avec `rating: 6`.
4. **Rating Out of Range (Float)**: Créer un avis avec `rating: 4.5`.
5. **Comment Flooding (Oversized)**: Créer un avis avec un champ `comment` de `1500` caractères.
6. **Fake Client Timestamp**: Créer un avis avec `createdAt` dans le futur au lieu de `serverTimestamp()`.
7. **Unverified Email Write**: Écrire un avis avec `request.auth.token.email_verified == false`.
8. **Download Counter Manipulation**: Mettre à jour `/gameStats/valorant` avec `downloadsCount: 999999` (saut > 1).
9. **Download Counter Reset**: Mettre à jour `/gameStats/valorant` avec `downloadsCount: 0`.
10. **Path Variable Poisoning**: Créer `/gameStats/invalid$id!with*badchars`.
11. **Cross-User Favorite Read**: Lire `/users/alice/favorites/valorant` en tant que `bob`.
12. **Unauthenticated Delete**: Supprimer `/games/valorant/reviews/alice` sans être authentifié.

## 3. Red Team Audit Matrix
- **Identity Spoofing**: Bloqué via `request.auth.uid == userId` et `data.userId == request.auth.uid`.
- **Shadow Update / Field Injection**: Bloqué via `keys().hasAll(...) && keys().hasOnly(...)` et `affectedKeys().hasOnly(...)`.
- **PII Leakage**: Aucun champ email/téléphone/adresse dans `/reviews` ni `/gameStats`; favoris isolés par `userId`.
- **Query Trust**: Toutes les règles `allow list` évaluent `resource.data` (`isPublic == true` ou `userId == request.auth.uid`).
- **Value Poisoning**: `isValidGameReview` et `isValidGameStats` exécutés sur chaque `create` et `update`.
