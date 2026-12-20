import type {
  AppStateData,
  CelpeBrasBand,
  DailyGoalMinutes,
  DisplayOptions,
  ExamPrepProgress,
  FlashcardSessionSize,
  ModuleStepId,
  StreetTrapsProgress,
  UiLanguage,
  UserProfile,
} from '../types';

export const STORAGE_KEY = 'falabrasil_state_v1';

export const DEFAULT_DISPLAY_OPTIONS: DisplayOptions = {
  showDarijaAr: true,
  showDarijaLat: true,
  showMeaningEnFr: true,
  showPhonetics: true,
  showFrenchBridge: true,
};

/**
 * Clean storage abstraction layer ready for future Supabase migration.
 */
export interface StorageAdapter {
  load(): AppStateData;
  save(state: AppStateData): void;
  exportJson(state: AppStateData): string;
  parseImportJson(raw: string): { ok: true; data: AppStateData } | { ok: false; error: string };
}

function defaultTargetDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 90);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProfile(id: 'profile_1' | 'profile_2', name: string): UserProfile {
  return {
    id,
    name,
    dailyGoalMinutes: 15,
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    targetExamDate: defaultTargetDate(),
    voiceGender: 'female',
    completedModules: [],
    moduleStepsCompleted: {},
    moduleScores: {},
    srsState: {},
    customCards: [],
    savedVocabIds: [],
    favoriteCardIds: [],
    studyQueueCardIds: [],
    displayOptions: { ...DEFAULT_DISPLAY_OPTIONS },
    flashcardSessionSize: 15,
    customNotes: {},
    practiceStats: {
      dictationsCompleted: 0,
      speakingCompleted: 0,
      roleplaysCompleted: [],
      roleplaySimCompleted: [],
      listenQuizCompleted: 0,
      matchPairsCompleted: 0,
      sentenceBuilderCompleted: 0,
      verbsCompleted: 0,
    },
    examHistory: [],
    examPrep: {
      bestOralBand: null,
      bestOralAverage: 0,
      completedTaskIds: [],
      taskScores: {},
      oralHistory: [],
    },
    streetTraps: {
      bookmarkedIds: [],
      masteredIds: [],
      bestRapidFireScore: 0,
      bestRapidFireStreak: 0,
    },
    levelHistory: [],
    weakSpots: [],
    dailyRoutineDoneDate: null,
    dailyMiniDrillDoneDate: null,
  };
}

export function createInitialAppState(): AppStateData {
  return {
    version: 4,
    uiLanguage: 'en',
    activeProfileId: 'profile_1',
    showFrenchBridgeGlobal: true,
    speechSpeed: 1.0,
    onboardingCompleted: false,
    lastSyncedFingerprint: null,
    profiles: {
      profile_1: createDefaultProfile('profile_1', 'Learner 1'),
      profile_2: createDefaultProfile('profile_2', 'Learner 2'),
    },
  };
}

function sanitizeDisplayOptions(
  raw: unknown,
  fallbackFrenchBridge: boolean
): DisplayOptions {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_DISPLAY_OPTIONS, showFrenchBridge: fallbackFrenchBridge };
  }
  const r = raw as Partial<DisplayOptions>;
  return {
    showDarijaAr: typeof r.showDarijaAr === 'boolean' ? r.showDarijaAr : true,
    showDarijaLat: typeof r.showDarijaLat === 'boolean' ? r.showDarijaLat : true,
    showMeaningEnFr: typeof r.showMeaningEnFr === 'boolean' ? r.showMeaningEnFr : true,
    showPhonetics: typeof r.showPhonetics === 'boolean' ? r.showPhonetics : true,
    showFrenchBridge:
      typeof r.showFrenchBridge === 'boolean' ? r.showFrenchBridge : fallbackFrenchBridge,
  };
}

function sanitizeSessionSize(raw: unknown): FlashcardSessionSize {
  if (raw === 10 || raw === 15 || raw === 20) return raw;
  return 15;
}

function sanitizeDailyGoal(raw: unknown): DailyGoalMinutes {
  if (raw === 10 || raw === 15 || raw === 30) return raw;
  return 15;
}

function sanitizeUiLanguage(raw: unknown): UiLanguage {
  if (raw === 'en' || raw === 'fr' || raw === 'darija' || raw === 'pt') return raw;
  return 'en';
}

function sanitizeModuleSteps(raw: unknown): Record<string, ModuleStepId[]> {
  if (!raw || typeof raw !== 'object') return {};
  const validSteps = new Set<ModuleStepId>(['explicacao', 'dialogo', 'vocabulario', 'quiz']);
  const out: Record<string, ModuleStepId[]> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(val)) {
      out[key] = val.filter((s): s is ModuleStepId => validSteps.has(s as ModuleStepId));
    }
  }
  return out;
}

