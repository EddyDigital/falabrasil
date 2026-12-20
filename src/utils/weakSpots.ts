import type { WeakSpotItem } from '../types';
import { normalizePtText } from './scoring';

export type NewWeakSpotInput = Omit<WeakSpotItem, 'id' | 'correctStreak' | 'createdAt'>;

/**
 * Adds or resets a weak spot item (deduplicating by normalized expectedPt + source)
 * so learners get a clean, non-redundant queue of mistakes to fix.
 */
export function upsertWeakSpot(
  existing: WeakSpotItem[],
  input: NewWeakSpotInput,
  nowIso: string = new Date().toISOString()
): WeakSpotItem[] {
  const normExpected = normalizePtText(input.expectedPt);
  if (!normExpected) return existing;

  const existingIdx = existing.findIndex(
    (item) => normalizePtText(item.expectedPt) === normExpected
  );

  if (existingIdx !== -1) {
    const updated = [...existing];
    updated[existingIdx] = {
      ...updated[existingIdx],
      ...input,
      correctStreak: 0,
      createdAt: nowIso,
    };
    return updated;
  }

  const created: WeakSpotItem = {
    ...input,
    id: `ws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    correctStreak: 0,
    createdAt: nowIso,
  };

  return [created, ...existing].slice(0, 60);
}

/**
 * Records a Weak Spot review attempt.
 * Once answered correctly twice (correctStreak >= 2), the item graduates out of Weak Spots.
 */
export function recordWeakSpotReview(
  existing: WeakSpotItem[],
  itemId: string,
  wasCorrect: boolean
): { nextItems: WeakSpotItem[]; graduated: boolean } {
  let graduated = false;
  const nextItems: WeakSpotItem[] = [];

  for (const item of existing) {
    if (item.id !== itemId) {
      nextItems.push(item);
      continue;
    }
    if (wasCorrect) {
      const nextStreak = item.correctStreak + 1;
      if (nextStreak >= 2) {
        graduated = true;
        continue; // Graduate out of Weak Spots!
      }
      nextItems.push({ ...item, correctStreak: nextStreak });
    } else {
      nextItems.push({ ...item, correctStreak: 0 });
    }
  }

  return { nextItems, graduated };
}
