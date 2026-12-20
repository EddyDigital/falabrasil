import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  BookOpen,
  Layers,
  Mic,
  Bookmark,
  GraduationCap,
  Settings,
  Flame,
  Globe,
  MessageSquare,
  User,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import type {
  AppStateData,
  DailyGoalMinutes,
  DisplayOptions,
  ExamAttemptRecord,
  FlashcardItem,
  FlashcardSessionSize,
  LevelEvaluationRecord,
  MiniTaskEvaluation,
  ModuleStepId,
  ModuleVocab,
  OralInterviewEvaluation,
  SrsRating,
  TabId,
  UiLanguage,
  UserProfile,
  VoiceGender,
} from './types';
import { isHigherCelpeBrasBand } from './utils/examPrepEngine';
import { createDefaultProfile, storageAdapter } from './utils/storage';
import { calculateNextReview, isCardDue } from './utils/srs';
import { computeUpdatedStreak, getLocalDateKey } from './utils/scoring';
import { recordWeakSpotReview, upsertWeakSpot } from './utils/weakSpots';
import {
  applySyncedPayloadToState,
  decodeProgressSyncCode,
  extractSyncFromHash,
  getPayloadSummary,
  getProfileSummary,
  getProgressSyncFingerprint,
  hasMeaningfulLocalProgress,
  type CompactSyncPayload,
} from './utils/progressSync';
import { getUiStrings, UI_LANGUAGE_OPTIONS } from './utils/i18n';
import { getSyncStrings } from './utils/syncI18n';
import { CURRICULUM_MODULES } from './data/curriculum';
import { INITIAL_FLASHCARDS } from './data/flashcards';
import { DashboardTab } from './components/DashboardTab';
import { CurriculumTab } from './components/CurriculumTab';
import { FlashcardsTab } from './components/FlashcardsTab';
import { PracticeTab, type PracticeMode } from './components/PracticeTab';
import type { StreetTrapsSubTab } from './components/StreetTrapsModule';
import { ConverseTab } from './components/ConverseTab';
import { PhrasebookTab } from './components/PhrasebookTab';
import { ExamTab } from './components/ExamTab';
import type { RoleplayMissionId } from './data/roleplayMissions';
import { SettingsModal } from './components/SettingsModal';
import { QuickHelperButton } from './components/QuickHelperButton';
import { OnboardingModal } from './components/OnboardingModal';
import { ProgressSyncModal } from './components/ProgressSyncModal';
import { SyncConflictModal } from './components/SyncConflictModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  initSpeechVoices,
  setActiveVoiceGender,
  stopSpeaking,
  type SpeechRate,
} from './utils/speech';

const NAV_ICONS: Record<TabId, typeof Home> = {
  hoje: Home,
  trilha: BookOpen,
  cards: Layers,
  pratica: Mic,
  converse: MessageSquare,
  phrasebook: Bookmark,
  exame: GraduationCap,
};

const PRIMARY_TABS: TabId[] = [
  'hoje',
  'trilha',
  'pratica',
  'converse',
  'exame',
];

interface ToastMessage {
  id: number;
  text: string;
  variant: 'success' | 'error';
}