function sanitizeProfile(
  raw: unknown,
  id: 'profile_1' | 'profile_2',
  fallbackName: string,
  fallbackFrenchBridge: boolean
): UserProfile {
  const base = createDefaultProfile(id, fallbackName);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<UserProfile>;
  return {
    ...base,
    ...r,
    id,
    name: typeof r.name === 'string' && r.name.trim() ? r.name.trim() : fallbackName,
    dailyGoalMinutes: sanitizeDailyGoal(r.dailyGoalMinutes),
    xp: typeof r.xp === 'number' && Number.isFinite(r.xp) ? Math.max(0, r.xp) : 0,
    streakDays:
      typeof r.streakDays === 'number' && Number.isFinite(r.streakDays)
        ? Math.max(0, r.streakDays)
        : 0,
    voiceGender: r.voiceGender === 'male' ? 'male' : 'female',
    completedModules: Array.isArray(r.completedModules) ? r.completedModules : [],
    moduleStepsCompleted: sanitizeModuleSteps(r.moduleStepsCompleted),
    moduleScores: r.moduleScores && typeof r.moduleScores === 'object' ? r.moduleScores : {},
    srsState: r.srsState && typeof r.srsState === 'object' ? r.srsState : {},
    customCards: Array.isArray(r.customCards) ? r.customCards : [],
    savedVocabIds: Array.isArray(r.savedVocabIds) ? r.savedVocabIds : [],
    favoriteCardIds: Array.isArray(r.favoriteCardIds) ? r.favoriteCardIds : [],
    studyQueueCardIds: Array.isArray(r.studyQueueCardIds) ? r.studyQueueCardIds : [],
    displayOptions: sanitizeDisplayOptions(r.displayOptions, fallbackFrenchBridge),
    flashcardSessionSize: sanitizeSessionSize(r.flashcardSessionSize),
    customNotes: r.customNotes && typeof r.customNotes === 'object' ? r.customNotes : {},
    practiceStats: {
      dictationsCompleted: r.practiceStats?.dictationsCompleted ?? 0,
      speakingCompleted: r.practiceStats?.speakingCompleted ?? 0,
      roleplaysCompleted: Array.isArray(r.practiceStats?.roleplaysCompleted)
        ? r.practiceStats.roleplaysCompleted
        : [],
      roleplaySimCompleted: Array.isArray(r.practiceStats?.roleplaySimCompleted)
        ? r.practiceStats.roleplaySimCompleted
        : [],
      listenQuizCompleted: r.practiceStats?.listenQuizCompleted ?? 0,
      matchPairsCompleted: r.practiceStats?.matchPairsCompleted ?? 0,
      sentenceBuilderCompleted: r.practiceStats?.sentenceBuilderCompleted ?? 0,
      verbsCompleted: r.practiceStats?.verbsCompleted ?? 0,
    },
    examHistory: Array.isArray(r.examHistory) ? r.examHistory : [],
    examPrep: sanitizeExamPrep(r.examPrep),
    streetTraps: sanitizeStreetTraps(r.streetTraps),
    levelHistory: Array.isArray(r.levelHistory) ? r.levelHistory : [],
    weakSpots: Array.isArray(r.weakSpots) ? r.weakSpots : [],
  };
}

function sanitizeStreetTraps(raw: unknown): StreetTrapsProgress {
  const empty: StreetTrapsProgress = {
    bookmarkedIds: [],
    masteredIds: [],
    bestRapidFireScore: 0,
    bestRapidFireStreak: 0,
  };
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Partial<StreetTrapsProgress>;
  const cleanIds = (arr: unknown) =>
    Array.isArray(arr)
      ? Array.from(
          new Set(arr.filter((id): id is string => typeof id === 'string' && id.length <= 24))
        ).slice(0, 80)
      : [];
  const safeInt = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
  return {
    bookmarkedIds: cleanIds(r.bookmarkedIds),
    masteredIds: cleanIds(r.masteredIds),
    bestRapidFireScore: safeInt(r.bestRapidFireScore),
    bestRapidFireStreak: safeInt(r.bestRapidFireStreak),
  };
}

const VALID_CELPE_BANDS = new Set<CelpeBrasBand>([
  'Básico',
  'Intermediário',
  'Intermediário Superior',
  'Avançado',
]);

