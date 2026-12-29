// Constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const GAME_ID_PATTERN = /^[a-z0-9-]+$/;
export const USER_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const MAX_GAME_ID_LENGTH = 64;
export const MAX_USER_ID_LENGTH = 128;
export const MAX_AUTHOR_NAME_LENGTH = 60;
export const MAX_AUTHOR_PHOTO_LENGTH = 500;
export const MIN_COMMENT_LENGTH = 3;
export const MAX_COMMENT_LENGTH = 1200;

export type GamePlatform = 'PC' | 'Mobile' | 'PC & Mobile';

export interface ReviewValidationResult {
  valid: boolean;
  error?: string;
}

export function sanitizeAuthorName(name: string | null | undefined): string {
  const cleaned = (name ?? 'Joueur').trim().replace(/\s+/g, ' ');
  return cleaned.slice(0, MAX_AUTHOR_NAME_LENGTH) || 'Joueur';
}

export function sanitizeAuthorPhoto(photoUrl: string | null | undefined): string {
  const cleaned = (photoUrl ?? '').trim();
  if (!cleaned || !cleaned.startsWith('https://')) {
    return '';
  }
  return cleaned.length <= MAX_AUTHOR_PHOTO_LENGTH ? cleaned : '';
}

export function validateReviewInput(
  gameId: string,
  rating: number,
  comment: string,
  platform: GamePlatform
): ReviewValidationResult {
  if (!gameId || gameId.length > MAX_GAME_ID_LENGTH || !GAME_ID_PATTERN.test(gameId)) {
    return { valid: false, error: 'Identifiant du jeu invalide.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { valid: false, error: 'Veuillez sélectionner une note entre 1 et 5 étoiles.' };
  }
  const trimmed = comment.trim();
  if (trimmed.length < MIN_COMMENT_LENGTH) {
    return { valid: false, error: `Votre commentaire doit contenir au moins ${MIN_COMMENT_LENGTH} caractères.` };
  }
  if (trimmed.length > MAX_COMMENT_LENGTH) {
    return { valid: false, error: `Votre commentaire ne doit pas dépasser ${MAX_COMMENT_LENGTH} caractères.` };
  }
  if (platform !== 'PC' && platform !== 'Mobile' && platform !== 'PC & Mobile') {
    return { valid: false, error: 'Plateforme invalide.' };
  }
  return { valid: true };
}
