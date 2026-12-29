import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Star, X } from 'lucide-react';
import { formatDownloads, type GameItem } from '../data/games';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  games: GameItem[];
  onSelectGame: (game: GameItem) => void;
  downloadBoosts: Record<string, number>;
}

export function QuickSearchModal({
  open,
  onClose,
  games,
  onSelectGame,
  downloadBoosts,
}: QuickSearchModalProps) {
  const [queryText, setQueryText] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQueryText('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return games.slice(0, 6);
    return games.filter(
      (game) =>
        game.title.toLowerCase().includes(q) ||
        game.studio.toLowerCase().includes(q) ||
        game.genre.toLowerCase().includes(q) ||
        game.platform.toLowerCase().includes(q) ||
        game.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [games, queryText]);

  useEffect(() => {
    setActiveIndex(0);
  }, [queryText]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectGame(results[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, activeIndex, onClose, onSelectGame]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Recherche rapide de jeux"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.12] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-200 dark:border-white/[0.08]">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Rechercher un jeu PC ou téléphone (Fortnite, Roblox, Android, iOS, Windows)…"
            className="w-full bg-transparent text-base text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recherche"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live results */}
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {games.length === 0
                  ? 'Aucun jeu disponible pour le moment.'
                  : `Aucun jeu trouvé pour « ${queryText} ».`}
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((game, idx) => {
                const isSelected = idx === activeIndex;
                const totalDl = game.baseDownloads + (downloadBoosts[game.id] ?? 0);
                return (
                  <li key={game.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectGame(game);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl text-left transition-colors ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-white/[0.08]'
                          : 'hover:bg-zinc-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: game.accentHex }}
                            aria-hidden="true"
                          />
                          <p className="font-display font-semibold text-sm text-zinc-900 dark:text-white truncate">
                            {game.title}
                          </p>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 pl-4.5">
                          {game.genre} ·{' '}
                          {game.platform === 'Mobile'
                            ? 'Téléphone'
                            : game.platform === 'PC & Mobile'
                            ? 'PC & Téléphone'
                            : 'PC'}{' '}
                          · {formatDownloads(totalDl)} téléch.
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          {game.globalRating.toFixed(1)}
                        </span>
                        <ArrowRight className="w-4 h-4 text-zinc-400" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Quiet keyboard footer */}
        <div className="px-5 py-2.5 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <span>↑↓ naviguer · Entrée ouvrir</span>
          <span>Échap fermer</span>
        </div>
      </div>
    </div>
  );
}
