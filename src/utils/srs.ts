import type { SrsCardState, SrsRating, UiLanguage } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function createInitialSrsState(cardId: string, nowMs: number = Date.now()): SrsCardState {
  return {
    cardId,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    nextReviewAt: nowMs,
    lastReviewedAt: 0,
  };
}

/**
 * SM-2 inspired spaced repetition scheduler tailored for fast daily Portuguese drills.
 */
export function calculateNextReview(
  current: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  nowMs: number = Date.now()
): SrsCardState {
  const prev = current ?? createInitialSrsState(cardId, nowMs);
  let { intervalDays, easeFactor, repetitions, lapses } = prev;

  if (rating === 'again') {
    repetitions = 0;
    lapses += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    return {
      cardId,
      intervalDays,
      easeFactor,
      repetitions,
      lapses,
      lastReviewedAt: nowMs,
      nextReviewAt: nowMs + 10 * MINUTE_MS,
    };
  }

  if (rating === 'hard') {
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    if (repetitions === 0) {
      intervalDays = 0.5; // 12 hours
      repetitions = 1;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
      repetitions += 1;
    }
  } else if (rating === 'good') {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;
  } else {
    // easy
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
    if (repetitions === 0) {
      intervalDays = 4;
    } else if (repetitions === 1) {
      intervalDays = 7;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * easeFactor * 1.3));
    }
    repetitions += 1;
  }

  return {
    cardId,
    intervalDays,
    easeFactor,
    repetitions,
    lapses,
    lastReviewedAt: nowMs,
    nextReviewAt: nowMs + Math.round(intervalDays * DAY_MS),
  };
}

export function isCardDue(state: SrsCardState | undefined, nowMs: number = Date.now()): boolean {
  if (!state) return true;
  return state.nextReviewAt <= nowMs;
}

export function formatIntervalPreview(
  current: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  nowMs: number = Date.now(),
  lang: UiLanguage = 'pt'
): string {
  const next = calculateNextReview(current, cardId, rating, nowMs);
  const diffMs = next.nextReviewAt - nowMs;
  if (diffMs < 60 * MINUTE_MS) {
    return `${Math.max(1, Math.round(diffMs / MINUTE_MS))} min`;
  }
  if (diffMs < DAY_MS) {
    return `${Math.max(1, Math.round(diffMs / (60 * MINUTE_MS)))} h`;
  }
  const days = Math.round(diffMs / DAY_MS);
  if (lang === 'en') return days === 1 ? '1 day' : `${days} days`;
  if (lang === 'fr') return days === 1 ? '1 jour' : `${days} jours`;
  if (lang === 'darija') return days === 1 ? '1 nhar' : `${days} yam`;
  return days === 1 ? '1 dia' : `${days} dias`;
}
