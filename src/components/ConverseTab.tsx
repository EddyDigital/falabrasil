import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Award,
  Mic,
  MicOff,
  Send,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  BookmarkPlus,
  Check,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type {
  DisplayOptions,
  FlashcardItem,
  LevelEvaluationRecord,
  TutorCoachingNote,
  UiLanguage,
  UserProfile,
  VoiceGender,
} from '../types';
import {
  CONVERSE_SCENARIOS,
  GUIDED_LEVEL_QUESTIONS,
  evaluateOfflineLevel,
  generateOfflineTutorReply,
  type ConverseScenario,
} from '../data/converseData';
import { getExtraStrings } from '../utils/i18nExtra';
import { AudioButton } from './AudioButton';
import { DisplayOptionsPopover } from './DisplayOptionsPopover';
import {
  isSpeechRecognitionSupported,
  startPtBrRecognition,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  pt: string;
  phonetic?: string;
  translation?: string;
  darijaAr?: string;
  darijaLat?: string;
  coaching?: TutorCoachingNote;
  coachingExpanded?: boolean;
  savedToCards?: boolean;
}

interface ConverseTabProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onSaveCard: (card: Omit<FlashcardItem, 'id' | 'isCustom'>) => void;
  onSaveLevelEval: (record: LevelEvaluationRecord) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => void;
  onOpenModule: (moduleId: string) => void;
}

function buildInitialMessages(scenario: ConverseScenario, uiLang: UiLanguage): ChatMessage[] {
  return [
    {
      id: `init-${scenario.id}`,
      role: 'assistant',
      pt: scenario.openingPt,
      phonetic: scenario.openingPhonetic,
      translation: scenario.openingTranslation[uiLang],
      darijaAr: scenario.openingDarijaAr,
      darijaLat: scenario.openingDarijaLat,
    },
  ];
}

