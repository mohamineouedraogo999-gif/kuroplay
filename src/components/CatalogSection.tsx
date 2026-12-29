import { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  HardDrive,
  Moon,
  Search,
  Star,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import {
  formatDownloads,
  GAME_GENRES,
  type GameGenre,
  type GameItem,
} from '../data/games';
import { GameCoverArt } from './GameCoverArt';

interface CatalogSectionProps {
  games: GameItem[];
  downloadBoosts: Record<string, number>;
  favoriteIds: string[];
  isSignedIn: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onSelectGame: (game: GameItem) => void;
  onToggleFavorite: (gameId: string) => void;
}

type PlatformFilter = 'Tous' | 'PC' | 'Téléphone' | 'Apps' | 'Favoris';
type SortOption = 'populaire' | 'note' | 'recent' | 'taille';

export function CatalogSection({
  games,
  downloadBoosts,
  favoriteIds,
  isSignedIn,
  isDarkMode,
  onToggleTheme,
  onSelectGame,
  onToggleFavorite,
}: CatalogSectionProps) {
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('Tous');
  const [genreFilter, setGenreFilter] = useState<'Tous' | GameGenre>('Tous');
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [lightweightOnly, setLightweightOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('populaire');
  const [searchInput, setSearchInput] = useState('');

  const filteredGames = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const list = games.filter((game) => {
      if (
        platformFilter === 'PC' &&
        game.platform !== 'PC' &&
        game.platform !== 'PC & Mobile'
      ) {
        return false;
      }
      if (
        platformFilter === 'Téléphone' &&
        game.platform !== 'Mobile' &&
        game.platform !== 'PC & Mobile'
      ) {
        return false;
      }
      if (
        platformFilter === 'Apps' &&
        game.genre !== 'Applications' &&
        game.genre !== 'IA'
      ) {
        return false;
      }
      if (platformFilter === 'Favoris' && !favoriteIds.includes(game.id)) {
        return false;
      }
      if (offlineOnly && !game.offline) {
        return false;
      }
      if (lightweightOnly && game.sizeGb > 0.1) {
        return false;
      }
      if (genreFilter !== 'Tous' && game.genre !== genreFilter) {
        return false;
      }
      if (q) {
        const hit =
          game.title.toLowerCase().includes(q) ||
          game.studio.toLowerCase().includes(q) ||
          game.genre.toLowerCase().includes(q) ||
          game.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'populaire') {
        return (
          b.baseDownloads +
          (downloadBoosts[b.id] ?? 0) -
          (a.baseDownloads + (downloadBoosts[a.id] ?? 0))
        );
      }
      if (sortBy === 'note') {
        return b.globalRating - a.globalRating;
      }
      if (sortBy === 'recent') {
        return b.releaseYear - a.releaseYear;
      }
      return a.sizeGb - b.sizeGb;
    });
  }, [
    games,
    platformFilter,
    genreFilter,
    offlineOnly,
    lightweightOnly,
    sortBy,
    searchInput,
    favoriteIds,
    downloadBoosts,
  ]);

  const resetFilters = () => {
    setPlatformFilter('Tous');
    setGenreFilter('Tous');
    setOfflineOnly(false);
    setLightweightOnly(false);
    setSortBy('populaire');
    setSearchInput('');
  };

  return (
    <section
      id="catalogue"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            Catalogue gratuit
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl">
            Jeux en ligne, jeux hors ligne et applications officielles pour PC et téléphone
            (Windows, macOS, Linux, Android, iOS).
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="self-start md:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#141418] dark:hover:bg-[#1C1C22] text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-white/[0.08] transition-colors whitespace-nowrap shrink-0"
          aria-label={isDarkMode ? 'Activer le mode clair' : 'Activer le mode sombre'}
        >
          {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {isDarkMode ? 'Mode clair' : 'Mode sombre'}
        </button>
      </div>

      {/* Interactive Toolbar */}
      <div className="space-y-4 mb-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Platform segmented control */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] self-start overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filtrer par plateforme"
          >
            {(['Tous', 'PC', 'Téléphone', 'Apps', 'Favoris'] as PlatformFilter[]).map((tab) => {
              const active = platformFilter === tab;
              const label =
                tab === 'Favoris' && favoriteIds.length > 0
                  ? `Favoris (${favoriteIds.length})`
                  : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPlatformFilter(tab)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-zinc-100 text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Search input + Sort dropdown */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Filtrer par nom ou studio…"
                className="w-full pl-9 pr-8 py-2 text-sm rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-rose-500 transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Effacer le filtre"
                  className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-white absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Trier le catalogue"
              className="px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-rose-500 transition-colors"
            >
              <option value="populaire">Plus populaires</option>
              <option value="note">Mieux notés</option>
              <option value="recent">Plus récents</option>
              <option value="taille">Plus légers</option>
            </select>
          </div>
        </div>

        {/* Genre filter strip + quick toggles */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setOfflineOnly((v) => !v)}
            aria-pressed={offlineOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              offlineOnly
                ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-600 dark:text-emerald-400'
                : 'bg-transparent border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" />
            Hors ligne
          </button>
          <button
            type="button"
            onClick={() => setLightweightOnly((v) => !v)}
            aria-pressed={lightweightOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              lightweightOnly
                ? 'bg-sky-500/15 border-sky-500/60 text-sky-600 dark:text-sky-400'
                : 'bg-transparent border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            &lt; 100 Mo
          </button>
          <span className="h-4 w-px bg-zinc-200 dark:bg-white/10 shrink-0 mx-0.5" aria-hidden="true" />
          {GAME_GENRES.map((genre) => {
            const active = genreFilter === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setGenreFilter(genre)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-rose-600/12 border-rose-500/60 text-rose-600 dark:text-rose-400'
                    : 'bg-transparent border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty state */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111114] p-12 text-center">
          <p className="font-display text-lg font-semibold text-zinc-900 dark:text-white mb-2">
            {games.length === 0
              ? 'Aucun jeu dans le catalogue pour le moment'
              : platformFilter === 'Favoris' && !isSignedIn
              ? 'Connectez-vous pour retrouver vos favoris'
              : 'Aucun jeu ne correspond à ces filtres'}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            {games.length === 0
              ? 'Le catalogue est actuellement vide. De nouveaux jeux gratuits PC et téléphone pourront être ajoutés prochainement.'
              : platformFilter === 'Favoris'
              ? 'Enregistrez vos titres préférés afin de les retrouver facilement sur tous vos appareils.'
              : 'Essayez une autre plateforme ou réinitialisez les filtres actifs.'}
          </p>
          {games.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        /* Uniform 3-column desktop game grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filteredGames.map((game) => {
            const totalDl = game.baseDownloads + (downloadBoosts[game.id] ?? 0);
            const isFav = favoriteIds.includes(game.id);

            return (
              <article
                key={game.id}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectGame(game)}
                    className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500"
                    aria-label={`Ouvrir la fiche de ${game.title}`}
                  >
                    <GameCoverArt game={game} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(game.id)}
                    aria-label={
                      isFav
                        ? `Retirer ${game.title} des favoris`
                        : `Ajouter ${game.title} aux favoris`
                    }
                    className={`absolute top-3 right-3 z-20 p-2 rounded-lg backdrop-blur-md border transition-colors ${
                      isFav
                        ? 'bg-rose-600/90 border-rose-500 text-white'
                        : 'bg-black/55 border-white/15 text-zinc-200 hover:bg-black/80 hover:text-white'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-white' : ''}`} />
                  </button>
                </div>

                <div className="flex flex-col flex-1 p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                    <span>
                      {game.genre} ·{' '}
                      {game.platform === 'Mobile'
                        ? 'Téléphone'
                        : game.platform === 'PC & Mobile'
                        ? 'PC & Téléphone'
                        : 'PC'}{' '}
                      · PEGI {game.pegiRating}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-amber-500 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-500" />
                      {game.globalRating.toFixed(1)}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed mb-5">
                    {game.tagline}
                  </p>

                  <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-white/[0.06] flex items-center justify-between gap-3">
                    <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {game.downloads.length > 0
                        ? `${formatDownloads(totalDl)} · ${
                            game.downloads.some((opt) => opt.direct)
                              ? 'Direct'
                              : game.isFree === false
                              ? 'Officiel'
                              : 'Gratuit'
                          }`
                        : `${game.sizeLabel} · Fiche jeu`}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectGame(game)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                    >
                      {game.downloads.length > 0 ? (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          Télécharger
                        </>
                      ) : (
                        'Voir la fiche'
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
