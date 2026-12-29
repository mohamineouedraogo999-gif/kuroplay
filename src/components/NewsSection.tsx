import { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { NewsArticle } from '../data/news';
import type { GameItem } from '../data/games';

interface NewsSectionProps {
  articles: NewsArticle[];
  games: GameItem[];
  onSelectGame: (game: GameItem) => void;
}

export function NewsSection({ articles, games, onSelectGame }: NewsSectionProps) {
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [lead, ...rest] = articles;

  const relatedGame = activeArticle?.relatedGameId
    ? games.find((g) => g.id === activeArticle.relatedGameId)
    : undefined;

  return (
    <section
      id="actualites"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24"
    >
      <div className="mb-10">
        <h2
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white"
          style={{ textWrap: 'balance' }}
        >
          Actualités du gaming
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl">
          Mises à jour majeures, scène esport, matériel PC et découvertes open-source.
        </p>
      </div>

      {/* Asymmetric editorial layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {lead && (
          <article className="lg:col-span-7 flex flex-col justify-between rounded-2xl overflow-hidden bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] p-7 sm:p-9 relative group">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: lead.accentHex }}
              aria-hidden="true"
            />
            <div className="relative z-10">
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-4">
                {lead.category} · {lead.date} · {lead.readTime}
              </p>
              <h3
                className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white leading-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                {lead.title}
              </h3>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl mb-8">
                {lead.excerpt}
              </p>
            </div>
            <div className="relative z-10 flex items-center justify-between pt-5 border-t border-zinc-100 dark:border-white/[0.06]">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Par {lead.author}
              </span>
              <button
                type="button"
                onClick={() => setActiveArticle(lead)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-white hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
              >
                Lire l&apos;article
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        )}

        <div className="lg:col-span-5 flex flex-col divide-y divide-zinc-200 dark:divide-white/[0.08] rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111114] overflow-hidden">
          {rest.map((article) => (
            <article key={article.id} className="p-6 flex flex-col justify-between flex-1">
              <div>
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-2">
                  {article.category} · {article.date} · {article.readTime}
                </p>
                <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-white leading-snug mb-2">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="text-left hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                  >
                    {article.title}
                  </button>
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-zinc-500">{article.author}</span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="inline-flex items-center gap-1 font-medium text-zinc-800 dark:text-zinc-200 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                >
                  Lire
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.12] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-2">
                  {activeArticle.category} · {activeArticle.date} · {activeArticle.readTime}
                </p>
                <h3 className="font-display text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                  {activeArticle.title}
                </h3>
                <p className="text-xs text-zinc-500 mt-2">Par {activeArticle.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Fermer l'article"
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {activeArticle.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {relatedGame && (
              <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Jeu mentionné</p>
                  <p className="font-display font-semibold text-base text-zinc-900 dark:text-white">
                    {relatedGame.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveArticle(null);
                    onSelectGame(relatedGame);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Voir la fiche du jeu
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
