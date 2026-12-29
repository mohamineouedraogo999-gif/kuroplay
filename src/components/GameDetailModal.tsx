import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatDownloads, type GameItem } from '../data/games';
import {
  deleteGameReview,
  saveGameReview,
  subscribeGameReviews,
  type GameReview,
} from '../services/communityService';
import {
  MAX_COMMENT_LENGTH,
  type GamePlatform,
} from '../lib/validation';
import { GameCoverArt } from './GameCoverArt';

interface GameDetailModalProps {
  game: GameItem | null;
  onClose: () => void;
  user: User | null;
  onSignIn: () => void;
  downloadBoost: number;
  onDownloadClick: (gameId: string, label?: string, direct?: boolean) => void;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
}

export function GameDetailModal({
  game,
  onClose,
  user,
  onSignIn,
  downloadBoost,
  onDownloadClick,
  isFavorite,
  onToggleFavorite,
}: GameDetailModalProps) {
  const [reviews, setReviews] = useState<GameReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewsError, setReviewsError] = useState('');

  // Composer state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [platform, setPlatform] = useState<GamePlatform>('PC');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [showRecommended, setShowRecommended] = useState(false);

  const gameId = game?.id ?? null;

  useEffect(() => {
    if (!gameId || !game) return;
    setPlatform(game.platform);
    setShowRecommended(false);
    setFormError('');
    setFormSuccess('');
    setReviewsError('');
    setLoadingReviews(true);

    const unsubscribe = subscribeGameReviews(
      gameId,
      (items) => {
        setReviews(items);
        setLoadingReviews(false);
      },
      () => {
        setReviewsError('Impossible de charger les commentaires pour le moment.');
        setLoadingReviews(false);
      }
    );

    return unsubscribe;
  }, [gameId, game]);

  const userReview = useMemo(
    () => (user ? reviews.find((r) => r.userId === user.uid) : undefined),
    [reviews, user]
  );

  useEffect(() => {
    if (userReview) {
      setRating(userReview.rating);
      setComment(userReview.comment);
      setPlatform(userReview.platform);
    } else if (game) {
      setRating(5);
      setComment('');
      setPlatform(game.platform);
    }
  }, [userReview, game]);

  useEffect(() => {
    if (!game) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, onClose]);

  const communityAverage = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const ratingDistribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      const idx = Math.min(5, Math.max(1, Math.round(r.rating))) - 1;
      counts[idx] += 1;
    });
    return counts.reverse(); // 5 down to 1
  }, [reviews]);

  if (!game) return null;

  const totalDownloads = game.baseDownloads + downloadBoost;
  const activeSpecs = showRecommended ? game.recommendedSpecs : game.minSpecs;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setSubmitting(true);
    try {
      await saveGameReview({
        gameId: game.id,
        rating,
        comment,
        platform,
        isUpdate: Boolean(userReview),
      });
      setFormSuccess(
        userReview ? 'Votre avis a été mis à jour.' : 'Merci ! Votre avis est publié.'
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Erreur lors de la publication de votre avis.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!user || !userReview) return;
    setFormError('');
    setFormSuccess('');
    setSubmitting(true);
    try {
      await deleteGameReview(game.id, user.uid);
      setComment('');
      setRating(5);
      setFormSuccess('Votre avis a été supprimé.');
    } catch {
      setFormError('Impossible de supprimer cet avis pour le moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (ts: GameReview['updatedAt']) => {
    if (!ts || typeof ts.toDate !== 'function') return "À l'instant";
    return ts.toDate().toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Fiche du jeu ${game.title}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0E0E12] border border-zinc-200 dark:border-white/[0.12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top media banner */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden border-b border-zinc-200 dark:border-white/[0.08]">
          <GameCoverArt game={game} />
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(game.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium backdrop-blur-md border transition-colors ${
                isFavorite
                  ? 'bg-rose-600/90 border-rose-500 text-white'
                  : 'bg-black/60 border-white/15 text-zinc-100 hover:bg-black/80'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white' : ''}`} />
              {isFavorite ? 'Sauvegardé' : 'Favori'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fiche"
              className="p-2 rounded-lg bg-black/60 border border-white/15 text-zinc-100 hover:bg-black/80 backdrop-blur-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Description, specs & Reviews */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-2">
                {game.genre} ·{' '}
                {game.platform === 'Mobile'
                  ? 'Téléphone'
                  : game.platform === 'PC & Mobile'
                  ? 'PC & Téléphone'
                  : 'PC'}{' '}
                · PEGI {game.pegiRating} · Version {game.version} · {game.sizeLabel}
              </p>
              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {game.description}
              </p>

              <ul className="mt-5 space-y-2">
                {game.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                  >
                    <Check className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* System Requirements */}
            <div className="pt-6 border-t border-zinc-200 dark:border-white/[0.08]">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-white">
                  Configuration requise
                </h3>
                <div className="inline-flex p-0.5 rounded-lg bg-zinc-100 dark:bg-[#17171C] border border-zinc-200 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setShowRecommended(false)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      !showRecommended
                        ? 'bg-white dark:bg-zinc-100 text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    Minimale
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRecommended(true)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      showRecommended
                        ? 'bg-white dark:bg-zinc-100 text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    Recommandée
                  </button>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">Système</dt>
                  <dd className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                    {activeSpecs.os}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">Processeur</dt>
                  <dd className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                    {activeSpecs.cpu}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">Mémoire vive</dt>
                  <dd className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                    {activeSpecs.ram}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">Stockage</dt>
                  <dd className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                    {activeSpecs.storage}
                  </dd>
                </div>
                {activeSpecs.gpu && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                      Carte graphique
                    </dt>
                    <dd className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                      {activeSpecs.gpu}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Community Ratings & Comments */}
            <div className="pt-6 border-t border-zinc-200 dark:border-white/[0.08] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                    Notes et commentaires
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {reviews.length === 0
                      ? 'Soyez le premier joueur à partager votre avis.'
                      : `${reviews.length} avis publié${reviews.length > 1 ? 's' : ''} par la communauté`}
                  </p>
                </div>

                {communityAverage !== null && (
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span className="text-2xl font-bold text-zinc-900 dark:text-white">
                      {communityAverage.toFixed(1)}
                    </span>
                    <span className="text-xs text-zinc-500">/ 5</span>
                  </div>
                )}
              </div>

              {/* Distribution bars when reviews exist */}
              {reviews.length > 0 && (
                <div className="space-y-1.5">
                  {ratingDistribution.map((count, idx) => {
                    const starNum = 5 - idx;
                    const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                    return (
                      <div key={starNum} className="flex items-center gap-3 text-xs font-mono">
                        <span className="w-8 text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {starNum} ★
                        </span>
                        <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-zinc-500 tabular-nums">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Review Form */}
              {user ? (
                <form
                  onSubmit={handleSubmitReview}
                  className="rounded-xl p-5 bg-zinc-50 dark:bg-[#141419] border border-zinc-200 dark:border-white/[0.08] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        {userReview ? 'Modifier votre note' : 'Votre note'}
                      </p>
                      <div className="flex items-center gap-1" role="radiogroup" aria-label="Note sur 5">
                        {[1, 2, 3, 4, 5].map((starVal) => {
                          const active = starVal <= (hoverRating || rating);
                          return (
                            <button
                              key={starVal}
                              type="button"
                              onMouseEnter={() => setHoverRating(starVal)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setRating(starVal)}
                              aria-label={`${starVal} étoile${starVal > 1 ? 's' : ''}`}
                              className="p-0.5 transition-transform hover:scale-110"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  active
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-zinc-300 dark:text-zinc-600'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-platform"
                        className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                      >
                        Plateforme
                      </label>
                      <select
                        id="review-platform"
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value as GamePlatform)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-[#0E0E12] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-rose-500"
                      >
                        <option value="PC">PC</option>
                        <option value="Mobile">Téléphone</option>
                        <option value="PC & Mobile">PC & Téléphone</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      maxLength={MAX_COMMENT_LENGTH}
                      rows={3}
                      placeholder="Partagez votre ressenti sur le gameplay, les graphismes ou l'optimisation…"
                      className="w-full rounded-lg p-3 text-sm bg-white dark:bg-[#0E0E12] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-rose-500 resize-none"
                    />
                    <div className="flex items-center justify-between mt-1.5 text-[11px] font-mono text-zinc-500">
                      <span>
                        {comment.length} / {MAX_COMMENT_LENGTH}
                      </span>
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs text-rose-500 font-medium">{formError}</p>
                  )}
                  {formSuccess && (
                    <p className="text-xs text-emerald-500 font-medium">{formSuccess}</p>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 transition-opacity"
                    >
                      {submitting
                        ? 'Enregistrement…'
                        : userReview
                        ? 'Mettre à jour mon avis'
                        : 'Publier mon avis'}
                    </button>

                    {userReview && (
                      <button
                        type="button"
                        onClick={handleDeleteReview}
                        disabled={submitting}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="rounded-xl p-5 bg-zinc-50 dark:bg-[#141419] border border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    Connectez-vous pour noter ce jeu et publier un commentaire.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                  >
                    Se connecter avec Google
                  </button>
                </div>
              )}

              {/* Reviews list */}
              {loadingReviews ? (
                <p className="text-sm text-zinc-500">Chargement des commentaires…</p>
              ) : reviewsError ? (
                <p className="text-sm text-rose-500">{reviewsError}</p>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Aucun commentaire pour le moment sur {game.title}.
                </p>
              ) : (
                <ul className="divide-y divide-zinc-200 dark:divide-white/[0.08]">
                  {reviews.map((rev) => (
                    <li key={rev.id} className="py-4 first:pt-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {rev.authorPhoto ? (
                            <img
                              src={rev.authorPhoto}
                              alt={rev.authorName}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-white/15"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-white/10 flex items-center justify-center text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                              {rev.authorName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                              {rev.authorName}
                            </p>
                            <p className="text-[11px] font-mono text-zinc-500">
                              {rev.platform} · {formatDate(rev.updatedAt)}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed mt-3 whitespace-pre-line">
                        {rev.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Download Module */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-6 rounded-2xl p-6 bg-zinc-50 dark:bg-[#141419] border border-zinc-200 dark:border-white/[0.08] space-y-6">
              <div>
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {game.downloads.some((opt) => opt.direct)
                    ? 'Téléchargement direct officiel'
                    : game.downloads.length > 0
                    ? 'Téléchargement gratuit officiel'
                    : 'Disponibilité officielle'}
                </p>
                <div className="flex items-baseline justify-between gap-4 mt-2">
                  <span className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
                    {game.downloads.length > 0 ? 'Gratuit' : 'Indisponible'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-amber-500">
                    <Star className="w-4 h-4 fill-amber-500" />
                    {game.globalRating.toFixed(1)} · Score mondial
                  </span>
                </div>
                {game.downloads.length > 0 && (
                  <p className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 mt-2">
                    {formatDownloads(totalDownloads)} téléchargements enregistrés
                  </p>
                )}
              </div>

              {game.downloads.length > 0 ? (
                <div className="space-y-2.5">
                  {game.downloads.map((opt) => (
                    <a
                      key={`${opt.os}-${opt.store}`}
                      href={opt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={opt.direct ? true : undefined}
                      onClick={() =>
                        onDownloadClick(
                          game.id,
                          `${game.title} (${opt.os})`,
                          opt.direct
                        )
                      }
                      className={`flex items-center justify-between gap-3 w-full px-4 py-3.5 rounded-xl hover:opacity-90 transition-opacity ${
                        opt.direct
                          ? 'bg-rose-600 text-white'
                          : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        {opt.os === 'Android' || opt.os === 'iOS' ? (
                          <Smartphone className="w-4 h-4 shrink-0" />
                        ) : (
                          <Monitor className="w-4 h-4 shrink-0" />
                        )}
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold truncate">
                            {opt.label}
                          </span>
                          <span className="block text-[11px] opacity-85 truncate">
                            {opt.fileLabel ?? `${opt.store} · ${opt.sizeLabel}`}
                          </span>
                        </span>
                      </span>
                      {opt.direct ? (
                        <Download className="w-4 h-4 shrink-0 opacity-95" />
                      ) : (
                        <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
                      )}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl p-4 bg-white dark:bg-[#0E0E12] border border-zinc-200 dark:border-white/[0.08]">
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {game.availabilityNote ||
                      'Aucun lien de téléchargement officiel n’est actuellement disponible pour ce titre.'}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {game.downloads.some((opt) => opt.direct)
                    ? 'Les boutons rouges lancent directement le fichier officiel de l’éditeur. Les boutiques mobiles et Steam s’ouvrent depuis leur page officielle.'
                    : game.downloads.length > 0
                    ? 'Liens vérifiés vers les éditeurs et boutiques officielles sans installateur tiers.'
                    : 'Seuls les liens officiels et autorisés sont référencés sur KuroPlay.'}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
