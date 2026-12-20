import type { UserProfile } from '../types';

export function normalizePtText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizePtWords(input: string): string[] {
  const cleaned = input
    .replace(/[.,!?;:()"'«»—–]/g, '')
    .trim();
  if (!cleaned) return [];
  return cleaned.split(/\s+/);
}

export interface WordDiffToken {
  word: string;
  status: 'match' | 'missing' | 'wrong';
  typed?: string;
}

export interface DictationEvaluation {
  accuracyPercent: number;
  isExact: boolean;
  tokens: WordDiffToken[];
  extraWords: string[];
}

export function evaluateDictation(expectedPt: string, userInput: string): DictationEvaluation {
  const expectedWords = tokenizePtWords(expectedPt);
  const actualWords = tokenizePtWords(userInput);

  const tokens: WordDiffToken[] = [];
  let matches = 0;

  for (let i = 0; i < expectedWords.length; i++) {
    const exp = expectedWords[i];
    const act = actualWords[i];
    if (!act) {
      tokens.push({ word: exp, status: 'missing' });
    } else if (normalizePtText(exp) === normalizePtText(act)) {
      matches += 1;
      tokens.push({ word: exp, status: 'match', typed: act });
    } else {
      tokens.push({ word: exp, status: 'wrong', typed: act });
    }
  }

  const extraWords = actualWords.slice(expectedWords.length);
  const denominator = Math.max(expectedWords.length, actualWords.length, 1);
  const accuracyPercent = Math.round((matches / denominator) * 100);
  const isExact = matches === expectedWords.length && extraWords.length === 0;

  return { accuracyPercent, isExact, tokens, extraWords };
}

export interface PronunciationEvaluation {
  similarityPercent: number;
  wordResults: { word: string; matched: boolean }[];
  missedWords: string[];
}

export function evaluatePronunciation(expectedPt: string, spokenTranscript: string): PronunciationEvaluation {
  const expectedWords = tokenizePtWords(expectedPt);
  const spokenNormalized = tokenizePtWords(spokenTranscript).map(normalizePtText);
  const spokenPool = [...spokenNormalized];

  let matchedCount = 0;
  const wordResults: { word: string; matched: boolean }[] = [];
  const missedWords: string[] = [];

  for (const rawWord of expectedWords) {
    const norm = normalizePtText(rawWord);
    const idx = spokenPool.indexOf(norm);
    if (idx !== -1) {
      matchedCount += 1;
      spokenPool.splice(idx, 1);
      wordResults.push({ word: rawWord, matched: true });
    } else {
      wordResults.push({ word: rawWord, matched: false });
      missedWords.push(rawWord);
    }
  }

  const similarityPercent =
    expectedWords.length === 0 ? 0 : Math.round((matchedCount / expectedWords.length) * 100);

  return { similarityPercent, wordResults, missedWords };
}

export function checkModuleQuizPass(correctCount: number, totalCount: number): {
  percent: number;
  passed: boolean;
} {
  if (totalCount <= 0) return { percent: 0, passed: false };
  const percent = Math.round((correctCount / totalCount) * 100);
  return { percent, passed: percent >= 70 };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export interface MecExamSummary {
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  oralScore: number;
  totalScore: number;
  percentage: number;
  passed: boolean;
}

export function calculateExamResult(
  listeningScore: number,
  readingScore: number,
  writingScore: number,
  oralScore: number
): MecExamSummary {
  const clamp10 = (v: number) => Math.max(0, Math.min(10, Math.round(v * 10) / 10));
  const l = clamp10(listeningScore);
  const r = clamp10(readingScore);
  const w = clamp10(writingScore);
  const o = clamp10(oralScore);
  const totalScore = Math.round((l + r + w + o) * 10) / 10;
  const percentage = Math.round((totalScore / 40) * 100);
  return {
    listeningScore: l,
    readingScore: r,
    writingScore: w,
    oralScore: o,
    totalScore,
    percentage,
    passed: totalScore >= 24,
  };
}

export interface ExamReadinessBreakdown {
  overall: number;
  auditiva: number;
  leitora: number;
  escrita: number;
  oral: number;
}

export function calculateExamReadiness(profile: UserProfile, totalModules: number = 12): ExamReadinessBreakdown {
  const completedCount = profile.completedModules.length;
  const baseCurriculum = Math.min(100, Math.round((completedCount / Math.max(totalModules, 1)) * 60));

  const reviewedCards = Object.values(profile.srsState).filter((s) => s.repetitions >= 1).length;
  const srsBoost = Math.min(20, Math.round((reviewedCards / 30) * 20));

  const latestExam = profile.examHistory[0];
  const bestListeningExam = profile.examHistory.reduce((acc, e) => Math.max(acc, e.listeningScore * 10), 0);
  const bestReadingExam = profile.examHistory.reduce((acc, e) => Math.max(acc, e.readingScore * 10), 0);
  const bestWritingExam = profile.examHistory.reduce((acc, e) => Math.max(acc, e.writingScore * 10), 0);
  const bestOralExam = profile.examHistory.reduce((acc, e) => Math.max(acc, e.oralScore * 10), 0);

  const dictationBoost = Math.min(25, profile.practiceStats.dictationsCompleted * 5);
  const speakingBoost = Math.min(25, profile.practiceStats.speakingCompleted * 5);
  const roleplayBoost = Math.min(25, profile.practiceStats.roleplaysCompleted.length * 5);
  const notesBoost = Math.min(15, Object.values(profile.customNotes).filter((n) => n.trim().length > 10).length * 5);

  const latestEval = profile.levelHistory?.[0];
  const verbBoost = Math.min(10, (profile.practiceStats.verbsCompleted || 0) * 2);

  let auditiva = Math.min(
    100,
    Math.round(
      latestExam
        ? Math.max(baseCurriculum * 0.5 + dictationBoost + srsBoost * 0.5, bestListeningExam * 0.7 + dictationBoost * 0.8)
        : baseCurriculum * 0.7 + dictationBoost + srsBoost * 0.5
    )
  );

  let leitora = Math.min(
    100,
    Math.round(
      latestExam
        ? Math.max(baseCurriculum * 0.6 + srsBoost, bestReadingExam * 0.75 + srsBoost * 0.8)
        : baseCurriculum * 0.8 + srsBoost
    )
  );

  let escrita = Math.min(
    100,
    Math.round(
      latestExam
        ? Math.max(baseCurriculum * 0.5 + notesBoost + dictationBoost * 0.5 + verbBoost * 0.5, bestWritingExam * 0.8 + notesBoost)
        : baseCurriculum * 0.65 + notesBoost + dictationBoost * 0.6 + verbBoost * 0.5
    )
  );

  let oral = Math.min(
    100,
    Math.round(
      latestExam
        ? Math.max(baseCurriculum * 0.5 + speakingBoost + roleplayBoost, bestOralExam * 0.75 + roleplayBoost)
        : baseCurriculum * 0.6 + speakingBoost + roleplayBoost
    )
  );

  if (latestEval) {
    const evalBase = latestEval.mecReadinessPercent;
    auditiva = Math.min(100, Math.max(auditiva, Math.round(latestEval.skills.clarity * 0.6 + evalBase * 0.35)));
    leitora = Math.min(100, Math.max(leitora, Math.round(latestEval.skills.vocabulary * 0.6 + evalBase * 0.35)));
    escrita = Math.min(100, Math.max(escrita, Math.round(latestEval.skills.grammar * 0.6 + evalBase * 0.35)));
    oral = Math.min(100, Math.max(oral, Math.round(latestEval.skills.naturalness * 0.6 + evalBase * 0.35)));
  }

  const avgSkills = Math.round((auditiva + leitora + escrita + oral) / 4);
  const overall = latestEval
    ? Math.min(100, Math.max(avgSkills, Math.round(latestEval.mecReadinessPercent * 0.9)))
    : avgSkills;
  return { overall, auditiva, leitora, escrita, oral };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayKey: string = getLocalDateKey()
): { streakDays: number; lastActiveDate: string } {
  if (lastActiveDate === todayKey) {
    return { streakDays: Math.max(1, currentStreak), lastActiveDate: todayKey };
  }
  if (!lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayKey };
  }
  const prev = new Date(`${lastActiveDate}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, lastActiveDate: todayKey };
  }
  return { streakDays: 1, lastActiveDate: todayKey };
}

export function daysUntilTargetDate(targetDateStr: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${targetDateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.ceil((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}
