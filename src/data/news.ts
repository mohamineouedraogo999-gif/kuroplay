export interface NewsArticle {
  id: string;
  title: string;
  category: 'Mises à jour' | 'Esport' | 'Matériel PC' | 'Open Source';
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  body: string[];
  accentHex: string;
  relatedGameId?: string;
}

export const GAMING_NEWS: NewsArticle[] = [
  {
    id: 'wuthering-waves-patch-22',
    title: 'Wuthering Waves déploie sa mise à jour 2.2 : nouvelle région aérienne et mode 120 ips sur PC',
    category: 'Mises à jour',
    date: '27 déc. 2026',
    readTime: '4 min',
    author: 'Nadia Benali',
    excerpt:
      'Kuro Games poursuit son rythme soutenu avec une zone verticale inédite et une fluidité accrue à 120 images par seconde sur Windows.',
    body: [
      'La mise à jour 2.2 marque une étape importante pour Wuthering Waves, tant sur le plan artistique que technique. Les joueurs PC accèdent désormais à l’Archipel d’Aether, un réseau de citadelles suspendues qui exploite pleinement le grappin et la course murale.',
      'Les développeurs annoncent une optimisation sensible de la compilation des shaders sous DirectX 12, éliminant la majorité des micro-saccades lors des combats intenses et améliorant la stabilité à 120 images par seconde.',
      'Deux nouveaux résonateurs rejoignent également le roster avec des mécaniques de parade aérienne inédites, renforçant encore la nervosité qui distingue le titre des autres RPG en monde ouvert gratuits.',
    ],
    accentHex: '#E11D48',
    relatedGameId: 'wuthering-waves',
  },
  {
    id: 'cs2-saison-subtick',
    title: 'Counter-Strike 2 : les finales européennes battent un nouveau record d’audience simultané',
    category: 'Esport',
    date: '24 déc. 2026',
    readTime: '3 min',
    author: 'Thomas Garnier',
    excerpt:
      'Plus de 1,4 million de spectateurs ont suivi en direct la finale sur Source 2, confirmant la solidité de la scène compétitive PC.',
    body: [
      'Malgré l’arrivée de nombreux concurrents, Counter-Strike 2 continue d’attirer un public massif lors de ses grands rendez-vous internationaux. La dernière finale disputée en cinq manches a tenu les spectateurs en haleine jusqu’à la dernière prolongation.',
      'Valve en a profité pour déployer un correctif réseau réduisant légèrement la latence ressentie sur les serveurs européens et améliorant la visibilité des fumigènes en bordure de zone.',
      'La prochaine saison compétitive introduit une rotation de cartes renouvelée ainsi que de nouveaux outils de rediffusion directement intégrés au client gratuit.',
    ],
    accentHex: '#FB923C',
    relatedGameId: 'counter-strike-2',
  },
  {
    id: 'mindustry-open-source-rise',
    title: 'Pourquoi les jeux gratuits open-source comme Mindustry et 0 A.D. séduisent de plus en plus sur PC',
    category: 'Open Source',
    date: '21 déc. 2026',
    readTime: '5 min',
    author: 'Camille Laurent',
    excerpt:
      'Sans publicité, légers et jouables hors ligne, ces titres portés par la communauté offrent des centaines d’heures de stratégie pure.',
    body: [
      'Face à des jeux AAA dépassant souvent les 80 Go et multipliant les boutiques intrusives, une génération de joueurs PC redécouvre les vertus du logiciel libre vidéoludique.',
      'Mindustry pèse moins de 200 Mo et tourne aussi bien sur un ordinateur portable modeste que sur une configuration de bureau, tout en proposant un mode multijoueur LAN complet et des milliers de cartes créées par les joueurs.',
      'De son côté, 0 A.D. continue d’enrichir ses campagnes antiques et son moteur graphique grâce au travail bénévole de développeurs, historiens et compositeurs du monde entier.',
    ],
    accentHex: '#EAB308',
    relatedGameId: 'mindustry',
  },
  {
    id: 'pc-peripherals-2026',
    title: 'Optimiser son setup PC en 2026 : écrans 144 Hz, SSD NVMe et claviers mécaniques accessibles',
    category: 'Matériel PC',
    date: '18 déc. 2026',
    readTime: '4 min',
    author: 'Yanis Moreau',
    excerpt:
      'La baisse continue du prix des dalles IPS rapides et du stockage NVMe permet de profiter d’une réactivité de niveau compétitif sans exploser son budget.',
    body: [
      'Passer d’un écran 60 Hz classique à une dalle 144 Hz ou 180 Hz reste l’amélioration la plus immédiatement perceptible pour les FPS compétitifs et les jeux d’action rapides sur PC.',
      'Côté stockage, un SSD NVMe PCIe 4.0 réduit drastiquement les temps de chargement dans les mondes ouverts gratuits et supprime les textures tardives lors des déplacements rapides.',
      'Pour les joueurs au budget maîtrisé, les claviers compacts 75 % à switches linéaires lubrifiés et les souris sans fil légères sous les 60 grammes offrent désormais d’excellentes performances sous la barre des 50 euros.',
    ],
    accentHex: '#10B981',
  },
];
