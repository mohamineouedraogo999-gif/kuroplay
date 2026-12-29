import { useMemo, useState } from 'react';
import { ArrowUpRight, Star, TrendingUp } from 'lucide-react';
import { formatDownloads, type GameItem } from '../data/games';

interface LeaderboardSectionProps {
  games: GameItem[];
  downloadBoosts: Record<string, number>;
  onSelectGame: (game: GameItem) => void;
}

type RankingMode = 'populaires' | 'notes' | 'tendances';

export function LeaderboardSection({
  games,
  downloadBoosts,
  onSelectGame,
}: LeaderboardSectionProps) {
  const [mode, setMode] = useState<RankingMode>('populaires');

  const rankedGames = useMemo(() => {
    const sorted = [...games].sort((a, b) => {
      if (mode === 'populaires') {
        return (
          b.baseDownloads +
          (downloadBoosts[b.id] ?? 0) -
          (a.baseDownloads + (downloadBoosts[a.id] ?? 0))
        );
      }
      if (mode === 'notes') {
        return b.globalRating - a.globalRating;
      }
      return b.trendDelta - a.trendDelta;
    });
    return sorted.slice(0, 8);
  }, [games, mode, downloadBoosts]);

  return (
    <section
      id="classement"
      className="border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-100/60 dark:bg-[#0B0B0E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Classement populaire
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl">
              Les titres PC et téléphone les plus téléchargés et les mieux évalués de la communauté.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-[#141418] border border-zinc-300/70 dark:border-white/[0.08] self-start"
            role="tablist"
            aria-label="Critère de classement"
          >
            {(
              [
                { id: 'populaires', label: 'Téléchargements' },
                { id: 'notes', label: 'Mieux notés' },
                { id: 'tendances', label: 'Tendances' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-zinc-100 text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean editorial table */}
        {rankedGames.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111114] p-12 text-center">
            <p className="font-display text-base font-semibold text-zinc-900 dark:text-white mb-1">
              Classement vide pour le moment
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Le classement apparaîtra automatiquement dès que des jeux seront ajoutés.
            </p>
          </div>
        ) : (
        <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111114]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  <th className="py-3.5 pl-6 pr-3 font-medium w-16">#</th>
                  <th className="py-3.5 px-3 font-medium">Jeu</th>
                  <th className="py-3.5 px-3 font-medium hidden sm:table-cell">Genre</th>
                  <th className="py-3.5 px-3 font-medium hidden md:table-cell">Plateforme</th>
                  <th className="py-3.5 px-3 font-medium text-right">Note</th>
                  <th className="py-3.5 px-3 font-medium text-right">
                    {mode === 'tendances' ? 'Progression' : 'Téléch.'}
                  </th>
                  <th className="py-3.5 pl-3 pr-6 font-medium text-right w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                {rankedGames.map((game, index) => {
                  const totalDl = game.baseDownloads + (downloadBoosts[game.id] ?? 0);
                  const rank = String(index + 1).padStart(2, '0');
                  return (
                    <tr
                      key={game.id}
                      onClick={() => onSelectGame(game)}
                      className="group cursor-pointer hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-4 pl-6 pr-3 font-mono text-sm tabular-nums font-semibold text-zinc-400 dark:text-zinc-500">
                        {index < 3 ? (
                          <span className="text-rose-500">{rank}</span>
                        ) : (
                          rank
                        )}
                      </td>
                      <td className="py-4 px-3">
                        <div className="min-w-[160px]">
                          <p className="font-display font-semibold text-sm text-zinc-900 dark:text-white group-hover:text-rose-500 transition-colors">
                            {game.title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {game.studio}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-3 text-xs text-zinc-600 dark:text-zinc-400 hidden sm:table-cell whitespace-nowrap">
                        {game.genre}
                      </td>
                      <td className="py-4 px-3 text-xs text-zinc-600 dark:text-zinc-400 hidden md:table-cell whitespace-nowrap">
                        {game.platform === 'Mobile'
                          ? 'Téléphone'
                          : game.platform === 'PC & Mobile'
                          ? 'PC & Téléphone'
                          : 'PC'}
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-sm tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1 text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          {game.globalRating.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-sm tabular-nums text-zinc-700 dark:text-zinc-200 whitespace-nowrap">
                        {mode === 'tendances' ? (
                          <span className="inline-flex items-center justify-end gap-1 text-emerald-500">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{game.trendDelta} %
                          </span>
                        ) : (
                          formatDownloads(totalDl)
                        )}
                      </td>
                      <td className="py-4 pl-3 pr-6 text-right">
                        <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors whitespace-nowrap">
                          Voir
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