export default function App() {
  const [state, setState] = useState<AppStateData>(() => storageAdapter.load());
  const [activeTab, setActiveTab] = useState<TabId>('hoje');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [practiceInitialMode, setPracticeInitialMode] = useState<PracticeMode | undefined>(undefined);
  const [practiceNavTick, setPracticeNavTick] = useState(0);
  const [practiceInitialMissionId, setPracticeInitialMissionId] = useState<RoleplayMissionId | null>(null);
  const [practiceInitialStreetSubTab, setPracticeInitialStreetSubTab] = useState<StreetTrapsSubTab>('traps');
  const [showSettings, setShowSettings] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [pendingSyncPayload, setPendingSyncPayload] = useState<CompactSyncPayload | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const autostartBypass = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const showToast = useCallback((text: string, variant: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((curr) => (curr?.id === toast.id ? null : curr));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist every state transition to localStorage
  useEffect(() => {
    storageAdapter.save(state);
  }, [state]);

  // Preload browser voices with voiceschanged listener
  useEffect(() => {
    initSpeechVoices();
  }, []);

  const applyIncomingSyncPayload = useCallback(
    (payload: CompactSyncPayload) => {
      setState((prev) => applySyncedPayloadToState(prev, payload));
      setPendingSyncPayload(null);
      setShowSyncModal(false);
      const restoredStrings = getSyncStrings(payload.l);
      showToast(restoredStrings.toasts.welcomeBack(payload.n), 'success');
    },
    [showToast]
  );

  const handleIncomingSyncCode = useCallback(
    (rawValue: string) => {
      const decoded = decodeProgressSyncCode(rawValue);
      if (!decoded.ok) {
        const errStrings = getSyncStrings(stateRef.current.uiLanguage);
        showToast(errStrings.toasts.errors[decoded.errorCode], 'error');
        return;
      }
      if (hasMeaningfulLocalProgress(stateRef.current)) {
        setPendingSyncPayload(decoded.payload);
      } else {
        applyIncomingSyncPayload(decoded.payload);
      }
    },
    [applyIncomingSyncPayload, showToast]
  );

  // Auto-detect #sync=FB1-... on initial load and hashchange, then immediately strip from URL bar
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const processCurrentHash = () => {
      const rawCode = extractSyncFromHash(window.location.hash);
      if (!rawCode) return;
      // Strip #sync=... cleanly so URL bar stays tidy and reloads never re-trigger
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
      handleIncomingSyncCode(rawCode);
    };

    processCurrentHash();
    window.addEventListener('hashchange', processCurrentHash);
    return () => window.removeEventListener('hashchange', processCurrentHash);
  }, [handleIncomingSyncCode]);

  const uiLang = state.uiLanguage;
  const t = getUiStrings(uiLang);
  const syncStrings = getSyncStrings(uiLang);
  const activeProfile = state.profiles[state.activeProfileId];

  // Keep global speech engine synced to the active learner's Male/Female voice choice
  useEffect(() => {
    setActiveVoiceGender(activeProfile.voiceGender);
  }, [activeProfile.voiceGender]);

  const currentSyncFingerprint = useMemo(() => getProgressSyncFingerprint(state), [state]);
  const hasUnsyncedProgress = useMemo(() => {
    if (!hasMeaningfulLocalProgress(state)) return false;
    return state.lastSyncedFingerprint !== currentSyncFingerprint;
  }, [state, currentSyncFingerprint]);

  const allCards = useMemo<FlashcardItem[]>(() => {
    return [...activeProfile.customCards, ...INITIAL_FLASHCARDS];
  }, [activeProfile.customCards]);

  const dueCardsCount = useMemo(() => {
    const now = Date.now();
    const queueSet = new Set(activeProfile.studyQueueCardIds);
    return allCards.filter(
      (card) => queueSet.has(card.id) || isCardDue(activeProfile.srsState[card.id], now)
    ).length;
  }, [allCards, activeProfile.srsState, activeProfile.studyQueueCardIds]);

  const updateActiveProfile = (updater: (profile: UserProfile) => UserProfile) => {
    setState((prev) => {
      const pid = prev.activeProfileId;
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [pid]: updater(prev.profiles[pid]),
        },
      };
    });
  };

  const withStreakAndXp = (profile: UserProfile, xpGain: number): UserProfile => {
    const streak = computeUpdatedStreak(profile.streakDays, profile.lastActiveDate);
    return {
      ...profile,
      xp: profile.xp + xpGain,
      streakDays: streak.streakDays,
      lastActiveDate: streak.lastActiveDate,
    };
  };

  const handleCompleteOnboarding = (
    name: string,
    selectedLang: UiLanguage,
    dailyGoalMinutes: DailyGoalMinutes
  ) => {
    setState((prev) => {
      const pid = prev.activeProfileId;
      const next: AppStateData = {
        ...prev,
        uiLanguage: selectedLang,
        onboardingCompleted: true,
        profiles: {
          ...prev.profiles,
          [pid]: {
            ...prev.profiles[pid],
            name,
            dailyGoalMinutes,
          },
        },
      };
      return {
        ...next,
        lastSyncedFingerprint: getProgressSyncFingerprint(next),
      };
    });
  };

  const handleMarkSynced = () => {
    setState((prev) => ({
      ...prev,
      lastSyncedFingerprint: getProgressSyncFingerprint(prev),
    }));
  };

  const handleRequestRestoreFromModal = (payload: CompactSyncPayload) => {
    if (hasMeaningfulLocalProgress(state)) {
      setShowSyncModal(false);
      setPendingSyncPayload(payload);
    } else {
      applyIncomingSyncPayload(payload);
    }
  };

  const handleResetActiveProgress = () => {
    stopSpeaking();
    setState((prev) => {
      const pid = prev.activeProfileId;
      const currentName = prev.profiles[pid].name;
      const currentGoal = prev.profiles[pid].dailyGoalMinutes || 15;
      const freshProfile = createDefaultProfile(pid, currentName);
      freshProfile.dailyGoalMinutes = currentGoal;
      const next: AppStateData = {
        ...prev,
        profiles: {
          ...prev.profiles,
          [pid]: freshProfile,
        },
      };
      return {
        ...next,
        lastSyncedFingerprint: getProgressSyncFingerprint(next),
      };
    });
    setShowSyncModal(false);
    showToast(syncStrings.modal.resetSuccessToast, 'success');
  };

  const handleChangeUiLanguage = (nextLang: UiLanguage) => {
    setState((prev) => ({ ...prev, uiLanguage: nextLang }));
  };

  const handleUpdateDisplayOptions = (next: DisplayOptions) => {
    updateActiveProfile((p) => ({
      ...p,
      displayOptions: next,
    }));
  };

  const handleUpdateVoiceGender = (gender: VoiceGender) => {
    setActiveVoiceGender(gender);
    updateActiveProfile((p) => ({
      ...p,
      voiceGender: gender,
    }));
  };

  const handleUpdateSessionSize = (size: FlashcardSessionSize) => {
    updateActiveProfile((p) => ({
      ...p,
      flashcardSessionSize: size,
    }));
  };

  const handleNavigateTab = (tab: TabId) => {
    stopSpeaking();
    if (tab === 'cards') {
      setPracticeInitialMode('cards');
      setPracticeNavTick((n) => n + 1);
      setActiveTab('pratica');
      setSelectedModuleId(null);
      return;
    }
    if (tab === 'phrasebook') {
      setPracticeInitialMode('phrasebook');
      setPracticeNavTick((n) => n + 1);
      setActiveTab('pratica');
      setSelectedModuleId(null);
      return;
    }
    setActiveTab(tab);
    if (tab !== 'trilha') {
      setSelectedModuleId(null);
    }
  };

  const handleOpenModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveTab('trilha');
  };

  const handleMarkModuleStep = (moduleId: string, step: ModuleStepId) => {
    updateActiveProfile((p) => {
      const current = p.moduleStepsCompleted[moduleId] ?? [];
      if (current.includes(step)) return p;
      return {
        ...p,
        moduleStepsCompleted: {
          ...p.moduleStepsCompleted,
          [moduleId]: [...current, step],
        },
      };
    });
  };

  const handleRateCard = (cardId: string, rating: SrsRating) => {
    updateActiveProfile((p) => {
      const nextSrs = calculateNextReview(p.srsState[cardId], cardId, rating);
      const nextQueue =
        rating === 'good' || rating === 'easy'
          ? p.studyQueueCardIds.filter((id) => id !== cardId)
          : p.studyQueueCardIds;
      return withStreakAndXp(
        {
          ...p,
          srsState: { ...p.srsState, [cardId]: nextSrs },
          studyQueueCardIds: nextQueue,
        },
        rating === 'again' ? 2 : 5
      );
    });
  };

  const handleAddCustomCard = (cardData: Omit<FlashcardItem, 'id' | 'isCustom'>) => {
    const newCard: FlashcardItem = {
      ...cardData,
      id: `custom-${Date.now()}`,
      isCustom: true,
    };
    updateActiveProfile((p) => ({
      ...p,
      customCards: [newCard, ...p.customCards],
      studyQueueCardIds: [newCard.id, ...p.studyQueueCardIds],
    }));
  };

  const handleAddVocabToSrs = (vocab: ModuleVocab) => {
    updateActiveProfile((p) => {
      if (p.savedVocabIds.includes(vocab.id)) return p;
      const newCard: FlashcardItem = {
        id: `vocab-${vocab.id}`,
        category: vocab.category,
        pt: vocab.pt,
        phonetic: vocab.phonetic,
        darijaAr: vocab.darijaAr,
        darijaLat: vocab.darijaLat,
        frenchBridge: vocab.frenchBridge,
        isFalseFriend: vocab.isFalseFriend,
        examplePt: vocab.examplePt,
        exampleDarijaAr: vocab.exampleDarijaAr,
        exampleDarijaLat: vocab.exampleDarijaLat,
        isCustom: true,
      };
      return {
        ...p,
        savedVocabIds: [...p.savedVocabIds, vocab.id],
        customCards: [newCard, ...p.customCards],
        studyQueueCardIds: [newCard.id, ...p.studyQueueCardIds],
      };
    });
  };

  const handleToggleFavoriteCard = (cardId: string) => {
    updateActiveProfile((p) => {
      const exists = p.favoriteCardIds.includes(cardId);
      return {
        ...p,
        favoriteCardIds: exists
          ? p.favoriteCardIds.filter((id) => id !== cardId)
          : [cardId, ...p.favoriteCardIds],
      };
    });
  };

  const handleToggleStudyQueueCard = (cardId: string) => {
    updateActiveProfile((p) => {
      const exists = p.studyQueueCardIds.includes(cardId);
      return {
        ...p,
        studyQueueCardIds: exists
          ? p.studyQueueCardIds.filter((id) => id !== cardId)
          : [cardId, ...p.studyQueueCardIds],
      };
    });
  };

  const handleCompleteModuleQuiz = (moduleId: string, scorePercent: number, passed: boolean) => {
    updateActiveProfile((p) => {
      const prevBest = p.moduleScores[moduleId] ?? 0;
      const alreadyCompleted = p.completedModules.includes(moduleId);
      const nextCompleted =
        passed && !alreadyCompleted ? [...p.completedModules, moduleId] : p.completedModules;
      const xpGain = passed ? (alreadyCompleted ? 15 : 50) : 10;
      const prevSteps = p.moduleStepsCompleted[moduleId] ?? [];
      const nextSteps: ModuleStepId[] = passed
        ? ['explicacao', 'dialogo', 'vocabulario', 'quiz']
        : prevSteps.includes('quiz')
        ? prevSteps
        : [...prevSteps, 'quiz'];

      return withStreakAndXp(
        {
          ...p,
          completedModules: nextCompleted,
          moduleStepsCompleted: {
            ...p.moduleStepsCompleted,
            [moduleId]: nextSteps,
          },
          moduleScores: {
            ...p.moduleScores,
            [moduleId]: Math.max(prevBest, scorePercent),
          },
        },
        xpGain
      );
    });
  };

  const handleSaveNote = (moduleId: string, note: string) => {
    updateActiveProfile((p) => ({
      ...p,
      customNotes: { ...p.customNotes, [moduleId]: note },
    }));
  };

  const handleCompleteListenQuiz = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            listenQuizCompleted: p.practiceStats.listenQuizCompleted + 1,
          },
        },
        10
      )
    );
  };

  const handleCompleteMatchPairs = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            matchPairsCompleted: p.practiceStats.matchPairsCompleted + 1,
          },
        },
        20
      )
    );
  };

  const handleCompleteSentenceBuilder = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            sentenceBuilderCompleted: p.practiceStats.sentenceBuilderCompleted + 1,
          },
        },
        15
      )
    );
  };

  const handleCompleteDictation = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            dictationsCompleted: p.practiceStats.dictationsCompleted + 1,
          },
        },
        15
      )
    );
  };

  const handleCompleteSpeaking = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            speakingCompleted: p.practiceStats.speakingCompleted + 1,
          },
        },
        15
      )
    );
  };

  const handleCompleteRoleplay = (scenarioId: string) => {
    const today = getLocalDateKey();
    updateActiveProfile((p) => {
      const done = p.practiceStats.roleplaysCompleted.includes(scenarioId)
        ? p.practiceStats.roleplaysCompleted
        : [...p.practiceStats.roleplaysCompleted, scenarioId];
      return withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            roleplaysCompleted: done,
          },
        },
        30
      );
    });
  };

  const handleCompleteSimMission = (missionId: RoleplayMissionId, xpReward: number) => {
    const today = getLocalDateKey();
    updateActiveProfile((p) => {
      const current = p.practiceStats.roleplaySimCompleted || [];
      const done = current.includes(missionId) ? current : [...current, missionId];
      return withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            roleplaySimCompleted: done,
          },
        },
        xpReward
      );
    });
  };

  const handleOpenRoleplaySimulator = (missionId?: RoleplayMissionId) => {
    stopSpeaking();
    setPracticeInitialMode('simulador');
    setPracticeInitialMissionId(missionId ?? null);
    setPracticeNavTick((n) => n + 1);
    setActiveTab('pratica');
  };

  const handleOpenStreetTraps = (subTab: StreetTrapsSubTab = 'traps') => {
    stopSpeaking();
    setPracticeInitialMode('streetTraps');
    setPracticeInitialStreetSubTab(subTab);
    setPracticeNavTick((n) => n + 1);
    setActiveTab('pratica');
  };

  const handleToggleStreetTrapBookmark = (itemId: string) => {
    updateActiveProfile((p) => {
      const prev = p.streetTraps ?? {
        bookmarkedIds: [],
        masteredIds: [],
        bestRapidFireScore: 0,
        bestRapidFireStreak: 0,
      };
      const exists = prev.bookmarkedIds.includes(itemId);
      return {
        ...p,
        streetTraps: {
          ...prev,
          bookmarkedIds: exists
            ? prev.bookmarkedIds.filter((id) => id !== itemId)
            : [itemId, ...prev.bookmarkedIds],
        },
      };
    });
  };

  const handleCompleteRapidFire = (payload: {
    score: number;
    maxStreak: number;
    masteredItemIds: string[];
  }) => {
    const today = getLocalDateKey();
    updateActiveProfile((p) => {
      const prev = p.streetTraps ?? {
        bookmarkedIds: [],
        masteredIds: [],
        bestRapidFireScore: 0,
        bestRapidFireStreak: 0,
      };
      const mergedMastered = Array.from(
        new Set([...prev.masteredIds, ...payload.masteredItemIds])
      ).slice(0, 80);
      const xpGain = Math.max(10, Math.min(60, Math.round(payload.score / 4)));
      return withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          streetTraps: {
            ...prev,
            bestRapidFireScore: Math.max(prev.bestRapidFireScore || 0, payload.score),
            bestRapidFireStreak: Math.max(prev.bestRapidFireStreak || 0, payload.maxStreak),
            masteredIds: mergedMastered,
          },
        },
        xpGain
      );
    });
  };

  const handleSaveExamAttempt = (attempt: ExamAttemptRecord) => {
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          examHistory: [attempt, ...p.examHistory],
        },
        attempt.passed ? 100 : 40
      )
    );
  };

  const handleSaveOralPrepResult = (evaluation: OralInterviewEvaluation) => {
    updateActiveProfile((p) => {
      const prev = p.examPrep ?? {
        bestOralBand: null,
        bestOralAverage: 0,
        completedTaskIds: [],
        taskScores: {},
        oralHistory: [],
      };
      const nextBand = isHigherCelpeBrasBand(evaluation.band, prev.bestOralBand)
        ? evaluation.band
        : prev.bestOralBand;
      const nextAvg = Math.max(prev.bestOralAverage || 0, evaluation.averageScore);
      return withStreakAndXp(
        {
          ...p,
          examPrep: {
            ...prev,
            bestOralBand: nextBand,
            bestOralAverage: nextAvg,
            oralHistory: [evaluation, ...(prev.oralHistory || [])].slice(0, 15),
          },
        },
        60
      );
    });
  };

  const handleSaveMiniTaskResult = (evaluation: MiniTaskEvaluation) => {
    updateActiveProfile((p) => {
      const prev = p.examPrep ?? {
        bestOralBand: null,
        bestOralAverage: 0,
        completedTaskIds: [],
        taskScores: {},
        oralHistory: [],
      };
      const completedTaskIds = prev.completedTaskIds.includes(evaluation.taskId)
        ? prev.completedTaskIds
        : [...prev.completedTaskIds, evaluation.taskId];
      const prevBest = prev.taskScores[evaluation.taskId] ?? 0;
      return withStreakAndXp(
        {
          ...p,
          examPrep: {
            ...prev,
            completedTaskIds,
            taskScores: {
              ...prev.taskScores,
              [evaluation.taskId]: Math.max(prevBest, evaluation.overallScore),
            },
          },
        },
        35
      );
    });
  };

  const handleSaveLevelEval = (record: LevelEvaluationRecord) => {
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          levelHistory: [record, ...p.levelHistory].slice(0, 20),
        },
        35
      )
    );
  };

  const handleLogWeakSpot = (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => {
    updateActiveProfile((p) => ({
      ...p,
      weakSpots: upsertWeakSpot(p.weakSpots, entry),
    }));
  };

  const handleReviewWeakSpot = (id: string, gotItRight: boolean) => {
    updateActiveProfile((p) => {
      const { nextItems } = recordWeakSpotReview(p.weakSpots, id, gotItRight);
      return withStreakAndXp(
        {
          ...p,
          weakSpots: nextItems,
        },
        gotItRight ? 8 : 2
      );
    });
  };

  const handleCompleteVerbDrill = () => {
    const today = getLocalDateKey();
    updateActiveProfile((p) =>
      withStreakAndXp(
        {
          ...p,
          dailyMiniDrillDoneDate: today,
          practiceStats: {
            ...p.practiceStats,
            verbsCompleted: (p.practiceStats.verbsCompleted || 0) + 1,
          },
        },
        20
      )
    );
  };

  const handleSpeechSpeedChange = (rate: SpeechRate) => {
    setState((prev) => ({ ...prev, speechSpeed: rate }));
  };

  const dailySessionCapDisplay = Math.min(activeProfile.flashcardSessionSize, dueCardsCount);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Left Sidebar — 5 Clean Top-Level Tabs */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="font-display text-xl font-extrabold tracking-tight text-emerald-700 whitespace-nowrap">
            FalaBrasil
          </span>
        </div>

        <nav aria-label="Main navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {PRIMARY_TABS.map((tabId) => {
            const Icon = NAV_ICONS[tabId];
            const active =
              activeTab === tabId ||
              (tabId === 'pratica' && (activeTab === 'cards' || activeTab === 'phrasebook'));
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => handleNavigateTab(tabId)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
                  <span className="truncate">{t.nav[tabId]}</span>
                </span>
                {tabId === 'pratica' && dailySessionCapDisplay > 0 && (
                  <span className="text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                    {dailySessionCapDisplay}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-700 tabular-nums">
              <Flame className="w-4 h-4" />
              <span>{activeProfile.streakDays}d</span>
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {activeProfile.xp} XP
            </span>
          </div>
          <PWAInstallButton uiLang={uiLang} compact />
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>{t.settings}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 max-w-full">
        {/* Crisp Single-Line Top Bar (Zero Wrapping on 360px+) */}
        <header
          data-testid="app-top-header"
          className="sticky top-0 z-30 h-13 lg:h-16 w-full max-w-full bg-white/95 backdrop-blur-sm border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 flex-nowrap overflow-hidden"
        >
          {/* Mobile Brand Wordmark */}
          <span className="lg:hidden font-display text-[15px] sm:text-lg font-extrabold tracking-tight text-emerald-700 whitespace-nowrap shrink-0">
            FalaBrasil
          </span>

          {/* Desktop Learning Direction Subtitle */}
          <div className="hidden lg:block text-sm font-medium text-slate-500 whitespace-nowrap truncate">
            {t.appSubtitle}
          </div>

          {/* Right Controls: Language Pill + Profile Pill + Mobile Settings Icon */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 flex-nowrap min-w-0">
            {/* Compact UI Language Pill (Select on mobile, Segmented on md+) */}
            <div className="md:hidden relative inline-flex items-center shrink-0">
              <Globe className="w-3.5 h-3.5 text-slate-500 absolute left-2 pointer-events-none" />
              <select
                aria-label={t.uiLanguageAria}
                value={uiLang}
                onChange={(e) => handleChangeUiLanguage(e.target.value as UiLanguage)}
                className="min-h-[32px] pl-6 pr-1.5 py-1 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                {UI_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.short}
                  </option>
                ))}
              </select>
            </div>

            <div
              role="group"
              aria-label={t.uiLanguageAria}
              className="hidden md:inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
            >
              {UI_LANGUAGE_OPTIONS.map((opt) => {
                const isActive = uiLang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleChangeUiLanguage(opt.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Compact Profile & Portable Sync Pill */}
            <button
              type="button"
              data-testid="profile-sync-pill"
              onClick={() => setShowSyncModal(true)}
              aria-label={syncStrings.pill.ariaLabel(activeProfile.name, hasUnsyncedProgress)}
              title={
                hasUnsyncedProgress
                  ? syncStrings.pill.unsyncedTooltip
                  : syncStrings.pill.syncedTooltip
              }
              className="relative inline-flex items-center gap-1.5 min-h-[32px] px-2 sm:px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors text-[11px] sm:text-xs font-semibold whitespace-nowrap max-w-[106px] sm:max-w-[180px] shrink-0"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <User className="w-3 h-3" />
              </span>
              <span className="truncate">{activeProfile.name}</span>
              {hasUnsyncedProgress && (
                <span
                  data-testid="unsynced-dot"
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white shrink-0"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label={t.settingsAndBackup}
              className="lg:hidden min-h-[34px] min-w-[34px] flex items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Active Workspace — Generous pb-32 clearance above floating Quick Helper + Bottom Nav */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-32 lg:pb-16 min-w-0">
          {activeTab === 'hoje' && (
            <DashboardTab
              profile={activeProfile}
              modules={CURRICULUM_MODULES}
              dueCardsCount={dueCardsCount}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onNavigateTab={handleNavigateTab}
              onOpenModule={handleOpenModule}
              onOpenRoleplaySimulator={handleOpenRoleplaySimulator}
              onOpenStreetTraps={handleOpenStreetTraps}
              onUpdateExamDate={(date) =>
                updateActiveProfile((p) => ({ ...p, targetExamDate: date }))
              }
              onReviewWeakSpot={handleReviewWeakSpot}
            />
          )}

          {activeTab === 'trilha' && (
            <CurriculumTab
              modules={CURRICULUM_MODULES}
              profile={activeProfile}
              selectedModuleId={selectedModuleId}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onUpdateDisplayOptions={handleUpdateDisplayOptions}
              onUpdateVoiceGender={handleUpdateVoiceGender}
              onSelectModule={setSelectedModuleId}
              onMarkModuleStep={handleMarkModuleStep}
              onAddVocabToSrs={handleAddVocabToSrs}
              onCompleteModuleQuiz={handleCompleteModuleQuiz}
              onLogWeakSpot={handleLogWeakSpot}
              onSaveNote={handleSaveNote}
            />
          )}

          {activeTab === 'cards' && (
            <FlashcardsTab
              allCards={allCards}
              profile={activeProfile}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onUpdateDisplayOptions={handleUpdateDisplayOptions}
              onUpdateVoiceGender={handleUpdateVoiceGender}
              onUpdateSessionSize={handleUpdateSessionSize}
              onRateCard={handleRateCard}
              onAddCustomCard={handleAddCustomCard}
            />
          )}

          {activeTab === 'pratica' && (
            <PracticeTab
              allCards={allCards}
              dueCardsCount={dueCardsCount}
              profile={activeProfile}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onUpdateDisplayOptions={handleUpdateDisplayOptions}
              onUpdateVoiceGender={handleUpdateVoiceGender}
              onUpdateSessionSize={handleUpdateSessionSize}
              onRateCard={handleRateCard}
              onAddCustomCard={handleAddCustomCard}
              onToggleFavoriteCard={handleToggleFavoriteCard}
              onToggleStudyQueueCard={handleToggleStudyQueueCard}
              onCompleteListenQuiz={handleCompleteListenQuiz}
              onCompleteMatchPairs={handleCompleteMatchPairs}
              onCompleteSentenceBuilder={handleCompleteSentenceBuilder}
              onCompleteDictation={handleCompleteDictation}
              onCompleteSpeaking={handleCompleteSpeaking}
              onCompleteRoleplay={handleCompleteRoleplay}
              onCompleteSimMission={handleCompleteSimMission}
              onCompleteVerbDrill={handleCompleteVerbDrill}
              onToggleStreetTrapBookmark={handleToggleStreetTrapBookmark}
              onCompleteRapidFire={handleCompleteRapidFire}
              onLogWeakSpot={handleLogWeakSpot}
              onReviewWeakSpot={handleReviewWeakSpot}
              onOpenConverse={() => handleNavigateTab('converse')}
              initialMode={practiceInitialMode}
              initialNavTick={practiceNavTick}
              initialMissionId={practiceInitialMissionId}
              initialStreetSubTab={practiceInitialStreetSubTab}
            />
          )}

          {activeTab === 'converse' && (
            <ConverseTab
              profile={activeProfile}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onUpdateDisplayOptions={handleUpdateDisplayOptions}
              onUpdateVoiceGender={handleUpdateVoiceGender}
              onSaveCard={handleAddCustomCard}
              onSaveLevelEval={handleSaveLevelEval}
              onLogWeakSpot={handleLogWeakSpot}
              onOpenModule={handleOpenModule}
            />
          )}

          {activeTab === 'phrasebook' && (
            <PhrasebookTab
              allCards={allCards}
              profile={activeProfile}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onUpdateDisplayOptions={handleUpdateDisplayOptions}
              onUpdateVoiceGender={handleUpdateVoiceGender}
              onToggleFavorite={handleToggleFavoriteCard}
              onToggleStudyQueue={handleToggleStudyQueueCard}
              onOpenFlashcards={() => handleNavigateTab('cards')}
            />
          )}

          {activeTab === 'exame' && (
            <ExamTab
              profile={activeProfile}
              uiLang={uiLang}
              speechSpeed={state.speechSpeed}
              onSpeechSpeedChange={handleSpeechSpeedChange}
              onSaveAttempt={handleSaveExamAttempt}
              onSaveOralResult={handleSaveOralPrepResult}
              onSaveMiniTaskResult={handleSaveMiniTaskResult}
              onLogWeakSpot={handleLogWeakSpot}
            />
          )}
        </main>
      </div>

      {/* Floating "How Do I Say This in Brazil?" Quick Helper */}
      <QuickHelperButton
        uiLang={uiLang}
        speechSpeed={state.speechSpeed}
        voiceGender={activeProfile.voiceGender}
        onUpdateVoiceGender={handleUpdateVoiceGender}
        onSaveCard={handleAddCustomCard}
      />

      {/* Mobile Sticky Bottom Navigation (5 clean, evenly spaced tabs) */}
      <nav
        aria-label="Mobile navigation"
        data-testid="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {PRIMARY_TABS.map((tabId) => {
          const Icon = NAV_ICONS[tabId];
          const active =
            activeTab === tabId ||
            (tabId === 'pratica' && (activeTab === 'cards' || activeTab === 'phrasebook'));
          return (
            <button
              key={tabId}
              type="button"
              data-testid={`mobile-nav-${tabId}`}
              onClick={() => handleNavigateTab(tabId)}
              aria-current={active ? 'page' : undefined}
              className={`h-full flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                active ? 'text-emerald-700 font-bold' : 'text-slate-500 font-medium'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] leading-none truncate max-w-full">
                {t.navShort[tabId]}
              </span>
            </button>
          );
        })}
      </nav>

      {showSettings && (
        <SettingsModal
          state={state}
          onClose={() => setShowSettings(false)}
          onChangeUiLanguage={handleChangeUiLanguage}
          onUpdateDisplayOptions={handleUpdateDisplayOptions}
          onUpdateVoiceGender={handleUpdateVoiceGender}
          onUpdateProfileNames={(n1, n2) =>
            setState((prev) => ({
              ...prev,
              profiles: {
                profile_1: { ...prev.profiles.profile_1, name: n1 },
                profile_2: { ...prev.profiles.profile_2, name: n2 },
              },
            }))
          }
          onImportState={(next) => setState(next)}
        />
      )}

      {!state.onboardingCompleted && !pendingSyncPayload && !autostartBypass && (
        <OnboardingModal
          uiLang={uiLang}
          onChangeUiLanguage={handleChangeUiLanguage}
          onCompleteOnboarding={handleCompleteOnboarding}
          onRestoreFromPayload={applyIncomingSyncPayload}
        />
      )}

      {showSyncModal && (
        <ProgressSyncModal
          state={state}
          hasUnsyncedProgress={hasUnsyncedProgress}
          onClose={() => setShowSyncModal(false)}
          onMarkSynced={handleMarkSynced}
          onRequestRestore={handleRequestRestoreFromModal}
          onUpdateProfile={(newName, newGoal) => {
            updateActiveProfile((p) => ({
              ...p,
              name: newName,
              dailyGoalMinutes: newGoal,
            }));
          }}
          onResetProgress={handleResetActiveProgress}
          onNotify={showToast}
        />
      )}

      {pendingSyncPayload && (
        <SyncConflictModal
          uiLang={uiLang}
          localSummary={getProfileSummary(state)}
          incomingSummary={getPayloadSummary(pendingSyncPayload)}
          onKeepLocal={() => setPendingSyncPayload(null)}
          onLoadIncoming={() => applyIncomingSyncPayload(pendingSyncPayload)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="sync-toast"
          className={`fixed top-14 lg:top-20 left-1/2 -translate-x-1/2 z-[70] max-w-md w-[calc(100%-2rem)] rounded-xl border px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-sm font-medium ${
            toast.variant === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {toast.variant === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="leading-snug">{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
            className="p-1 rounded-md hover:bg-black/5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
