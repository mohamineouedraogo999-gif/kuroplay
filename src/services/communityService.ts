import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  sanitizeAuthorName,
  sanitizeAuthorPhoto,
  validateReviewInput,
  type GamePlatform,
} from '../lib/validation';

export interface GameReview {
  id: string;
  gameId: string;
  userId: string;
  authorName: string;
  authorPhoto: string;
  rating: number;
  comment: string;
  platform: GamePlatform;
  isPublic: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface GameStatsRecord {
  gameId: string;
  downloadsCount: number;
}

export async function fetchAllGameStats(): Promise<Record<string, number>> {
  const path = 'gameStats';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const map: Record<string, number> = {};
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data.gameId === 'string' && typeof data.downloadsCount === 'number') {
        map[data.gameId] = data.downloadsCount;
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordDownloadClick(gameId: string): Promise<number | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return null;
  }
  const path = `gameStats/${gameId}`;
  const statsRef = doc(db, 'gameStats', gameId);
  try {
    const newCount = await runTransaction(db, async (tx) => {
      const snap = await tx.get(statsRef);
      if (!snap.exists()) {
        tx.set(statsRef, {
          gameId,
          downloadsCount: 1,
          isPublic: true,
          updatedAt: serverTimestamp(),
        });
        return 1;
      }
      const current = Number(snap.data().downloadsCount ?? 0);
      const next = Math.max(1, current + 1);
      tx.update(statsRef, {
        downloadsCount: next,
        updatedAt: serverTimestamp(),
      });
      return next;
    });
    return newCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeGameReviews(
  gameId: string,
  onReviews: (reviews: GameReview[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `games/${gameId}/reviews`;
  const q = query(
    collection(db, 'games', gameId, 'reviews'),
    where('isPublic', '==', true),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GameReview[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          gameId: String(data.gameId ?? gameId),
          userId: String(data.userId ?? docSnap.id),
          authorName: String(data.authorName ?? 'Joueur'),
          authorPhoto: String(data.authorPhoto ?? ''),
          rating: Number(data.rating ?? 0),
          comment: String(data.comment ?? ''),
          platform: (data.platform as GamePlatform) || 'PC',
          isPublic: Boolean(data.isPublic),
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          updatedAt: (data.updatedAt as Timestamp | null) ?? null,
        };
      });
      items.sort((a, b) => {
        const tA = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
        const tB = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
        return tB - tA;
      });
      onReviews(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveGameReview(params: {
  gameId: string;
  rating: number;
  comment: string;
  platform: GamePlatform;
  isUpdate: boolean;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Veuillez vous connecter pour publier un avis.');
  }
  if (!user.emailVerified) {
    throw new Error('Votre adresse e-mail doit être vérifiée pour publier un avis.');
  }

  const check = validateReviewInput(
    params.gameId,
    params.rating,
    params.comment,
    params.platform
  );
  if (!check.valid) {
    throw new Error(check.error || 'Avis invalide.');
  }

  const path = `games/${params.gameId}/reviews/${user.uid}`;
  const reviewRef = doc(db, 'games', params.gameId, 'reviews', user.uid);
  const cleanName = sanitizeAuthorName(user.displayName);
  const cleanPhoto = sanitizeAuthorPhoto(user.photoURL);
  const cleanComment = params.comment.trim();

  try {
    if (params.isUpdate) {
      await updateDoc(reviewRef, {
        authorName: cleanName,
        authorPhoto: cleanPhoto,
        rating: params.rating,
        comment: cleanComment,
        platform: params.platform,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(reviewRef, {
        gameId: params.gameId,
        userId: user.uid,
        authorName: cleanName,
        authorPhoto: cleanPhoto,
        rating: params.rating,
        comment: cleanComment,
        platform: params.platform,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      params.isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteGameReview(gameId: string, userId: string): Promise<void> {
  const path = `games/${gameId}/reviews/${userId}`;
  try {
    await deleteDoc(doc(db, 'games', gameId, 'reviews', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserFavorites(userId: string): Promise<string[]> {
  const path = `users/${userId}/favorites`;
  try {
    const q = query(
      collection(db, 'users', userId, 'favorites'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleUserFavorite(
  userId: string,
  gameId: string,
  isCurrentlyFavorite: boolean
): Promise<boolean> {
  const path = `users/${userId}/favorites/${gameId}`;
  const favRef = doc(db, 'users', userId, 'favorites', gameId);
  try {
    if (isCurrentlyFavorite) {
      await deleteDoc(favRef);
      return false;
    }
    await setDoc(favRef, {
      gameId,
      userId,
      addedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(
      error,
      isCurrentlyFavorite ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}
