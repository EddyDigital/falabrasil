import type { UiLanguage } from '../types';
import {
  FALSE_FRIEND_TRAPS,
  STREET_PORTUGUESE_ITEMS,
  type FalseFriendTrap,
  type StreetPortugueseItem,
} from '../data/streetTrapsData';

export type RapidFireMode = 'traps' | 'street' | 'mixed';

export interface RapidFireQuestion {
  itemId: string;
  kind: 'trap' | 'street';
  promptPt: string;
  secondaryPt?: string;
  options: string[];
  correctOption: string;
  explanation: string;
  darijaAr: string;
  darijaLat: string;
  weakSpotPromptPt: string;
  weakSpotExpectedPt: string;
}

export function computeComboMultiplier(streak: number): number {
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function computeQuestionPoints(nextStreak: number): number {
  return 10 * computeComboMultiplier(nextStreak);
}

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildTrapQuestion(
  item: FalseFriendTrap,
  uiLang: UiLanguage,
  rng: () => number
): RapidFireQuestion {
  const correct = item.realMeaning[uiLang];
  const trapDistractor = item.trapGuess[uiLang];

  const otherPool = shuffleArray(
    FALSE_FRIEND_TRAPS.filter((t) => t.id !== item.id).map((t) => t.realMeaning[uiLang]),
    rng
  );

  const distractors: string[] = [];
  if (trapDistractor && trapDistractor !== correct) {
    distractors.push(trapDistractor);
  }
  for (const candidate of otherPool) {
    if (distractors.length >= 3) break;
    if (candidate !== correct && !distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }

  return {
    itemId: item.id,
    kind: 'trap',
    promptPt: item.pt,
    secondaryPt: item.examplePt,
    options: shuffleArray([correct, ...distractors.slice(0, 3)], rng),
    correctOption: correct,
    explanation: `${item.pt} ≠ ${trapDistractor} → ${correct}`,
    darijaAr: item.darijaAr,
    darijaLat: item.darijaLat,
    weakSpotPromptPt: `Falso cognato: "${item.pt}"`,
    weakSpotExpectedPt: item.examplePt,
  };
}

function buildStreetQuestion(
  item: StreetPortugueseItem,
  uiLang: UiLanguage,
  rng: () => number
): RapidFireQuestion {
  const correct = item.meaning[uiLang];
  const otherPool = shuffleArray(
    STREET_PORTUGUESE_ITEMS.filter((s) => s.id !== item.id).map((s) => s.meaning[uiLang]),
    rng
  );

  const distractors: string[] = [];
  for (const candidate of otherPool) {
    if (distractors.length >= 3) break;
    if (candidate !== correct && !distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }

  return {
    itemId: item.id,
    kind: 'street',
    promptPt: item.streetPt,
    secondaryPt: item.textbookPt,
    options: shuffleArray([correct, ...distractors.slice(0, 3)], rng),
    correctOption: correct,
    explanation: `${item.textbookPt} → ${item.streetPt} (${item.usageNote[uiLang]})`,
    darijaAr: item.darijaAr,
    darijaLat: item.darijaLat,
    weakSpotPromptPt: `Gíria/contração: "${item.streetPt}"`,
    weakSpotExpectedPt: item.examplePt,
  };
}

export function buildRapidFireQuestion(
  mode: RapidFireMode,
  uiLang: UiLanguage,
  recentItemIds: string[] = [],
  rng: () => number = Math.random
): RapidFireQuestion {
  const pickKind: 'trap' | 'street' =
    mode === 'traps' ? 'trap' : mode === 'street' ? 'street' : rng() < 0.5 ? 'trap' : 'street';

  if (pickKind === 'trap') {
    const fresh = FALSE_FRIEND_TRAPS.filter((t) => !recentItemIds.includes(t.id));
    const pool = fresh.length > 0 ? fresh : FALSE_FRIEND_TRAPS;
    const chosen = pool[Math.floor(rng() * pool.length)];
    return buildTrapQuestion(chosen, uiLang, rng);
  }

  const fresh = STREET_PORTUGUESE_ITEMS.filter((s) => !recentItemIds.includes(s.id));
  const pool = fresh.length > 0 ? fresh : STREET_PORTUGUESE_ITEMS;
  const chosen = pool[Math.floor(rng() * pool.length)];
  return buildStreetQuestion(chosen, uiLang, rng);
}
