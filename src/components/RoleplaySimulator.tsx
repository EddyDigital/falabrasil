import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Stethoscope,
  Coffee,
  Home,
  Car,
  CheckCircle2,
  Circle,
  Mic,
  MicOff,
  Send,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Languages,
  Sparkles,
  Award,
  ArrowRight,
  Lightbulb,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react';
import type { UiLanguage, UserProfile } from '../types';
import {
  ROLEPLAY_MISSIONS,
  getRoleplayMissionById,
  type RoleplayMission,
  type RoleplayMissionId,
  type SimDifficulty,
} from '../data/roleplayMissions';
import {
  simulateRoleplayTurnOffline,
  type RoleplayCoachingFeedback,
} from '../utils/roleplaySimEngine';
import { getRoleplaySimStrings } from '../utils/roleplaySimI18n';
import {
  isSpeechRecognitionSupported,
  speakPtBr,
  startPtBrRecognition,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';
import { AudioButton } from './AudioButton';

interface RoleplaySimulatorProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  initialMissionId?: RoleplayMissionId | null;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onCompleteMission: (missionId: RoleplayMissionId, xpReward: number) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => void;
}

interface SimMessage {
  id: string;
  role: 'npc' | 'user';
  pt: string;
  phonetic?: string;
  translation?: string;
  darijaAr?: string;
  darijaLat?: string;
  coaching?: RoleplayCoachingFeedback;
  loggedWeakSpot?: boolean;
}

const MISSION_ICONS: Record<RoleplayMissionId, typeof Building2> = {
  'sim-pf': Building2,
  'sim-farmacia': Stethoscope,
  'sim-padaria': Coffee,
  'sim-apartamento': Home,
  'sim-uber': Car,
};

function createOpeningMessage(
  mission: RoleplayMission,
  difficulty: SimDifficulty,
  uiLang: UiLanguage
): SimMessage {
  return {
    id: `open-${mission.id}-${difficulty}`,
    role: 'npc',
    pt: mission.openingPt[difficulty],
    phonetic: mission.openingPhonetic,
    translation: mission.openingTranslation[uiLang],
    darijaAr: mission.openingDarijaAr,
    darijaLat: mission.openingDarijaLat,
  };
}