function sanitizeExamPrep(raw: unknown): ExamPrepProgress {
  const empty: ExamPrepProgress = {
    bestOralBand: null,
    bestOralAverage: 0,
    completedTaskIds: [],
    taskScores: {},
    oralHistory: [],
  };
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Partial<ExamPrepProgress>;
  const bestOralBand: CelpeBrasBand | null =
    typeof r.bestOralBand === 'string' && VALID_CELPE_BANDS.has(r.bestOralBand as CelpeBrasBand)
      ? (r.bestOralBand as CelpeBrasBand)
      : null;
  const bestOralAverage =
    typeof r.bestOralAverage === 'number' && Number.isFinite(r.bestOralAverage)
      ? Math.max(0, Math.min(5, Math.round(r.bestOralAverage * 10) / 10))
      : 0;
  const completedTaskIds = Array.isArray(r.completedTaskIds)
    ? Array.from(
        new Set(
          r.completedTaskIds.filter((id): id is string => typeof id === 'string' && id.length <= 40)
        )
      ).slice(0, 20)
    : [];
  const taskScores: Record<string, number> = {};
  if (r.taskScores && typeof r.taskScores === 'object') {
    for (const [k, val] of Object.entries(r.taskScores as Record<string, unknown>)) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        taskScores[k.slice(0, 40)] = Math.max(0, Math.min(5, Math.round(val * 10) / 10));
      }
    }
  }
  const oralHistory = Array.isArray(r.oralHistory) ? r.oralHistory.slice(0, 15) : [];
  return {
    bestOralBand,
    bestOralAverage,
    completedTaskIds,
    taskScores,
    oralHistory,
  };
}

export function validateAndSanitizeState(
  raw: unknown
): { ok: true; data: AppStateData } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      error: 'Invalid JSON format: file must contain a FalaBrasil backup object.',
    };
  }
  const obj = raw as Partial<AppStateData>;
  if (!obj.profiles || typeof obj.profiles !== 'object') {
    return { ok: false, error: 'Invalid backup: "profiles" field not found.' };
  }
  const activeProfileId = obj.activeProfileId === 'profile_2' ? 'profile_2' : 'profile_1';
  const speechSpeed = obj.speechSpeed === 0.75 ? 0.75 : 1.0;
  const showFrenchBridgeGlobal =
    typeof obj.showFrenchBridgeGlobal === 'boolean' ? obj.showFrenchBridgeGlobal : true;
  const uiLanguage = sanitizeUiLanguage(obj.uiLanguage);

  const profile1 = sanitizeProfile(
    obj.profiles.profile_1,
    'profile_1',
    'Learner 1',
    showFrenchBridgeGlobal
  );
  const profile2 = sanitizeProfile(
    obj.profiles.profile_2,
    'profile_2',
    'Learner 2',
    showFrenchBridgeGlobal
  );

  const hasLegacyActivity =
    profile1.xp > 0 ||
    profile1.completedModules.length > 0 ||
    profile1.name !== 'Learner 1' ||
    profile2.xp > 0 ||
    profile2.completedModules.length > 0;

  const onboardingCompleted =
    typeof obj.onboardingCompleted === 'boolean' ? obj.onboardingCompleted : hasLegacyActivity;

  const lastSyncedFingerprint =
    typeof obj.lastSyncedFingerprint === 'string' && obj.lastSyncedFingerprint.length > 0
      ? obj.lastSyncedFingerprint
      : null;

  return {
    ok: true,
    data: {
      version: 4,
      uiLanguage,
      activeProfileId,
      showFrenchBridgeGlobal,
      speechSpeed,
      onboardingCompleted,
      lastSyncedFingerprint,
      profiles: {
        profile_1: profile1,
        profile_2: profile2,
      },
    },
  };
}

export class LocalStorageAdapter implements StorageAdapter {
  private readonly key: string;

  constructor(key: string = STORAGE_KEY) {
    this.key = key;
  }

  load(): AppStateData {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialAppState();
    }
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return createInitialAppState();
      const parsed = JSON.parse(raw);
      const result = validateAndSanitizeState(parsed);
      return result.ok ? result.data : createInitialAppState();
    } catch {
      return createInitialAppState();
    }
  }

  save(state: AppStateData): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  exportJson(state: AppStateData): string {
    return JSON.stringify(state, null, 2);
  }

  parseImportJson(raw: string): { ok: true; data: AppStateData } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(raw);
      return validateAndSanitizeState(parsed);
    } catch {
      return {
        ok: false,
        error: 'Could not parse JSON file. Make sure the backup file is valid.',
      };
    }
  }
}

export const storageAdapter: StorageAdapter = new LocalStorageAdapter();