export function ConverseTab({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onSaveCard,
  onSaveLevelEval,
  onLogWeakSpot,
  onOpenModule,
}: ConverseTabProps) {
  const [subMode, setSubMode] = useState<'chat' | 'level'>('chat');
  const [scenarioId, setScenarioId] = useState<string>(CONVERSE_SCENARIOS[0].id);
  const scenario =
    CONVERSE_SCENARIOS.find((s) => s.id === scenarioId) ?? CONVERSE_SCENARIOS[0];

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages(scenario, uiLang)
  );
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [engineMode, setEngineMode] = useState<'ai' | 'offline'>('ai');

  // Voice recording state (shared between chat and guided test)
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const stopRecRef = useRef<(() => void) | null>(null);

  // Level Evaluator state
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [activeReport, setActiveReport] = useState<LevelEvaluationRecord | null>(
    profile.levelHistory[0] ?? null
  );
  const [correctionsAddedToast, setCorrectionsAddedToast] = useState<string | null>(null);

  // 5-Question Guided Level Test state
  const [guidedActive, setGuidedActive] = useState(false);
  const [guidedIdx, setGuidedIdx] = useState(0);
  const [guidedAnswers, setGuidedAnswers] = useState<Record<string, string>>({});

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const ext = getExtraStrings(uiLang);
  const displayOptions = profile.displayOptions;
  const micSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    setActiveReport(profile.levelHistory[0] ?? null);
  }, [profile.id]);

  useEffect(() => {
    return () => {
      stopRecRef.current?.();
      stopSpeaking();
    };
  }, []);

  const userTurns = messages.filter((m) => m.role === 'user');

  const handleSelectScenario = (nextId: string) => {
    const nextScenario =
      CONVERSE_SCENARIOS.find((s) => s.id === nextId) ?? CONVERSE_SCENARIOS[0];
    setScenarioId(nextScenario.id);
    setMessages(buildInitialMessages(nextScenario, uiLang));
    setInputText('');
    setMicError(null);
  };

  const handleResetChat = () => {
    setMessages(buildInitialMessages(scenario, uiLang));
    setInputText('');
    setMicError(null);
  };

  const handleToggleMic = (onTranscript: (text: string) => void) => {
    if (isListeningMic) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setIsListeningMic(false);
      return;
    }
    setMicError(null);
    setIsListeningMic(true);
    stopRecRef.current = startPtBrRecognition({
      onTranscript: (transcript, isFinal) => {
        if (isFinal && transcript) {
          onTranscript(transcript);
        }
      },
      onError: (err) => {
        setMicError(err);
        setIsListeningMic(false);
      },
      onEnd: () => {
        setIsListeningMic(false);
        stopRecRef.current = null;
      },
    });
  };

  const handleSendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isSending) return;

    if (isListeningMic) {
      stopRecRef.current?.();
      setIsListeningMic(false);
    }

    const userMsgId = `u-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      pt: text,
      coachingExpanded: false,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setIsSending(true);

    let replyData: {
      replyPt: string;
      replyPhonetic: string;
      replyTranslation: string;
      replyDarijaAr: string;
      replyDarijaLat: string;
      coaching: TutorCoachingNote;
      source: 'ai' | 'offline';
    };

    try {
      const res = await fetch('/api/converse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-10).map((m) => ({ role: m.role, text: m.pt })),
          scenarioId: scenario.id,
          scenarioTitle: scenario.title.en,
          personaName: scenario.personaName,
          uiLang,
          learnerName: profile.name,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (!json.offlineFallback && json.replyPt) {
          replyData = {
            replyPt: json.replyPt,
            replyPhonetic: json.replyPhonetic || '',
            replyTranslation: json.replyTranslation || '',
            replyDarijaAr: json.replyDarijaAr || '',
            replyDarijaLat: json.replyDarijaLat || '',
            coaching: json.coaching,
            source: 'ai',
          };
          setEngineMode('ai');
        } else {
          replyData = generateOfflineTutorReply(scenario.id, text, userTurns.length, uiLang);
          setEngineMode('offline');
        }
      } else {
        replyData = generateOfflineTutorReply(scenario.id, text, userTurns.length, uiLang);
        setEngineMode('offline');
      }
    } catch {
      replyData = generateOfflineTutorReply(scenario.id, text, userTurns.length, uiLang);
      setEngineMode('offline');
    }

    if (replyData.coaching && !replyData.coaching.isNatural) {
      onLogWeakSpot({
        source: 'tutor',
        promptPt: text,
        expectedPt: replyData.coaching.naturalPt,
        explanation: replyData.coaching.explanation,
        darijaAr: replyData.coaching.darijaAr,
        darijaLat: replyData.coaching.darijaLat,
      });
    }

    const assistantMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      pt: replyData.replyPt,
      phonetic: replyData.replyPhonetic,
      translation: replyData.replyTranslation,
      darijaAr: replyData.replyDarijaAr,
      darijaLat: replyData.replyDarijaLat,
    };

    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === userMsgId
          ? {
              ...m,
              coaching: replyData.coaching,
              coachingExpanded: !replyData.coaching.isNatural,
            }
          : m
      ),
      assistantMsg,
    ]);
    setIsSending(false);
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSaveCoachingToCard = (msgId: string, coaching: TutorCoachingNote) => {
    onSaveCard({
      category: 'Verbs & Connectors',
      pt: coaching.naturalPt,
      phonetic: coaching.phonetic || coaching.naturalPt,
      darijaAr: coaching.darijaAr || coaching.naturalPt,
      darijaLat: coaching.darijaLat || coaching.explanation,
      meaningEn: coaching.explanation,
      examplePt: coaching.naturalPt,
      exampleDarijaAr: coaching.darijaAr || '',
      exampleDarijaLat: coaching.darijaLat || coaching.explanation,
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, savedToCards: true } : m))
    );
  };

  const runLevelEvaluation = async (
    samples: Array<{ prompt: string; response: string }>,
    mode: 'conversation' | 'guided-test'
  ) => {
    setIsEvaluating(true);
    setSubMode('level');
    setGuidedActive(false);

    let report: LevelEvaluationRecord;

    try {
      const res = await fetch('/api/evaluate-level', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ samples, mode, uiLang }),
      });

      if (res.ok) {
        const json = await res.json();
        if (!json.offlineFallback && json.level) {
          report = json as LevelEvaluationRecord;
          setEngineMode('ai');
        } else {
          report = evaluateOfflineLevel(samples, mode, uiLang);
          setEngineMode('offline');
        }
      } else {
        report = evaluateOfflineLevel(samples, mode, uiLang);
        setEngineMode('offline');
      }
    } catch {
      report = evaluateOfflineLevel(samples, mode, uiLang);
      setEngineMode('offline');
    }

    // Log report corrections into Weak Spots automatically
    for (const c of report.corrections) {
      onLogWeakSpot({
        source: 'tutor',
        promptPt: c.original,
        expectedPt: c.naturalPt,
        explanation: c.explanation,
        darijaAr: c.darijaAr,
        darijaLat: c.darijaLat,
      });
    }

    onSaveLevelEval(report);
    setActiveReport(report);
    setCorrectionsAddedToast(null);
    setIsEvaluating(false);
  };

  const handleEvaluateConversation = () => {
    const samples: Array<{ prompt: string; response: string }> = [];
    for (let i = 0; i < messages.length; i++) {
      if (messages[i].role === 'user') {
        const prevPrompt = messages[i - 1]?.role === 'assistant' ? messages[i - 1].pt : scenario.openingPt;
        samples.push({ prompt: prevPrompt, response: messages[i].pt });
      }
    }
    if (samples.length < 1) return;
    void runLevelEvaluation(samples, 'conversation');
  };

  const handleStartGuidedTest = () => {
    setSubMode('level');
    setGuidedAnswers({});
    setGuidedIdx(0);
    setGuidedActive(true);
    setMicError(null);
  };

  const handleFinishGuidedTest = () => {
    const samples = GUIDED_LEVEL_QUESTIONS.map((q) => ({
      prompt: q.promptPt,
      response: (guidedAnswers[q.id] || '').trim() || '(sem resposta)',
    }));
    void runLevelEvaluation(samples, 'guided-test');
  };

  const handleAddReportCorrectionsToCards = (report: LevelEvaluationRecord) => {
    if (report.corrections.length === 0) return;
    for (const c of report.corrections) {
      onSaveCard({
        category: 'Verbs & Connectors',
        pt: c.naturalPt,
        phonetic: c.phonetic || c.naturalPt,
        darijaAr: c.darijaAr || c.naturalPt,
        darijaLat: c.darijaLat || c.explanation,
        meaningEn: c.explanation,
        examplePt: c.naturalPt,
        exampleDarijaAr: c.darijaAr || '',
        exampleDarijaLat: c.darijaLat || c.explanation,
      });
    }
    setCorrectionsAddedToast(ext.converse.correctionsAdded(report.corrections.length));
  };

  const currentGuidedQ = GUIDED_LEVEL_QUESTIONS[guidedIdx];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {ext.converse.title}
            </h1>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                engineMode === 'ai'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              {engineMode === 'ai' ? ext.converse.aiModeBadge : ext.converse.offlineCoachBadge}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{ext.converse.subtitle}</p>
        </div>

        <DisplayOptionsPopover
          options={displayOptions}
          uiLang={uiLang}
          onChange={onUpdateDisplayOptions}
          voiceGender={profile.voiceGender}
          onChangeVoiceGender={onUpdateVoiceGender}
        />
      </div>

      {/* Mode Switcher: Live Tutor vs Level Test & Report */}
      <div
        role="tablist"
        aria-label={ext.converse.title}
        className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl max-w-md"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'chat'}
          onClick={() => setSubMode('chat')}
          className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
            subMode === 'chat'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>{ext.converse.liveChatTab}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'level'}
          onClick={() => setSubMode('level')}
          className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
            subMode === 'level'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4 shrink-0" />
          <span>{ext.converse.levelCheckTab}</span>
        </button>
      </div>

      {/* ==================== MODE 1: LIVE BRAZILIAN TUTOR ==================== */}
      {subMode === 'chat' && (
        <div className="space-y-5">
          {/* 6 Real-Life Scenario Selector */}
          <section className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-600">{ext.converse.chooseScenario}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CONVERSE_SCENARIOS.map((sc) => {
                const active = sc.id === scenario.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(sc.id)}
                    className={`text-left rounded-xl border p-3.5 transition-colors ${
                      active
                        ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        {sc.title[uiLang]}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                        {sc.levelTag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {sc.subtitle[uiLang]}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Main Conversation Workspace */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
            {/* Chat Top Bar */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC]">
              <div>
                <p className="text-sm font-bold text-slate-900">{scenario.personaName}</p>
                <p className="text-xs text-slate-500">{scenario.personaRole[uiLang]}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTranslations((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {showTranslations
                      ? ext.converse.hideTranslation
                      : ext.converse.showTranslation}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{ext.converse.resetChat}</span>
                </button>
              </div>
            </div>

            {/* Message Feed */}
            <div className="p-4 sm:p-5 space-y-4 max-h-[520px] overflow-y-auto bg-white">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1.5`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3 border space-y-2 ${
                        isUser
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-[#F8FAFC] border-slate-200 text-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm sm:text-base font-medium leading-relaxed">
                          {msg.pt}
                        </p>
                        {!isUser && (
                          <AudioButton
                            text={msg.pt}
                            rate={speechSpeed}
                            onRateChange={onSpeechSpeedChange}
                            uiLang={uiLang}
                            showSpeedToggle={false}
                            compact
                          />
                        )}
                      </div>

                      {!isUser && showTranslations && (
                        <div className="pt-2 border-t border-slate-200/80 space-y-1.5 text-xs">
                          {displayOptions.showPhonetics && msg.phonetic && (
                            <p className="text-slate-500 italic">{msg.phonetic}</p>
                          )}
                          {displayOptions.showMeaningEnFr && msg.translation && (
                            <p className="text-slate-700 font-medium">{msg.translation}</p>
                          )}
                          {displayOptions.showDarijaAr && msg.darijaAr && (
                            <p
                              dir="rtl"
                              className="font-arabic text-sm text-slate-800 text-right leading-relaxed"
                            >
                              {msg.darijaAr}
                            </p>
                          )}
                          {displayOptions.showDarijaLat && msg.darijaLat && (
                            <p className="text-slate-600">{msg.darijaLat}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Gentle Inline Coaching beneath learner's message */}
                    {isUser && msg.coaching && (
                      <div className="max-w-[92%] sm:max-w-[82%] w-full">
                        <div
                          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                            msg.coaching.isNatural
                              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                              : 'bg-amber-50/80 border-amber-200 text-amber-950'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setMessages((prev) =>
                                prev.map((item) =>
                                  item.id === msg.id
                                    ? { ...item, coachingExpanded: !item.coachingExpanded }
                                    : item
                                )
                              )
                            }
                            className="w-full flex items-center justify-between gap-2 text-left font-semibold"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              {msg.coaching.isNatural ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              )}
                              <span>
                                {msg.coaching.isNatural
                                  ? ext.converse.naturalBadge
                                  : `${ext.converse.moreNaturalLabel} ${msg.coaching.naturalPt}`}
                              </span>
                            </span>
                            {msg.coachingExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 shrink-0 opacity-70" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
                            )}
                          </button>

                          {msg.coachingExpanded && (
                            <div className="mt-2 pt-2 border-t border-black/10 space-y-2">
                              <p className="leading-relaxed">{msg.coaching.explanation}</p>
                              {!msg.coaching.isNatural && (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <AudioButton
                                    text={msg.coaching.naturalPt}
                                    rate={speechSpeed}
                                    uiLang={uiLang}
                                    showSpeedToggle={false}
                                    compact
                                  />
                                  <button
                                    type="button"
                                    disabled={msg.savedToCards}
                                    onClick={() =>
                                      handleSaveCoachingToCard(msg.id, msg.coaching!)
                                    }
                                    className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                                      msg.savedToCards
                                        ? 'bg-emerald-600 border-emerald-600 text-white'
                                        : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                                    }`}
                                  >
                                    {msg.savedToCards ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>{ext.converse.savedToCards}</span>
                                      </>
                                    ) : (
                                      <>
                                        <BookmarkPlus className="w-3.5 h-3.5" />
                                        <span>{ext.converse.saveToCards}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>{scenario.personaName}...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggested Starters (first turn only) */}
            {userTurns.length === 0 && (
              <div className="px-4 sm:px-5 py-2.5 bg-[#F8FAFC] border-t border-slate-100 flex flex-wrap gap-2">
                {scenario.suggestedStarters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => handleSendMessage(starter)}
                    className="text-left text-xs px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-800 transition-colors"
                  >
                    “{starter}”
                  </button>
                ))}
              </div>
            )}

            {/* Composer: Voice + Text */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendMessage();
              }}
              className="p-3.5 sm:p-4 border-t border-slate-200 bg-white space-y-2"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={ext.converse.typeOrSpeakPlaceholder}
                  aria-label={ext.converse.typeOrSpeakPlaceholder}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <div className="flex items-center gap-2 shrink-0">
                  {micSupported && (
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleMic((transcript) =>
                          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript))
                        )
                      }
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                        isListeningMic
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isListeningMic ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          <span>{ext.converse.stopMic}</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span>{ext.converse.speakBtn}</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={!inputText.trim() || isSending}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{ext.converse.send}</span>
                  </button>
                </div>
              </div>

              {micSupported && (
                <p className="text-[11px] text-slate-500">{ext.converse.editBeforeSendHint}</p>
              )}
              {micError && (
                <p className="text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{micError}</span>
                </p>
              )}
            </form>
          </section>

          {/* Evaluate Level CTA Bar */}
          <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">{ext.converse.evaluateCta}</p>
              <p className="text-xs text-slate-600 tabular-nums">
                {ext.converse.turnsProgress(Math.min(userTurns.length, 4), 4)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={userTurns.length < 4 || isEvaluating}
                onClick={handleEvaluateConversation}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Award className="w-4 h-4" />
                <span>{ext.converse.evaluateCta}</span>
              </button>
              <button
                type="button"
                onClick={handleStartGuidedTest}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50"
              >
                <span>{ext.converse.startGuidedTest}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================== MODE 2: LEVEL TEST & REPORT ==================== */}
      {subMode === 'level' && (
        <div className="space-y-6">
          {isEvaluating && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto" />
              <p className="text-base font-bold text-slate-900">{ext.converse.evaluatingNow}</p>
            </div>
          )}

          {/* 5-Question Guided Level Test Flow */}
          {!isEvaluating && guidedActive && currentGuidedQ && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    {ext.converse.questionOf(guidedIdx + 1, GUIDED_LEVEL_QUESTIONS.length)} ·{' '}
                    {currentGuidedQ.targetLevel}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                    {ext.converse.guidedTitle}
                  </h2>
                </div>
                <AudioButton
                  text={currentGuidedQ.promptPt}
                  rate={speechSpeed}
                  onRateChange={onSpeechSpeedChange}
                  uiLang={uiLang}
                />
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2">
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                  {currentGuidedQ.promptPt}
                </p>
                {displayOptions.showPhonetics && (
                  <p className="text-xs text-slate-500 italic">{currentGuidedQ.phonetic}</p>
                )}
                {displayOptions.showMeaningEnFr && (
                  <p className="text-xs sm:text-sm text-slate-700">
                    {currentGuidedQ.translation[uiLang]}
                  </p>
                )}
                {displayOptions.showDarijaAr && (
                  <p dir="rtl" className="font-arabic text-sm text-slate-800 text-right">
                    {currentGuidedQ.darijaAr}
                  </p>
                )}
                {displayOptions.showDarijaLat && (
                  <p className="text-xs text-slate-500">{currentGuidedQ.darijaLat}</p>
                )}
                <p className="text-xs text-emerald-800 pt-1 font-medium">
                  {currentGuidedQ.hint[uiLang]}
                </p>
              </div>

              <div className="space-y-2.5">
                <textarea
                  rows={4}
                  value={guidedAnswers[currentGuidedQ.id] ?? ''}
                  onChange={(e) =>
                    setGuidedAnswers((prev) => ({
                      ...prev,
                      [currentGuidedQ.id]: e.target.value,
                    }))
                  }
                  placeholder={ext.converse.guidedPlaceholder}
                  aria-label={ext.converse.guidedPlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    {micSupported && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleMic((transcript) =>
                            setGuidedAnswers((prev) => ({
                              ...prev,
                              [currentGuidedQ.id]: prev[currentGuidedQ.id]
                                ? `${prev[currentGuidedQ.id]} ${transcript}`
                                : transcript,
                            }))
                          )
                        }
                        className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${
                          isListeningMic
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        <span>{isListeningMic ? ext.converse.stopMic : ext.converse.speakBtn}</span>
                      </button>
                    )}
                  </div>

                  {guidedIdx < GUIDED_LEVEL_QUESTIONS.length - 1 ? (
                    <button
                      type="button"
                      disabled={!(guidedAnswers[currentGuidedQ.id] ?? '').trim()}
                      onClick={() => setGuidedIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-45"
                    >
                      <span>{ext.converse.nextQuestion}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!(guidedAnswers[currentGuidedQ.id] ?? '').trim()}
                      onClick={handleFinishGuidedTest}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-45"
                    >
                      <Award className="w-4 h-4" />
                      <span>{ext.converse.finishAndEvaluate}</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Launcher card if not currently taking test */}
          {!isEvaluating && !guidedActive && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">{ext.converse.guidedTitle}</h2>
                <p className="text-sm text-slate-600 max-w-2xl">{ext.converse.guidedSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={handleStartGuidedTest}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <Award className="w-4 h-4" />
                <span>
                  {activeReport ? ext.converse.retakeTest : ext.converse.startGuidedTest}
                </span>
              </button>
            </section>
          )}

          {/* Structured Report Card */}
          {!isEvaluating && !guidedActive && activeReport && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    {ext.converse.reportTitle}
                  </p>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {activeReport.level}
                    </span>
                    <span className="text-sm font-semibold text-slate-600">
                      {activeReport.levelLabel}
                    </span>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-right">
                  <p className="text-xs font-semibold text-emerald-800">
                    {ext.converse.mecReadiness}
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                    {activeReport.mecReadinessPercent}%
                  </p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    {ext.converse.syncedToDashboard}
                  </p>
                </div>
              </div>

              {/* 4 Skill Breakdown Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: ext.converse.skillGrammar, value: activeReport.skills.grammar },
                  { label: ext.converse.skillVocab, value: activeReport.skills.vocabulary },
                  { label: ext.converse.skillNaturalness, value: activeReport.skills.naturalness },
                  { label: ext.converse.skillClarity, value: activeReport.skills.clarity },
                ].map((skill) => (
                  <div key={skill.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">{skill.label}</span>
                      <span className="text-slate-900 tabular-nums">{skill.value}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${skill.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Strengths & Top 3 Weaknesses linking directly to Curriculum Modules */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900">
                    {ext.converse.strengthsTitle}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                    {activeReport.strengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900">
                    {ext.converse.weaknessesTitle}
                  </h3>
                  <div className="space-y-2.5">
                    {activeReport.weaknesses.map((w, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs sm:text-sm text-slate-800 font-medium">
                            {w.issue}
                          </p>
                          <p className="text-[11px] text-slate-500">{w.moduleTitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenModule(w.moduleId)}
                          className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 whitespace-nowrap shrink-0"
                        >
                          <span>{ext.converse.openModule}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Personalized Corrections + 1-Tap Add to Flashcards */}
              {activeReport.corrections.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {ext.converse.correctionsTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleAddReportCorrectionsToCards(activeReport)}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>{ext.converse.addAllCorrections}</span>
                    </button>
                  </div>

                  {correctionsAddedToast && (
                    <p className="text-xs font-semibold text-emerald-700">
                      {correctionsAddedToast}
                    </p>
                  )}

                  <div className="space-y-2">
                    {activeReport.corrections.map((c, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-xs text-slate-500 line-through">{c.original}</p>
                            <p className="text-sm font-bold text-slate-900">{c.naturalPt}</p>
                          </div>
                          <AudioButton
                            text={c.naturalPt}
                            rate={speechSpeed}
                            uiLang={uiLang}
                            showSpeedToggle={false}
                            compact
                          />
                        </div>
                        <p className="text-xs text-slate-700">{c.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Persistent Level History Log */}
          {!isEvaluating && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700" />
                <h3 className="text-base font-bold text-slate-900">
                  {ext.converse.historyTitle}
                </h3>
              </div>

              {profile.levelHistory.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500">{ext.converse.noHistoryYet}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {profile.levelHistory.map((item) => {
                    const selected = activeReport?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveReport(item);
                          setGuidedActive(false);
                        }}
                        className={`w-full text-left py-3 px-3 -mx-3 rounded-xl flex flex-wrap items-center justify-between gap-3 transition-colors ${
                          selected ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                            {item.level}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {item.mode === 'guided-test'
                                ? ext.converse.modeGuided
                                : ext.converse.modeConversation}
                            </p>
                            <p className="text-xs text-slate-500">
                              {new Date(item.completedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-700 tabular-nums">
                          MEC {item.mecReadinessPercent}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