export function RoleplaySimulator({
  profile,
  uiLang,
  speechSpeed,
  initialMissionId,
  onSpeechSpeedChange,
  onCompleteMission,
  onLogWeakSpot,
}: RoleplaySimulatorProps) {
  const s = getRoleplaySimStrings(uiLang);
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  const [selectedMissionId, setSelectedMissionId] = useState<RoleplayMissionId>(
    initialMissionId ?? ROLEPLAY_MISSIONS[0].id
  );
  const [difficulty, setDifficulty] = useState<SimDifficulty>(
    speechSpeed === 0.75 ? 'beginner' : 'natural'
  );
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [completedGoalIds, setCompletedGoalIds] = useState<string[]>([]);
  const [messages, setMessages] = useState<SimMessage[]>(() => {
    const initialMission = getRoleplayMissionById(initialMissionId ?? ROLEPLAY_MISSIONS[0].id);
    return [createOpeningMessage(initialMission, speechSpeed === 0.75 ? 'beginner' : 'natural', uiLang)];
  });

  const [visibleTranslations, setVisibleTranslations] = useState<Record<string, boolean>>({});
  const [expandedFeedback, setExpandedFeedback] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [missionAwarded, setMissionAwarded] = useState(false);

  const stopRecRef = useRef<(() => void) | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const activeMission = useMemo(
    () => getRoleplayMissionById(selectedMissionId),
    [selectedMissionId]
  );

  // Sync if parent explicitly chooses a mission from Dashboard
  useEffect(() => {
    if (initialMissionId && initialMissionId !== selectedMissionId) {
      resetMissionState(getRoleplayMissionById(initialMissionId), difficulty);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMissionId]);

  // Keep opening message translation aligned when UI language changes on turn 0
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'npc') {
        return [createOpeningMessage(activeMission, difficulty, uiLang)];
      }
      return prev;
    });
  }, [uiLang, activeMission, difficulty]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (messages.length <= 1 && !missionAwarded) return;
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, missionAwarded]);

  const completedMissionIds = profile.practiceStats.roleplaySimCompleted || [];
  const allGoalsDone = completedGoalIds.length >= activeMission.goals.length;

  const nextIncompleteGoal = useMemo(
    () => activeMission.goals.find((g) => !completedGoalIds.includes(g.id)) ?? null,
    [activeMission, completedGoalIds]
  );

  const resetMissionState = (mission: RoleplayMission, nextDifficulty: SimDifficulty) => {
    stopSpeaking();
    stopRecRef.current?.();
    stopRecRef.current = null;
    setIsListening(false);
    setMicError(null);
    setSelectedMissionId(mission.id);
    setCompletedGoalIds([]);
    setVisibleTranslations({});
    setExpandedFeedback({});
    setDraft('');
    setMissionAwarded(false);
    setMessages([createOpeningMessage(mission, nextDifficulty, uiLang)]);
  };

  const handleChangeDifficulty = (nextDiff: SimDifficulty) => {
    setDifficulty(nextDiff);
    const targetRate: SpeechRate = nextDiff === 'beginner' ? 0.75 : 1.0;
    onSpeechSpeedChange(targetRate);
    if (messages.length === 1 && messages[0].role === 'npc') {
      setMessages([createOpeningMessage(activeMission, nextDiff, uiLang)]);
    }
  };

  const handleToggleMic = () => {
    if (!micSupported) {
      setMicError(s.micUnsupportedHint);
      return;
    }
    if (isListening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setMicError(null);
    setIsListening(true);
    stopRecRef.current = startPtBrRecognition({
      onTranscript: (transcript, isFinal) => {
        setDraft(transcript);
        if (isFinal) {
          setIsListening(false);
          stopRecRef.current = null;
        }
      },
      onError: () => {
        setMicError(s.micUnsupportedHint);
        setIsListening(false);
        stopRecRef.current = null;
      },
      onEnd: () => {
        setIsListening(false);
        stopRecRef.current = null;
      },
    });
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? draft).trim();
    if (!text || isSending) return;

    if (isListening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setIsListening(false);
    }

    setDraft('');
    setMicError(null);
    setIsSending(true);

    const userMsgId = `u-${Date.now()}`;
    const optimisticUserMsg: SimMessage = {
      id: userMsgId,
      role: 'user',
      pt: text,
    };
    const nextHistory = [...messages, optimisticUserMsg];
    setMessages(nextHistory);

    // Compute instant deterministic evaluation (also merges goals reliably with live AI)
    const offlineTurn = simulateRoleplayTurnOffline(
      activeMission,
      text,
      difficulty,
      uiLang,
      completedGoalIds
    );

    let finalReplyPt = offlineTurn.replyPt;
    let finalReplyPhonetic = offlineTurn.replyPhonetic;
    let finalReplyTranslation = offlineTurn.replyTranslation;
    let finalReplyDarijaAr = offlineTurn.replyDarijaAr;
    let finalReplyDarijaLat = offlineTurn.replyDarijaLat;
    let finalCoaching = offlineTurn.coaching;
    let finalGoalIds = offlineTurn.allCompletedGoalIds;

    try {
      const resp = await fetch('/api/roleplay-sim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          missionId: activeMission.id,
          missionTitle: activeMission.titlePt,
          npcName: activeMission.npcName,
          npcRole: activeMission.npcRole.en,
          difficulty,
          uiLang,
          learnerName: profile.name,
          message: text,
          goals: activeMission.goals.map((g) => ({ id: g.id, label: g.label.en })),
          completedGoalIds,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.pt })),
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          offlineFallback?: boolean;
          replyPt?: string;
          replyPhonetic?: string;
          replyTranslation?: string;
          replyDarijaAr?: string;
          replyDarijaLat?: string;
          achievedGoalIds?: string[];
          coaching?: RoleplayCoachingFeedback;
        };

        if (!data.offlineFallback && data.replyPt) {
          finalReplyPt = data.replyPt;
          finalReplyPhonetic = data.replyPhonetic || offlineTurn.replyPhonetic;
          finalReplyTranslation = data.replyTranslation || offlineTurn.replyTranslation;
          finalReplyDarijaAr = data.replyDarijaAr || offlineTurn.replyDarijaAr;
          finalReplyDarijaLat = data.replyDarijaLat || offlineTurn.replyDarijaLat;
          if (data.coaching?.naturalPt && data.coaching?.quickTip) {
            finalCoaching = data.coaching;
          }
          if (Array.isArray(data.achievedGoalIds)) {
            const merged = new Set([...offlineTurn.allCompletedGoalIds, ...data.achievedGoalIds]);
            finalGoalIds = activeMission.goals.map((g) => g.id).filter((id) => merged.has(id));
          }
        }
      }
    } catch {
      // Offline engine already prepared clean fallback
    }

    // Automatically log genuine mistakes into "My Weak Spots"
    let loggedWeakSpot = false;
    if (finalCoaching.hasMistake && finalCoaching.naturalPt) {
      onLogWeakSpot({
        source: 'tutor',
        promptPt: text,
        expectedPt: finalCoaching.naturalPt,
        explanation: finalCoaching.quickTip,
        darijaAr: finalCoaching.darijaAr,
        darijaLat: finalCoaching.darijaLat,
        moduleId: activeMission.moduleId,
      });
      loggedWeakSpot = true;
    }

    const npcMsg: SimMessage = {
      id: `npc-${Date.now()}`,
      role: 'npc',
      pt: finalReplyPt,
      phonetic: finalReplyPhonetic,
      translation: finalReplyTranslation,
      darijaAr: finalReplyDarijaAr,
      darijaLat: finalReplyDarijaLat,
    };

    setMessages((prev) =>
      prev
        .map((m) =>
          m.id === userMsgId
            ? { ...m, coaching: finalCoaching, loggedWeakSpot }
            : m
        )
        .concat(npcMsg)
    );

    // Auto-expand coaching card when there is a real fix to notice; keep compact toggle otherwise
    setExpandedFeedback((prev) => ({
      ...prev,
      [userMsgId]: finalCoaching.hasMistake,
    }));

    setCompletedGoalIds(finalGoalIds);

    if (finalGoalIds.length >= activeMission.goals.length && !missionAwarded) {
      setMissionAwarded(true);
      onCompleteMission(activeMission.id, activeMission.xpReward);
    }

    if (autoSpeak) {
      const rate: SpeechRate = difficulty === 'beginner' ? 0.75 : speechSpeed;
      speakPtBr(finalReplyPt, rate);
    }

    setIsSending(false);
  };

  const handleNextMission = () => {
    const idx = ROLEPLAY_MISSIONS.findIndex((m) => m.id === activeMission.id);
    const next = ROLEPLAY_MISSIONS[(idx + 1) % ROLEPLAY_MISSIONS.length];
    resetMissionState(next, difficulty);
  };

  const toggleTranslation = (msgId: string) => {
    setVisibleTranslations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const toggleFeedback = (msgId: string) => {
    setExpandedFeedback((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const ActiveIcon = MISSION_ICONS[activeMission.id];

  return (
    <div className="space-y-5" data-testid="roleplay-simulator">
      {/* Top Section Header + Mission Progress Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{s.sectionKicker}</p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            {s.sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{s.sectionSubtitle}</p>
        </div>
        <span
          data-testid="sim-missions-count"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 whitespace-nowrap tabular-nums"
        >
          <Award className="w-3.5 h-3.5 shrink-0" />
          <span>
            {s.missionsCompletedBadge(completedMissionIds.length, ROLEPLAY_MISSIONS.length)}
          </span>
        </span>
      </div>

      {/* 5 Mission Selector Cards */}
      <div
        role="tablist"
        aria-label={s.sectionTitle}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
      >
        {ROLEPLAY_MISSIONS.map((mission) => {
          const Icon = MISSION_ICONS[mission.id];
          const isSelected = mission.id === activeMission.id;
          const isDone = completedMissionIds.includes(mission.id);
          return (
            <button
              key={mission.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`mission-card-${mission.id}`}
              onClick={() => resetMissionState(mission, difficulty)}
              className={`text-left rounded-2xl border p-3.5 transition-all flex flex-col justify-between gap-2 min-h-[86px] ${
                isSelected
                  ? 'bg-emerald-50/80 border-emerald-500 ring-1 ring-emerald-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                {isDone && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"
                    title={s.completedTag}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 leading-snug">
                  {mission.titlePt}
                </p>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
                  {mission.subtitle[uiLang]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Mission Simulator Card */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {/* Mission Header Bar: NPC Info + Difficulty Toggle + Auto-Speak + Restart */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ActiveIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  {activeMission.titlePt}
                </h3>
                <span className="text-xs font-medium text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                  {activeMission.npcName} · {activeMission.npcRole[uiLang]}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{activeMission.setting[uiLang]}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Beginner / Natural Speed Toggle */}
            <div
              role="group"
              aria-label={s.difficultyLabel}
              className="inline-flex items-center p-0.5 bg-white border border-slate-200 rounded-xl"
            >
              <button
                type="button"
                aria-pressed={difficulty === 'beginner'}
                data-testid="sim-difficulty-beginner"
                onClick={() => handleChangeDifficulty('beginner')}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  difficulty === 'beginner'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s.difficultyBeginner}
              </button>
              <button
                type="button"
                aria-pressed={difficulty === 'natural'}
                data-testid="sim-difficulty-natural"
                onClick={() => handleChangeDifficulty('natural')}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  difficulty === 'natural'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s.difficultyNatural}
              </button>
            </div>

            <button
              type="button"
              aria-pressed={autoSpeak}
              onClick={() => setAutoSpeak((v) => !v)}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                autoSpeak
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{s.autoSpeakLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => resetMissionState(activeMission, difficulty)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{s.resetMissionBtn}</span>
            </button>
          </div>
        </div>

        {/* 3 Clear Mini-Goals Checklist */}
        <div
          data-testid="sim-goals-panel"
          className="px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-emerald-50/40"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-900">
              {s.goalsTitle}
            </span>
            <span
              data-testid="sim-goals-progress"
              className="text-xs font-bold text-emerald-700 tabular-nums"
            >
              {s.goalsProgress(completedGoalIds.length, activeMission.goals.length)}
            </span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {activeMission.goals.map((goal, idx) => {
              const achieved = completedGoalIds.includes(goal.id);
              return (
                <li
                  key={goal.id}
                  data-testid={`sim-goal-${goal.id}`}
                  data-achieved={achieved ? 'true' : 'false'}
                  className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                    achieved
                      ? 'bg-emerald-100/80 border-emerald-300 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {achieved ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <span className={achieved ? 'line-through decoration-emerald-600/60 font-medium' : 'font-medium'}>
                    {idx + 1}. {goal.label[uiLang]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Conversation Thread */}
        <div
          ref={chatScrollRef}
          className="px-4 sm:px-6 py-5 space-y-4 max-h-[460px] overflow-y-auto bg-[#F8FAFC]"
        >
          {messages.map((msg) => {
            if (msg.role === 'npc') {
              const showTrans = Boolean(visibleTranslations[msg.id]);
              return (
                <div key={msg.id} className="flex flex-col items-start max-w-[92%] sm:max-w-[82%]">
                  <span className="text-[11px] font-semibold text-slate-500 mb-1 ml-1">
                    {activeMission.npcName}
                  </span>
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-2xs space-y-2.5 w-full">
                    <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed" lang="pt-BR">
                      {msg.pt}
                    </p>

                    {difficulty === 'beginner' && msg.phonetic && (
                      <p className="text-xs text-slate-500 italic">{msg.phonetic}</p>
                    )}

                    {/* Audio Controls (0.75x / 1.0x) + Subtle Show Translation Toggle */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <AudioButton
                        text={msg.pt}
                        rate={speechSpeed}
                        uiLang={uiLang}
                        onRateChange={onSpeechSpeedChange}
                        compact
                      />

                      <button
                        type="button"
                        data-testid={`toggle-translation-${msg.id}`}
                        onClick={() => toggleTranslation(msg.id)}
                        className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      >
                        <Languages className="w-3.5 h-3.5 shrink-0" />
                        <span>{showTrans ? s.hideTranslation : s.showTranslation}</span>
                      </button>
                    </div>

                    {/* Translated Layer (strict RTL/LTR separation) */}
                    {showTrans && (
                      <div className="mt-2 pt-2.5 border-t border-slate-100 space-y-1.5">
                        {msg.translation && (
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed" dir="ltr">
                            {msg.translation}
                          </p>
                        )}
                        {uiLang === 'darija' && msg.darijaAr && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="text-sm font-medium text-emerald-900 leading-relaxed text-right"
                          >
                            {msg.darijaAr}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // User Message + Collapsible "How a Brazilian Would Say It" Coaching Card
            const isFeedbackOpen = Boolean(expandedFeedback[msg.id]);
            return (
              <div key={msg.id} className="flex flex-col items-end ml-auto max-w-[92%] sm:max-w-[82%] space-y-2">
                <div className="bg-emerald-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm sm:text-base leading-relaxed shadow-2xs">
                  <p lang="pt-BR">{msg.pt}</p>
                </div>

                {msg.coaching && (
                  <div
                    data-testid="sim-coaching-card"
                    className={`w-full rounded-xl border text-left transition-colors ${
                      msg.coaching.hasMistake
                        ? 'bg-amber-50/80 border-amber-200'
                        : 'bg-white border-emerald-200'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isFeedbackOpen}
                      onClick={() => toggleFeedback(msg.id)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-800"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Sparkles
                          className={`w-3.5 h-3.5 shrink-0 ${
                            msg.coaching.hasMistake ? 'text-amber-600' : 'text-emerald-600'
                          }`}
                        />
                        <span className="truncate">{s.feedbackToggleLabel}</span>
                        {!msg.coaching.hasMistake && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            · {s.looksNaturalBadge}
                          </span>
                        )}
                      </span>
                      {isFeedbackOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {isFeedbackOpen && (
                      <div className="px-3.5 pb-3.5 pt-1 border-t border-black/5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              {s.naturalVersionLabel}
                            </p>
                            <p
                              className="text-sm font-bold text-slate-900 mt-0.5 leading-snug"
                              lang="pt-BR"
                            >
                              “{msg.coaching.naturalPt}”
                            </p>
                          </div>
                          <AudioButton
                            text={msg.coaching.naturalPt}
                            rate={speechSpeed}
                            uiLang={uiLang}
                            onRateChange={onSpeechSpeedChange}
                            compact
                          />
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed" dir="ltr">
                          <strong className="text-slate-900">{s.quickTipLabel}:</strong>{' '}
                          {msg.coaching.quickTip}
                        </p>

                        {uiLang === 'darija' && msg.coaching.darijaAr && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="text-xs font-medium text-amber-950 text-right leading-relaxed"
                          >
                            {msg.coaching.darijaAr}
                          </p>
                        )}

                        {msg.loggedWeakSpot && (
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>{s.loggedWeakSpotBadge}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{s.thinkingLabel}</span>
            </div>
          )}

          {/* Mission Complete Summary Card */}
          {allGoalsDone && (
            <div
              data-testid="sim-mission-complete"
              className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-base font-bold text-emerald-950">
                    {s.missionCompleteTitle}
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                    {s.missionCompleteSubtitle(activeMission.xpReward)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleNextMission}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <span>{s.nextMissionBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => resetMissionState(activeMission, difficulty)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-emerald-300 bg-white text-emerald-900 text-sm font-semibold hover:bg-emerald-100/50 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{s.replayMissionBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Voice + Text Interactive Composer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-white space-y-3">
          {/* Beginner Starter Hint Chip */}
          {difficulty === 'beginner' && nextIncompleteGoal && !allGoalsDone && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="sim-starter-hint-btn"
                onClick={() => setDraft(nextIncompleteGoal.starterHintPt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900 hover:bg-amber-100 transition-colors text-left"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {s.beginnerHintBtn}{' '}
                  <strong className="font-semibold" lang="pt-BR">
                    “{nextIncompleteGoal.starterHintPt}”
                  </strong>
                </span>
              </button>
            </div>
          )}

          {/* Prominent Touch-Friendly Voice Mic Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              data-testid="sim-mic-btn"
              onClick={handleToggleMic}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 ${
                isListening
                  ? 'bg-rose-600 text-white shadow-sm ring-4 ring-rose-100'
                  : micSupported
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 shrink-0" />
                  <span>{s.stopListening}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 shrink-0" />
                  <span>{s.holdOrTapSpeak}</span>
                </>
              )}
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              className="flex-1 flex items-center gap-2 min-w-0"
            >
              <input
                type="text"
                data-testid="sim-text-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={isListening ? s.listeningNow : s.typePlaceholder}
                disabled={isSending}
                className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                data-testid="sim-send-btn"
                disabled={!draft.trim() || isSending}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{s.sendBtn}</span>
              </button>
            </form>
          </div>

          {(!micSupported || micError) && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{micError || s.micUnsupportedHint}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
