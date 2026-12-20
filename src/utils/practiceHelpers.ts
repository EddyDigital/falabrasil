import type { FlashcardItem, SrsCardState } from '../types';
import { isCardDue } from './srs';
import { tokenizePtWords } from './scoring';

/**
 * Builds a calm daily flashcard session queue capped at sessionSize (10/15/20),
 * prioritizing cards explicitly added to "Today's Study Queue" from the Phrasebook.
 */
export function buildDailyFlashcardSession(
  filteredCards: FlashcardItem[],
  srsState: Record<string, SrsCardState>,
  studyQueueIds: string[],
  sessionSize: number,
  practiceAllOverride: boolean = false,
  nowMs: number = Date.now()
): { sessionCards: FlashcardItem[]; totalDue: number } {
  const queueSet = new Set(studyQueueIds);
  const dueCards = practiceAllOverride
    ? filteredCards
    : filteredCards.filter((card) => queueSet.has(card.id) || isCardDue(srsState[card.id], nowMs));

  const prioritized = [...dueCards].sort((a, b) => {
    const aQueued = queueSet.has(a.id) ? 0 : 1;
    const bQueued = queueSet.has(b.id) ? 0 : 1;
    if (aQueued !== bQueued) return aQueued - bQueued;
    return 0;
  });

  return {
    sessionCards: prioritized.slice(0, Math.max(1, sessionSize)),
    totalDue: prioritized.length,
  };
}

export interface ListenQuizQuestion {
  target: FlashcardItem;
  choices: FlashcardItem[];
}

/**
 * Deterministically generates a Listen & Pick 4-choice audio quiz question
 * using seed so tests and user rounds stay predictable yet varied.
 */
export function buildListenQuizQuestion(
  cards: FlashcardItem[],
  roundIndex: number
): ListenQuizQuestion {
  const safeIdx = ((roundIndex % cards.length) + cards.length) % cards.length;
  const target = cards[safeIdx];
  const distractors: FlashcardItem[] = [];
  const step = 7;
  let cursor = (safeIdx + step) % cards.length;
  let guard = 0;

  while (distractors.length < 3 && guard < cards.length * 2) {
    const candidate = cards[cursor];
    if (
      candidate.id !== target.id &&
      !distractors.some((d) => d.id === candidate.id)
    ) {
      distractors.push(candidate);
    }
    cursor = (cursor + step) % cards.length;
    guard += 1;
  }

  const allFour = [target, ...distractors];
  // Deterministic shuffle based on roundIndex
  const shuffled = allFour
    .map((card, i) => ({
      card,
      key: ((i + 1) * 31 + (roundIndex + 1) * 17 + card.id.charCodeAt(card.id.length - 1)) % 97,
    }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.card);

  return { target, choices: shuffled };
}

export interface MatchPairsRound {
  leftCards: FlashcardItem[];
  rightCards: FlashcardItem[];
}

/**
 * Generates a 5-pair Match Pairs round with independently shuffled left (PT)
 * and right (Meaning) columns.
 */
export function buildMatchPairsRound(
  cards: FlashcardItem[],
  roundIndex: number,
  pairCount: number = 5
): MatchPairsRound {
  const count = Math.min(pairCount, cards.length);
  const start = (roundIndex * count * 3) % Math.max(cards.length, 1);
  const picked: FlashcardItem[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(cards[(start + i * 2) % cards.length]);
  }

  // Ensure unique IDs in case pool is small
  const unique = picked.filter((c, idx, arr) => arr.findIndex((x) => x.id === c.id) === idx);

  const leftCards = [...unique];
  const rightCards = [...unique]
    .map((card, i) => ({
      card,
      key: ((i + 2) * 29 + (roundIndex + 1) * 13) % 53,
    }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.card);

  return { leftCards, rightCards };
}

/**
 * Deterministically scrambles words of a Brazilian Portuguese sentence
 * for the Sentence Builder (Word Blocks) drill.
 */
export function scrambleSentenceWords(ptSentence: string, seed: number): string[] {
  const tokens = tokenizePtWords(ptSentence);
  if (tokens.length <= 1) return tokens;

  const scrambled = tokens
    .map((w, i) => ({ w, key: ((i + 1) * 23 + (seed + 1) * 11) % 71 }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.w);

  // Guarantee it isn't identical to original order when >= 2 distinct tokens exist
  if (scrambled.join(' ') === tokens.join(' ') && tokens.length >= 2) {
    return [...scrambled.slice(1), scrambled[0]];
  }
  return scrambled;
}
