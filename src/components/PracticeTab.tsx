import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Grid2x2,
  Blocks,
  Keyboard,
  Mic,
  MicOff,
  MessagesSquare,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Volume2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  Timer,
  Flame,
  BookMarked,
  MessageSquare,
  Compass,
  Zap,
  Layers,
  Bookmark,
} from 'lucide-react';
import type {
  DisplayOptions,
  FlashcardItem,
  FlashcardSessionSize,
  RoleplayOption,
  RoleplayScenario,
  SrsRating,
  UiLanguage,
  UserProfile,
  VoiceGender,
} from '../types';
import { DICTATION_ITEMS, SPEAKING_ITEMS } from '../data/practice';
import { ROLEPLAY_SCENARIOS } from '../data/roleplays';
import {
  DICTATION_MEANINGS,
  ROLEPLAY_TRANSLATIONS,
  SPEAKING_MEANINGS,
  getCardEnFrLayer,
  getCardMeaning,
} from '../data/translations';
import {
  evaluateDictation,
  evaluatePronunciation,
  normalizePtText,
  tokenizePtWords,
} from '../utils/scoring';
import {
  buildListenQuizQuestion,
  buildMatchPairsRound,
  scrambleSentenceWords,
} from '../utils/practiceHelpers';
import {
  startPtBrRecognition,
  isSpeechRecognitionSupported,
  speakPtBr,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';
import { getUiStrings } from '../utils/i18n';
import { getExtraStrings } from '../utils/i18nExtra';
import { getRoleplaySimStrings } from '../utils/roleplaySimI18n';
import type { RoleplayMissionId } from '../data/roleplayMissions';
import { AudioButton } from './AudioButton';
import { DisplayOptionsPopover } from './DisplayOptionsPopover';
import { MeaningStack } from './MeaningStack';
import { VerbsHub } from './VerbsHub';
import { WeakSpotsPanel } from './WeakSpotsPanel';
import { RoleplaySimulator } from './RoleplaySimulator';
import { StreetTrapsModule, type StreetTrapsSubTab } from './StreetTrapsModule';
import { FlashcardsTab } from './FlashcardsTab';
import { PhrasebookTab } from './PhrasebookTab';
import { getStreetTrapsStrings } from '../utils/streetTrapsI18n';

interface PracticeTabProps {
  allCards: FlashcardItem[];
  dueCardsCount: number;
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onUpdateSessionSize: (size: FlashcardSessionSize) => void;
  onRateCard: (cardId: string, rating: SrsRating) => void;
  onAddCustomCard: (card: Omit<FlashcardItem, 'id' | 'isCustom'>) => void;
  onToggleFavoriteCard: (cardId: string) => void;
  onToggleStudyQueueCard: (cardId: string) => void;
  onCompleteListenQuiz: () => void;
  onCompleteMatchPairs: () => void;
  onCompleteSentenceBuilder: () => void;
  onCompleteDictation: () => void;
  onCompleteSpeaking: () => void;
  onCompleteRoleplay: (scenarioId: string) => void;
  onCompleteSimMission: (missionId: RoleplayMissionId, xpReward: number) => void;
  onCompleteVerbDrill: () => void;
  onToggleStreetTrapBookmark: (itemId: string) => void;
  onCompleteRapidFire: (payload: {
    score: number;
    maxStreak: number;
    masteredItemIds: string[];
  }) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => void;
  onReviewWeakSpot: (id: string, gotItRight: boolean) => void;
  onOpenConverse: () => void;
  initialMode?: PracticeMode;
  initialNavTick?: number;
  initialMissionId?: RoleplayMissionId | null;
  initialStreetSubTab?: StreetTrapsSubTab;
}

export type PracticeMode =
  | 'cards'
  | 'verbs'
  | 'phrasebook'
  | 'streetTraps'
  | 'simulador'
  | 'listen'
  | 'match'
  | 'builder'
  | 'ditado'
  | 'fala'
  | 'situacoes';

interface RoleplayTurnLog {
  npcName: string;
  npcPt: string;
  npcPhonetic: string;
  npcDarijaAr: string;
  npcDarijaLat: string;
  chosen?: RoleplayOption;
}

export function PracticeTab({
  allCards,
  dueCardsCount,
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onUpdateSessionSize,
  onRateCard,
  onAddCustomCard,
  onToggleFavoriteCard,
  onToggleStudyQueueCard,
  onCompleteListenQuiz,
  onCompleteMatchPairs,
  onCompleteSentenceBuilder,
  onCompleteDictation,
  onCompleteSpeaking,
  onCompleteRoleplay,
  onCompleteSimMission,
  onCompleteVerbDrill,
  onToggleStreetTrapBookmark,
  onCompleteRapidFire,
  onLogWeakSpot,
  onReviewWeakSpot,
  onOpenConverse,
  initialMode,
  initialNavTick,
  initialMissionId,
  initialStreetSubTab,
}: PracticeTabProps) {
  const t = getUiStrings(uiLang);
  const ext = getExtraStrings(uiLang);
  const simStrings = getRoleplaySimStrings(uiLang);
  const stStrings = getStreetTrapsStrings(uiLang);
  const [mode, setMode] = useState<PracticeMode>(initialMode ?? 'cards');

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode, initialNavTick, initialMissionId, initialStreetSubTab]);

  // --- 1. LISTEN & PICK STATE ---
  const [listenRound, setListenRound] = useState(0);
  const [listenPickedId, setListenPickedId] = useState<string | null>(null);
  const [listenCorrectCount, setListenCorrectCount] = useState(0);
  const [listenTotalCount, setListenTotalCount] = useState(0);
  const [listenStreak, setListenStreak] = useState(0);

  const listenQuestion = useMemo(
    () => buildListenQuizQuestion(allCards, listenRound),
    [allCards, listenRound]
  );

  // --- 2. MATCH PAIRS STATE ---
  const [matchRound, setMatchRound] = useState(0);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<{ left: string; right: string } | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchStreak, setMatchStreak] = useState(0);
  const [matchStarted, setMatchStarted] = useState(false);
  const [matchElapsedSec, setMatchElapsedSec] = useState(0);
  const [matchAwarded, setMatchAwarded] = useState(false);

  const matchData = useMemo(
    () => buildMatchPairsRound(allCards, matchRound, 5),
    [allCards, matchRound]
  );
  const matchComplete =
    matchData.leftCards.length > 0 && matchedIds.length === matchData.leftCards.length;

  useEffect(() => {
    if (mode !== 'match' || !matchStarted || matchComplete) return;
    const id = window.setInterval(() => {
      setMatchElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, matchStarted, matchComplete]);

  // --- 3. SENTENCE BUILDER STATE ---
  const [builderIdx, setBuilderIdx] = useState(0);
  const [builderChosen, setBuilderChosen] = useState<{ word: string; poolIdx: number }[]>([]);
  const [builderStatus, setBuilderStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const currentBuilderItem = DICTATION_ITEMS[builderIdx];
  const builderPool = useMemo(
    () => scrambleSentenceWords(currentBuilderItem.pt, builderIdx),
    [currentBuilderItem.pt, builderIdx]
  );

  // --- 4. DICTATION STATE ---
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInputMode, setDictInputMode] = useState<'chips' | 'type'>('chips');
  const [dictTyped, setDictTyped] = useState('');
  const [dictSelectedWords, setDictSelectedWords] = useState<string[]>([]);
  const [dictChecked, setDictChecked] = useState(false);
  const [dictShowHint, setDictShowHint] = useState(false);

  const currentDict = DICTATION_ITEMS[dictIdx];
  const dictWordBank = useMemo(() => {
    const words = [...tokenizePtWords(currentDict.pt), ...currentDict.distractorWords];
    return words
      .map((w, i) => ({ w, key: ((i + 3) * 19 + dictIdx * 7) % 59 }))
      .sort((a, b) => a.key - b.key)
      .map((x) => x.w);
  }, [currentDict, dictIdx]);

  const dictUserAnswer = dictInputMode === 'type' ? dictTyped : dictSelectedWords.join(' ');
  const dictEval = useMemo(
    () => (dictChecked ? evaluateDictation(currentDict.pt, dictUserAnswer) : null),
    [dictChecked, currentDict.pt, dictUserAnswer]
  );

  // --- 5. SPEAKING COACH STATE ---
  const [spkIdx, setSpkIdx] = useState(0);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [spkResult, setSpkResult] = useState<ReturnType<typeof evaluatePronunciation> | null>(null);
  const [micError, setMicError] = useState('');
  const stopRecRef = useRef<(() => void) | null>(null);
  const currentSpk = SPEAKING_ITEMS[spkIdx];
  const micSupported = isSpeechRecognitionSupported();

  // --- 6. ROLEPLAYS STATE ---
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(
    ROLEPLAY_SCENARIOS[0].startNodeId
  );
  const [roleplayLog, setRoleplayLog] = useState<RoleplayTurnLog[]>([]);
  const [roleplayFinished, setRoleplayFinished] = useState(false);
  const [roleplayShowTranslations, setRoleplayShowTranslations] = useState(true);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecRef.current?.();
    };
  }, []);

  // --- HANDLERS ---
  const handlePickListenChoice = (choiceId: string) => {
    if (listenPickedId !== null) return;
    setListenPickedId(choiceId);
    setListenTotalCount((c) => c + 1);
    if (choiceId === listenQuestion.target.id) {
      setListenCorrectCount((c) => c + 1);
      setListenStreak((s) => s + 1);
      onCompleteListenQuiz();
    } else {
      setListenStreak(0);
    }
  };

  const handleNextListen = () => {
    stopSpeaking();
    setListenPickedId(null);
    setListenRound((r) => r + 1);
  };

  const evaluateMatchAttempt = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMatchStreak((s) => s + 1);
      if (nextMatched.length === matchData.leftCards.length && !matchAwarded) {
        setMatchAwarded(true);
        onCompleteMatchPairs();
      }
    } else {
      setMatchMistakes((m) => m + 1);
      setMatchStreak(0);
      setWrongFlash({ left: leftId, right: rightId });
      window.setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 550);
    }
  };

  const handleTapMatchLeft = (card: FlashcardItem) => {
    if (matchedIds.includes(card.id) || wrongFlash) return;
    if (!matchStarted) setMatchStarted(true);
    speakPtBr(card.pt, speechSpeed);
    setSelectedLeftId(card.id);
    if (selectedRightId) {
      evaluateMatchAttempt(card.id, selectedRightId);
    }
  };

  const handleTapMatchRight = (card: FlashcardItem) => {
    if (matchedIds.includes(card.id) || wrongFlash) return;
    if (!matchStarted) setMatchStarted(true);
    setSelectedRightId(card.id);
    if (selectedLeftId) {
      evaluateMatchAttempt(selectedLeftId, card.id);
    }
  };

  const handleStartNewMatchRound = () => {
    stopSpeaking();
    setMatchRound((r) => r + 1);
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setWrongFlash(null);
    setMatchMistakes(0);
    setMatchStarted(false);
    setMatchElapsedSec(0);
    setMatchAwarded(false);
  };

  const handleCheckBuilder = () => {
    if (builderChosen.length === 0) return;
    const assembled = builderChosen.map((x) => x.word).join(' ');
    const isOk = normalizePtText(assembled) === normalizePtText(currentBuilderItem.pt);
    setBuilderStatus(isOk ? 'correct' : 'wrong');
    if (isOk) {
      onCompleteSentenceBuilder();
    }
  };

  const handleNextBuilder = () => {
    stopSpeaking();
    setBuilderIdx((i) => (i + 1) % DICTATION_ITEMS.length);
    setBuilderChosen([]);
    setBuilderStatus('idle');
  };

  const handleCheckDictation = () => {
    if (!dictUserAnswer.trim()) return;
    setDictChecked(true);
    const result = evaluateDictation(currentDict.pt, dictUserAnswer);
    if (result.accuracyPercent >= 80) {
      onCompleteDictation();
    } else {
      onLogWeakSpot({
        source: 'dictation',
        promptPt: currentDict.darijaLat,
        expectedPt: currentDict.pt,
        explanation: currentDict.phonetic,
        darijaAr: currentDict.darijaAr,
        darijaLat: currentDict.darijaLat,
      });
    }
  };

  const handleNextDictation = () => {
    stopSpeaking();
    setDictIdx((i) => (i + 1) % DICTATION_ITEMS.length);
    setDictTyped('');
    setDictSelectedWords([]);
    setDictChecked(false);
    setDictShowHint(false);
  };

  const handleStartSpeakingMic = () => {
    setMicError('');
    setSpkResult(null);
    if (!micSupported) {
      setMicError(t.practice.speakingUnsupported);
      return;
    }

    if (isListeningMic && stopRecRef.current) {
      stopRecRef.current();
      stopRecRef.current = null;
      setIsListeningMic(false);
      return;
    }

    setTranscript('');
    setIsListeningMic(true);
    stopRecRef.current = startPtBrRecognition({
      onTranscript: (spoken, isFinal) => {
        setTranscript(spoken);
        if (isFinal && spoken) {
          const evaluation = evaluatePronunciation(currentSpk.pt, spoken);
          setSpkResult(evaluation);
          if (evaluation.similarityPercent >= 65) {
            onCompleteSpeaking();
          }
        }
      },
      onError: () => {
        setMicError(t.practice.speakingUnsupported);
        setIsListeningMic(false);
      },
      onEnd: () => {
        stopRecRef.current = null;
        setIsListeningMic(false);
      },
    });
  };

  const handleEvaluateManualTranscript = () => {
    if (!transcript.trim()) return;
    const evaluation = evaluatePronunciation(currentSpk.pt, transcript);
    setSpkResult(evaluation);
    if (evaluation.similarityPercent >= 65) {
      onCompleteSpeaking();
    }
  };

  const handleSelectScenario = (scenario: RoleplayScenario) => {
    stopSpeaking();
    setActiveScenario(scenario);
    setCurrentNodeId(scenario.startNodeId);
    setRoleplayLog([]);
    setRoleplayFinished(false);
  };

  const handlePickRoleplayOption = (opt: RoleplayOption) => {
    if (!currentNodeId) return;
    const node = activeScenario.nodes[currentNodeId];
    setRoleplayLog((prev) => [
      ...prev,
      {
        npcName: node.npcName,
        npcPt: node.npcPt,
        npcPhonetic: node.npcPhonetic,
        npcDarijaAr: node.npcDarijaAr,
        npcDarijaLat: node.npcDarijaLat,
        chosen: opt,
      },
    ]);

    if (opt.nextNodeId && activeScenario.nodes[opt.nextNodeId]) {
      setCurrentNodeId(opt.nextNodeId);
    } else {
      setCurrentNodeId(null);
      setRoleplayFinished(true);
      onCompleteRoleplay(activeScenario.id);
    }
  };

  const activeNode = currentNodeId ? activeScenario.nodes[currentNodeId] : null;
  const builderMeaning = DICTATION_MEANINGS[currentBuilderItem.id];
  const dictMeaning = DICTATION_MEANINGS[currentDict.id];
  const spkMeaning = SPEAKING_MEANINGS[currentSpk.id];

  const primaryHubTabs: {
    id: PracticeMode;
    label: string;
    icon: typeof Headphones;
    badge?: number;
  }[] = [
    {
      id: 'cards',
      label: t.nav.cards,
      icon: Layers,
      badge: Math.min(profile.flashcardSessionSize, dueCardsCount),
    },
    { id: 'verbs', label: ext.verbs.tabLabel, icon: BookMarked },
    { id: 'phrasebook', label: t.nav.phrasebook, icon: Bookmark },
    { id: 'streetTraps', label: stStrings.practiceTabLabel, icon: Zap },
    { id: 'simulador', label: simStrings.tabLabel, icon: Compass },
  ];

  const drillTabs: { id: PracticeMode; label: string; icon: typeof Headphones }[] = [
    { id: 'listen', label: t.practice.modes.listen, icon: Headphones },
    { id: 'match', label: t.practice.modes.match, icon: Grid2x2 },
    { id: 'builder', label: t.practice.modes.builder, icon: Blocks },
    { id: 'ditado', label: t.practice.modes.ditado, icon: Keyboard },
    { id: 'fala', label: t.practice.modes.fala, icon: Mic },
    { id: 'situacoes', label: t.practice.modes.situacoes, icon: MessagesSquare },
  ];

  const isStandaloneEmbeddedView = mode === 'cards' || mode === 'phrasebook';

  return (
    <div className="space-y-5 min-w-0">
      {/* Primary 5-Sub-Tab Practice Hub Bar (Flashcards, Verb Drills, Phrasebook, Street & Traps, Roleplay) */}
      <div className="space-y-2">
        <div
          data-testid="practice-primary-hub"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 bg-slate-100 p-1.5 rounded-2xl"
        >
          {primaryHubTabs.map((item, idx) => {
            const Icon = item.icon;
            const active = mode === item.id;
            const spanClass = idx === primaryHubTabs.length - 1 ? 'col-span-2 sm:col-span-1' : '';
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`practice-mode-${item.id}`}
                aria-pressed={active}
                onClick={() => {
                  stopSpeaking();
                  setMode(item.id);
                }}
                className={`${spanClass} inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-w-0 ${
                  active
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 tabular-nums shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Secondary Compact Quick Drills Strip (all 6 classic drills remain 1-tap accessible) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {drillTabs.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`practice-mode-${item.id}`}
                aria-pressed={active}
                onClick={() => {
                  stopSpeaking();
                  setMode(item.id);
                }}
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Practice Header + Quick Launchers (hidden when viewing self-headed Flashcards or Phrasebook views) */}
      {!isStandaloneEmbeddedView && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-emerald-700">{t.practice.kicker}</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                {t.practice.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 tabular-nums">
                {t.practice.statsLine(
                  profile.practiceStats.listenQuizCompleted,
                  profile.practiceStats.matchPairsCompleted,
                  profile.practiceStats.sentenceBuilderCompleted,
                  profile.practiceStats.dictationsCompleted,
                  profile.practiceStats.speakingCompleted,
                  profile.practiceStats.roleplaysCompleted.length,
                  ROLEPLAY_SCENARIOS.length
                )}
              </p>
            </div>

            <DisplayOptionsPopover
              options={profile.displayOptions}
              uiLang={uiLang}
              onChange={onUpdateDisplayOptions}
              voiceGender={profile.voiceGender}
              onChangeVoiceGender={onUpdateVoiceGender}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 min-w-0">
              <WeakSpotsPanel
                weakSpots={profile.weakSpots}
                uiLang={uiLang}
                speechSpeed={speechSpeed}
                displayOptions={profile.displayOptions}
                onReviewItem={onReviewWeakSpot}
                compact
              />
            </div>
            <div className="lg:col-span-5 bg-white border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>{ext.converse.openInPracticeCta}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {ext.converse.openInPracticeDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenConverse}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <span>{ext.converse.liveChatTab}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* ================= HUB 1: SMART FLASHCARDS (SRS) ================= */}
      {mode === 'cards' && (
        <FlashcardsTab
          allCards={allCards}
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onUpdateDisplayOptions={onUpdateDisplayOptions}
          onUpdateVoiceGender={onUpdateVoiceGender}
          onUpdateSessionSize={onUpdateSessionSize}
          onRateCard={onRateCard}
          onAddCustomCard={onAddCustomCard}
        />
      )}

      {/* ================= HUB 3: SURVIVAL PHRASEBOOK ================= */}
      {mode === 'phrasebook' && (
        <PhrasebookTab
          allCards={allCards}
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onUpdateDisplayOptions={onUpdateDisplayOptions}
          onUpdateVoiceGender={onUpdateVoiceGender}
          onToggleFavorite={onToggleFavoriteCard}
          onToggleStudyQueue={onToggleStudyQueueCard}
          onOpenFlashcards={() => {
            stopSpeaking();
            setMode('cards');
          }}
        />
      )}

      {/* ================= 1. LISTEN & PICK (AUDIO QUIZ) ================= */}
      {mode === 'listen' && (
        <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {t.practice.listenTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {t.practice.listenSubtitle}
              </p>
            </div>
            <p className="text-xs font-bold text-emerald-700 tabular-nums">
              {t.practice.listenScore(listenCorrectCount, listenTotalCount, listenStreak)}
            </p>
          </div>

          {/* Audio Player Box (Hides Portuguese text until answered) */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 text-center space-y-4">
            <p className="text-sm font-medium text-slate-600">{t.practice.listenPrompt}</p>
            <div className="flex justify-center">
              <AudioButton
                text={listenQuestion.target.pt}
                rate={speechSpeed}
                uiLang={uiLang}
                onRateChange={onSpeechSpeedChange}
                label={t.practice.listenPlayCta}
                large
              />
            </div>
          </div>

          {/* 4 Meaning Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {listenQuestion.choices.map((choice) => {
              const isPicked = listenPickedId === choice.id;
              const isCorrectChoice = choice.id === listenQuestion.target.id;
              const revealed = listenPickedId !== null;
              const primaryLabel = getCardMeaning(choice, uiLang);

              let cls =
                'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40';
              if (revealed) {
                if (isCorrectChoice) {
                  cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                } else if (isPicked) {
                  cls = 'border-rose-500 bg-rose-50 text-rose-950';
                } else {
                  cls = 'border-slate-200 bg-slate-50/60 text-slate-500';
                }
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={revealed}
                  onClick={() => handlePickListenChoice(choice.id)}
                  className={`text-left min-h-[68px] p-4 rounded-xl border transition-colors space-y-1.5 ${cls}`}
                >
                  <p className="text-sm font-semibold leading-snug">{primaryLabel}</p>
                  {profile.displayOptions.showDarijaAr && (
                    <p
                      dir="rtl"
                      className="font-arabic text-sm text-slate-700 text-right leading-relaxed"
                    >
                      {choice.darijaAr}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Revealed Feedback & Phrase */}
          {listenPickedId !== null && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div
                className={`flex items-center gap-2 text-sm font-bold ${
                  listenPickedId === listenQuestion.target.id
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {listenPickedId === listenQuestion.target.id ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{t.practice.listenCorrect}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 shrink-0" />
                    <span>{t.practice.listenWrong}</span>
                  </>
                )}
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      {t.categories[listenQuestion.target.category]}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                      {listenQuestion.target.pt}
                    </p>
                  </div>
                  <AudioButton
                    text={listenQuestion.target.pt}
                    rate={speechSpeed}
                    uiLang={uiLang}
                    showSpeedToggle={false}
                    compact
                  />
                </div>
                <MeaningStack
                  darijaAr={listenQuestion.target.darijaAr}
                  darijaLat={listenQuestion.target.darijaLat}
                  meaningEnFr={getCardEnFrLayer(listenQuestion.target, uiLang)}
                  phonetic={listenQuestion.target.phonetic}
                  frenchBridge={listenQuestion.target.frenchBridge}
                  isFalseFriend={listenQuestion.target.isFalseFriend}
                  displayOptions={profile.displayOptions}
                  uiLang={uiLang}
                  compact
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextListen}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                >
                  <span>{t.practice.nextQuestion}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================= 2. MATCH PAIRS (SPEED RECALL) ================= */}
      {mode === 'match' && (
        <section className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {t.practice.matchTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {t.practice.matchSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
              <span className="inline-flex items-center gap-1 text-slate-700">
                <Timer className="w-4 h-4 text-slate-500" />
                {t.practice.matchTime}: {matchElapsedSec}s
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Flame className="w-4 h-4 text-amber-600" />
                {t.practice.matchStreak}: {matchStreak}
              </span>
              <span className="text-rose-700">
                {t.practice.matchMistakes}: {matchMistakes}
              </span>
            </div>
          </div>

          {matchComplete ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
              <Sparkles className="w-9 h-9 text-emerald-600 mx-auto" />
              <h3 className="text-xl font-bold text-emerald-950">
                {t.practice.matchRoundComplete}
              </h3>
              <p className="text-sm text-emerald-900 tabular-nums">
                {t.practice.matchRoundSummary(matchElapsedSec, matchMistakes)}
              </p>
              <button
                type="button"
                onClick={handleStartNewMatchRound}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.practice.newRound}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">{t.practice.matchTip}</p>
          )}

          {/* 2-Column Match Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Left Column: Brazilian Portuguese (tap plays audio) */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">{t.practice.matchColPt}</p>
              {matchData.leftCards.map((card) => {
                const isMatched = matchedIds.includes(card.id);
                const isSelected = selectedLeftId === card.id;
                const isWrong = wrongFlash?.left === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleTapMatchLeft(card)}
                    className={`w-full text-left min-h-[58px] px-4 py-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      isMatched
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 opacity-75'
                        : isWrong
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <span className="text-sm font-bold leading-snug">{card.pt}</span>
                    {isMatched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Volume2
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-emerald-300' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Column: Clean Stacked Meanings */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">{t.practice.matchColMeaning}</p>
              {matchData.rightCards.map((card) => {
                const isMatched = matchedIds.includes(card.id);
                const isSelected = selectedRightId === card.id;
                const isWrong = wrongFlash?.right === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleTapMatchRight(card)}
                    className={`w-full text-left min-h-[58px] px-4 py-3 rounded-xl border space-y-1 transition-colors ${
                      isMatched
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 opacity-75'
                        : isWrong
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <p className="text-sm font-semibold leading-snug">
                      {getCardMeaning(card, uiLang)}
                    </p>
                    {profile.displayOptions.showDarijaAr && (
                      <p
                        dir="rtl"
                        className="font-arabic text-sm text-slate-600 text-right leading-snug"
                      >
                        {card.darijaAr}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================= 3. SENTENCE BUILDER (WORD BLOCKS) ================= */}
      {mode === 'builder' && (
        <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                {builderIdx + 1} / {DICTATION_ITEMS.length} · {currentBuilderItem.level}
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                {t.practice.builderTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {t.practice.builderSubtitle}
              </p>
            </div>
          </div>

          {/* Meaning Prompt Card */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 space-y-2.5">
            <p className="text-xs font-semibold text-slate-500">{t.practice.builderPrompt}</p>
            <MeaningStack
              darijaAr={currentBuilderItem.darijaAr}
              darijaLat={currentBuilderItem.darijaLat}
              meaningEnFr={
                uiLang === 'fr' ? builderMeaning?.fr : builderMeaning?.en ?? currentBuilderItem.darijaLat
              }
              displayOptions={{
                ...profile.displayOptions,
                showPhonetics: false,
                showFrenchBridge: false,
              }}
              uiLang={uiLang}
            />
          </div>

          {/* Answer Drop Zone */}
          <div className="min-h-[68px] p-3.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] flex flex-wrap items-center gap-2">
            {builderChosen.length === 0 ? (
              <span className="text-xs text-slate-400">{t.practice.builderDropPlaceholder}</span>
            ) : (
              builderChosen.map((item, idx) => (
                <button
                  key={`${item.poolIdx}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (builderStatus === 'correct') return;
                    setBuilderChosen((prev) => prev.filter((_, i) => i !== idx));
                    setBuilderStatus('idle');
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  {item.word}
                </button>
              ))
            )}
          </div>

          {/* Scrambled Word Blocks */}
          <div className="flex flex-wrap gap-2">
            {builderPool.map((word, poolIdx) => {
              const isUsed = builderChosen.some((c) => c.poolIdx === poolIdx);
              return (
                <button
                  key={`${word}-${poolIdx}`}
                  type="button"
                  disabled={isUsed || builderStatus === 'correct'}
                  onClick={() => {
                    setBuilderChosen((prev) => [...prev, { word, poolIdx }]);
                    setBuilderStatus('idle');
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                    isUsed
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setBuilderChosen([]);
                setBuilderStatus('idle');
              }}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.practice.dictationClear}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={builderChosen.length === 0}
                onClick={handleCheckBuilder}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
              >
                {t.practice.builderCheck}
              </button>
              <button
                type="button"
                onClick={handleNextBuilder}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.practice.builderNext}
              </button>
            </div>
          </div>

          {/* Instant Feedback */}
          {builderStatus !== 'idle' && (
            <div
              className={`rounded-xl p-4 border space-y-2.5 ${
                builderStatus === 'correct'
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {builderStatus === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span className="text-emerald-900">{t.practice.builderPerfect}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                    <span className="text-rose-900">{t.practice.builderTryAgain}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-3">
                <div>
                  <p className="text-xs text-slate-500">{t.practice.builderCorrectOrder}</p>
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    {currentBuilderItem.pt}
                  </p>
                </div>
                <AudioButton
                  text={currentBuilderItem.pt}
                  rate={speechSpeed}
                  uiLang={uiLang}
                  showSpeedToggle={false}
                  compact
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================= 4. DICTATION ================= */}
      {mode === 'ditado' && (
        <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                {t.practice.dictationOf(dictIdx + 1, DICTATION_ITEMS.length)} · {currentDict.level} ·{' '}
                {currentDict.topic}
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                {t.practice.dictationTitle}
              </h2>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setDictInputMode('chips');
                  setDictChecked(false);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  dictInputMode === 'chips'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {t.practice.dictationWordBank}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDictInputMode('type');
                  setDictChecked(false);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  dictInputMode === 'type'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {t.practice.dictationTyping}
              </button>
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-slate-500">{t.practice.dictationAudioPrompt}</p>
            <AudioButton
              text={currentDict.pt}
              rate={speechSpeed}
              uiLang={uiLang}
              onRateChange={onSpeechSpeedChange}
              label={t.practice.dictationPlayCta}
              large
            />
            <button
              type="button"
              onClick={() => setDictShowHint((v) => !v)}
              className="text-xs font-semibold text-emerald-700 hover:underline pt-1"
            >
              {dictShowHint ? t.practice.dictationHideHint : t.practice.dictationShowHint}
            </button>
            {dictShowHint && (
              <div className="w-full pt-2 border-t border-slate-200">
                <MeaningStack
                  darijaAr={currentDict.darijaAr}
                  darijaLat={currentDict.darijaLat}
                  meaningEnFr={
                    uiLang === 'fr' ? dictMeaning?.fr : dictMeaning?.en ?? currentDict.darijaLat
                  }
                  displayOptions={{
                    ...profile.displayOptions,
                    showPhonetics: false,
                    showFrenchBridge: false,
                  }}
                  uiLang={uiLang}
                  align="center"
                  compact
                />
              </div>
            )}
          </div>

          {dictInputMode === 'chips' ? (
            <div className="space-y-3">
              <div className="min-h-[60px] p-3 rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] flex flex-wrap gap-2 items-center">
                {dictSelectedWords.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    {t.practice.dictationChipsPlaceholder}
                  </span>
                ) : (
                  dictSelectedWords.map((w, i) => (
                    <button
                      key={`${w}-${i}`}
                      type="button"
                      onClick={() => {
                        setDictSelectedWords((prev) => prev.filter((_, idx) => idx !== i));
                        setDictChecked(false);
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm font-semibold"
                    >
                      {w}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {dictWordBank.map((w, i) => (
                  <button
                    key={`${w}-${i}`}
                    type="button"
                    onClick={() => {
                      setDictSelectedWords((prev) => [...prev, w]);
                      setDictChecked(false);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <textarea
              rows={3}
              value={dictTyped}
              onChange={(e) => {
                setDictTyped(e.target.value);
                setDictChecked(false);
              }}
              placeholder={t.practice.dictationTypePlaceholder}
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setDictTyped('');
                setDictSelectedWords([]);
                setDictChecked(false);
              }}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.practice.dictationClear}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCheckDictation}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
              >
                {t.practice.dictationVerify}
              </button>
              <button
                type="button"
                onClick={handleNextDictation}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.practice.dictationNext}
              </button>
            </div>
          </div>

          {dictEval && (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {dictEval.isExact ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600" />
                  )}
                  <span className="text-sm font-bold text-slate-900">
                    {dictEval.isExact
                      ? t.practice.dictationExact
                      : t.practice.dictationAccuracy(dictEval.accuracyPercent)}
                  </span>
                </div>
                <span className="text-xs text-slate-500">{t.practice.dictationWordByWord}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {dictEval.tokens.map((tok, i) => (
                  <span
                    key={i}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      tok.status === 'match'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : tok.status === 'wrong'
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {tok.word}
                    {tok.status === 'wrong' && tok.typed ? ` (${tok.typed})` : ''}
                  </span>
                ))}
              </div>

              <p className="text-sm font-bold text-slate-900">
                {t.practice.dictationFullSentence}{' '}
                <span className="text-emerald-700">{currentDict.pt}</span>
              </p>
            </div>
          )}
        </section>
      )}

      {/* ================= 5. SPEAKING COACH ================= */}
      {mode === 'fala' && (
        <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {t.practice.speakingOf(spkIdx + 1, SPEAKING_ITEMS.length)} · {t.practice.speakingFocus}{' '}
              {currentSpk.focus}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {t.practice.speakingTitle}
            </h2>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                “{currentSpk.pt}”
              </p>
              <AudioButton
                text={currentSpk.pt}
                rate={speechSpeed}
                uiLang={uiLang}
                onRateChange={onSpeechSpeedChange}
                label={t.practice.speakingPlayModel}
              />
            </div>

            <MeaningStack
              darijaAr={currentSpk.darijaAr}
              darijaLat={currentSpk.darijaLat}
              meaningEnFr={uiLang === 'fr' ? spkMeaning?.fr : spkMeaning?.en}
              phonetic={currentSpk.phonetic}
              displayOptions={{ ...profile.displayOptions, showFrenchBridge: false }}
              uiLang={uiLang}
            />

            {/* Pronunciation Tip (clean vertical stacking) */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 space-y-1.5">
              <p className="font-bold text-amber-900">{t.practice.speakingTipLabel}</p>
              {(uiLang === 'en' || uiLang === 'pt') && spkMeaning?.tipEn && (
                <p className="text-amber-950 leading-snug">{spkMeaning.tipEn}</p>
              )}
              {uiLang === 'fr' && spkMeaning?.tipFr && (
                <p className="text-amber-950 leading-snug">{spkMeaning.tipFr}</p>
              )}
              {profile.displayOptions.showDarijaAr && (
                <p
                  dir="rtl"
                  className="font-arabic text-sm text-amber-950 text-right leading-relaxed"
                >
                  {currentSpk.tipDarijaAr}
                </p>
              )}
              {profile.displayOptions.showDarijaLat && (
                <p className="text-amber-900">{currentSpk.tipDarijaLat}</p>
              )}
            </div>
          </div>

          {!micSupported && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{t.practice.speakingUnsupported}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStartSpeakingMic}
              className={`inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                isListeningMic
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {isListeningMic ? t.practice.speakingStopMic : t.practice.speakingStartMic}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setSpkIdx((i) => (i + 1) % SPEAKING_ITEMS.length);
                setTranscript('');
                setSpkResult(null);
                setMicError('');
              }}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.practice.speakingNext}
            </button>
          </div>

          {micError && micSupported && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{micError}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              {t.practice.speakingTranscriptLabel}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={
                  isListeningMic
                    ? t.practice.speakingListeningPlaceholder
                    : t.practice.speakingInputPlaceholder
                }
                className="flex-1 min-h-[42px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleEvaluateManualTranscript}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap"
              >
                {t.practice.speakingEvaluate}
              </button>
            </div>
          </div>

          {spkResult && (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {t.practice.speakingSimilarity(spkResult.similarityPercent)}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    spkResult.similarityPercent >= 75
                      ? 'text-emerald-700'
                      : spkResult.similarityPercent >= 50
                      ? 'text-amber-700'
                      : 'text-rose-700'
                  }`}
                >
                  {spkResult.similarityPercent >= 75
                    ? t.practice.speakingGreat
                    : spkResult.similarityPercent >= 50
                    ? t.practice.speakingGood
                    : t.practice.speakingRetry}
                </span>
              </div>
              {spkResult.missedWords.length > 0 && (
                <p className="text-xs text-slate-600">
                  {t.practice.speakingReinforce}{' '}
                  <strong className="text-rose-700">{spkResult.missedWords.join(', ')}</strong>
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* ================= 6. REAL-LIFE ROLEPLAYS (5 SCENARIOS) ================= */}
      {mode === 'situacoes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Scenario Selector Sidebar */}
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500 px-1">
              {t.practice.roleplaySelectTitle}
            </h2>
            {ROLEPLAY_SCENARIOS.map((sc) => {
              const active = sc.id === activeScenario.id;
              const done = profile.practiceStats.roleplaysCompleted.includes(sc.id);
              const meta = ROLEPLAY_TRANSLATIONS[sc.id];
              const subtitle =
                uiLang === 'en'
                  ? meta?.titleEn ?? sc.titleDarijaLat
                  : uiLang === 'fr'
                  ? meta?.titleFr ?? sc.titleDarijaLat
                  : uiLang === 'darija'
                  ? sc.titleDarijaLat
                  : sc.setting;

              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors space-y-1.5 ${
                    active
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700">{sc.difficulty}</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t.practice.roleplayCompleted}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-snug">{sc.titlePt}</p>
                  <p className="text-xs text-slate-600 leading-snug">{subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Interactive Dialogue Pane */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-semibold text-emerald-700">
                  {t.practice.roleplayInteractiveLabel} · {activeScenario.difficulty}
                </p>
                <h3 className="text-lg font-bold text-slate-900">{activeScenario.titlePt}</h3>
                <p className="text-xs text-slate-500">
                  {uiLang === 'en'
                    ? ROLEPLAY_TRANSLATIONS[activeScenario.id]?.settingEn ?? activeScenario.setting
                    : uiLang === 'fr'
                    ? ROLEPLAY_TRANSLATIONS[activeScenario.id]?.settingFr ?? activeScenario.setting
                    : activeScenario.setting}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRoleplayShowTranslations((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  {roleplayShowTranslations ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {roleplayShowTranslations
                      ? t.path.hideTranslations
                      : t.path.showTranslations}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectScenario(activeScenario)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.practice.roleplayRestart}</span>
                </button>
              </div>
            </div>

            {/* Past Conversation Bubbles (Cleanly stacked RTL/LTR) */}
            <div className="space-y-4">
              {roleplayLog.map((turn, idx) => (
                <div key={idx} className="space-y-3">
                  {/* NPC Turn */}
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 space-y-2 max-w-xl">
                    <p className="text-xs font-bold text-emerald-700">{turn.npcName}</p>
                    <p className="text-sm font-semibold text-slate-900">{turn.npcPt}</p>
                    {roleplayShowTranslations && (
                      <div className="space-y-1 pt-1 border-t border-slate-200/70">
                        {profile.displayOptions.showDarijaAr && (
                          <p
                            dir="rtl"
                            className="font-arabic text-sm text-slate-800 text-right leading-relaxed"
                          >
                            {turn.npcDarijaAr}
                          </p>
                        )}
                        {profile.displayOptions.showDarijaLat && (
                          <p className="text-xs text-slate-600">{turn.npcDarijaLat}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* User Choice & Feedback */}
                  {turn.chosen && (
                    <div className="ml-auto max-w-xl space-y-2">
                      <div className="bg-emerald-700 text-white rounded-2xl p-4 space-y-1">
                        <p className="text-[11px] opacity-80">{t.practice.roleplayYourAnswer}</p>
                        <p className="text-sm font-semibold">{turn.chosen.pt}</p>
                      </div>
                      <div
                        className={`rounded-xl p-3.5 border text-xs space-y-1.5 ${
                          turn.chosen.naturalness === 'natural'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : turn.chosen.naturalness === 'acceptable'
                            ? 'bg-amber-50 border-amber-200 text-amber-950'
                            : 'bg-rose-50 border-rose-200 text-rose-950'
                        }`}
                      >
                        <p className="font-bold">
                          {turn.chosen.naturalness === 'natural'
                            ? t.practice.roleplayNatural
                            : turn.chosen.naturalness === 'acceptable'
                            ? t.practice.roleplayAcceptable
                            : t.practice.roleplayTrap}
                        </p>
                        {profile.displayOptions.showDarijaAr && (
                          <p
                            dir="rtl"
                            className="font-arabic text-sm text-right leading-relaxed"
                          >
                            {turn.chosen.feedbackDarijaAr}
                          </p>
                        )}
                        {profile.displayOptions.showDarijaLat && (
                          <p className="leading-snug">{turn.chosen.feedbackDarijaLat}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Active NPC Prompt */}
              {activeNode && (
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-bold text-emerald-800">
                        {activeNode.npcName} ({activeNode.npcRole})
                      </p>
                      <p className="text-base font-bold text-slate-900 leading-snug">
                        {activeNode.npcPt}
                      </p>
                    </div>
                    <AudioButton
                      text={activeNode.npcPt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      onRateChange={onSpeechSpeedChange}
                      compact
                    />
                  </div>

                  {roleplayShowTranslations && (
                    <div className="space-y-1.5 pt-2 border-t border-emerald-200/60">
                      {profile.displayOptions.showPhonetics && (
                        <p className="text-xs text-slate-500">
                          {t.dashboard.pronunciationLabel} {activeNode.npcPhonetic}
                        </p>
                      )}
                      {profile.displayOptions.showDarijaAr && (
                        <p
                          dir="rtl"
                          className="font-arabic text-base text-slate-900 text-right leading-relaxed"
                        >
                          {activeNode.npcDarijaAr}
                        </p>
                      )}
                      {profile.displayOptions.showDarijaLat && (
                        <p className="text-xs text-slate-600">{activeNode.npcDarijaLat}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Finished Banner */}
              {roleplayFinished && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h4 className="text-lg font-bold text-emerald-950">
                    {t.practice.roleplayFinishedTitle}
                  </h4>
                  <p className="text-sm text-emerald-900">
                    {t.practice.roleplayFinishedBody(activeScenario.titlePt)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectScenario(activeScenario)}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                  >
                    {t.practice.roleplayPracticeAgain}
                  </button>
                </div>
              )}
            </div>

            {/* Branching Response Options (Cleanly stacked RTL/LTR) */}
            {activeNode && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-500">
                  {t.practice.roleplayChoosePrompt}
                </p>
                {activeNode.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickRoleplayOption(opt)}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {opt.pt}
                      </p>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          speakPtBr(opt.pt, speechSpeed);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            e.preventDefault();
                            speakPtBr(opt.pt, speechSpeed);
                          }
                        }}
                        aria-label={`${t.listen}: ${opt.pt}`}
                        className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </span>
                    </div>

                    {roleplayShowTranslations && (
                      <div className="space-y-1">
                        {profile.displayOptions.showPhonetics && (
                          <p className="text-xs text-slate-500">{opt.phonetic}</p>
                        )}
                        {profile.displayOptions.showDarijaAr && (
                          <p
                            dir="rtl"
                            className="font-arabic text-sm text-slate-800 text-right leading-relaxed"
                          >
                            {opt.darijaAr}
                          </p>
                        )}
                        {profile.displayOptions.showDarijaLat && (
                          <p className="text-xs text-slate-600">{opt.darijaLat}</p>
                        )}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 0: REAL-LIFE BRAZIL ROLEPLAY SIMULATOR */}
      {mode === 'simulador' && (
        <RoleplaySimulator
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          initialMissionId={initialMissionId}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onCompleteMission={onCompleteSimMission}
          onLogWeakSpot={onLogWeakSpot}
        />
      )}

      {/* MODE 0B: STREET & TRAPS (FALSE FRIENDS, REAL STREET PT & 60S QUIZ) */}
      {mode === 'streetTraps' && (
        <StreetTrapsModule
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onToggleBookmark={onToggleStreetTrapBookmark}
          onCompleteRapidFire={onCompleteRapidFire}
          onLogWeakSpot={onLogWeakSpot}
          initialSubTab={initialStreetSubTab}
        />
      )}

      {/* MODE 7: TOP 25 BRAZILIAN VERBS HUB + 2-MINUTE DRILL */}
      {mode === 'verbs' && (
        <VerbsHub
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          displayOptions={profile.displayOptions}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onCompleteVerbDrill={onCompleteVerbDrill}
          onLogWeakSpot={onLogWeakSpot}
        />
      )}
    </div>
  );
}
