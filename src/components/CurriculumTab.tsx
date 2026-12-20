import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  MessageCircle,
  BookmarkPlus,
  Check,
  HelpCircle,
  Play,
  Square,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Eye,
  EyeOff,
  Languages,
  Volume2,
} from 'lucide-react';
import type {
  CurriculumModule,
  DisplayOptions,
  ModuleStepId,
  ModuleVocab,
  UiLanguage,
  UserProfile,
  VoiceGender,
} from '../types';
import { CURRICULUM_PHASES } from '../data/curriculum';
import { MODULE_SUBTITLES, PHASE_TRANSLATIONS } from '../data/translations';
import { getUiStrings } from '../utils/i18n';
import { getExtraStrings } from '../utils/i18nExtra';
import { AudioButton } from './AudioButton';
import { DisplayOptionsPopover } from './DisplayOptionsPopover';
import { MeaningStack } from './MeaningStack';
import { ShadowingBar } from './ShadowingBar';
import {
  speakDialogueSequence,
  speakPtBr,
  speakSequence,
  splitAudioExamples,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';
import { checkModuleQuizPass, normalizePtText } from '../utils/scoring';

interface CurriculumTabProps {
  modules: CurriculumModule[];
  profile: UserProfile;
  selectedModuleId: string | null;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onSelectModule: (moduleId: string | null) => void;
  onMarkModuleStep: (moduleId: string, step: ModuleStepId) => void;
  onAddVocabToSrs: (vocab: ModuleVocab) => void;
  onCompleteModuleQuiz: (moduleId: string, scorePercent: number, passed: boolean) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => void;
  onSaveNote: (moduleId: string, note: string) => void;
}

export function CurriculumTab({
  modules,
  profile,
  selectedModuleId,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onSelectModule,
  onMarkModuleStep,
  onAddVocabToSrs,
  onCompleteModuleQuiz,
  onLogWeakSpot,
  onSaveNote,
}: CurriculumTabProps) {
  const t = getUiStrings(uiLang);
  const activeModule = modules.find((m) => m.id === selectedModuleId) ?? null;

  const getModuleSubtitle = (mod: CurriculumModule): string => {
    if (uiLang === 'en') return MODULE_SUBTITLES[mod.id]?.en ?? mod.titleDarijaLat;
    if (uiLang === 'fr') return MODULE_SUBTITLES[mod.id]?.fr ?? mod.titleDarijaLat;
    if (uiLang === 'darija') return mod.titleDarijaLat;
    return mod.titleDarijaLat;
  };

  if (!activeModule) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-700">{t.path.kicker}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{t.path.title}</h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t.path.subtitle}</p>
          </div>
          <div className="text-sm font-semibold text-emerald-700 tabular-nums shrink-0">
            {t.path.progressLabel(profile.completedModules.length, modules.length)}
          </div>
        </div>

        <div className="space-y-8">
          {CURRICULUM_PHASES.map((phaseInfo) => {
            const phaseModules = modules.filter((m) => m.phase === phaseInfo.phase);
            const completedInPhase = phaseModules.filter((m) =>
              profile.completedModules.includes(m.id)
            ).length;
            const phaseCopy = PHASE_TRANSLATIONS[phaseInfo.phase][uiLang];

            return (
              <section key={phaseInfo.phase} className="space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{phaseCopy.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {phaseInfo.cefr} · {phaseCopy.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {t.path.completedCount(completedInPhase, phaseModules.length)}
                  </span>
                </div>

                {/* Clean Decluttered Path Cards: Level, PT title, 1 concise translated subtitle, crisp 0/4 steps progress bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {phaseModules.map((mod) => {
                    const isDone = profile.completedModules.includes(mod.id);
                    const stepsDone = isDone
                      ? 4
                      : (profile.moduleStepsCompleted[mod.id] ?? []).length;
                    const bestScore = profile.moduleScores[mod.id];

                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => onSelectModule(mod.id)}
                        className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-emerald-700 tabular-nums">
                              {t.path.moduleLabel(String(mod.number).padStart(2, '0'))} ·{' '}
                              {mod.cefrLevel}
                            </span>
                            {isDone && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{t.path.completed}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-slate-900 leading-snug">
                            {mod.titlePt}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {getModuleSubtitle(mod)}
                          </p>
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="font-medium text-slate-600">
                              {t.path.stepsProgress(stepsDone)}
                            </span>
                            {bestScore !== undefined && (
                              <span className="font-semibold text-emerald-700">
                                Quiz {bestScore}%
                              </span>
                            )}
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                stepsDone === 4 ? 'bg-emerald-600' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${(stepsDone / 4) * 100}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <ModuleWorkspace
      module={activeModule}
      profile={profile}
      uiLang={uiLang}
      speechSpeed={speechSpeed}
      onSpeechSpeedChange={onSpeechSpeedChange}
      onUpdateDisplayOptions={onUpdateDisplayOptions}
      onUpdateVoiceGender={onUpdateVoiceGender}
      onMarkModuleStep={onMarkModuleStep}
      onBack={() => {
        stopSpeaking();
        onSelectModule(null);
      }}
      onAddVocabToSrs={onAddVocabToSrs}
      onCompleteModuleQuiz={onCompleteModuleQuiz}
      onLogWeakSpot={onLogWeakSpot}
      onSaveNote={onSaveNote}
    />
  );
}

interface ModuleWorkspaceProps {
  module: CurriculumModule;
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onMarkModuleStep: (moduleId: string, step: ModuleStepId) => void;
  onBack: () => void;
  onAddVocabToSrs: (vocab: ModuleVocab) => void;
  onCompleteModuleQuiz: (moduleId: string, scorePercent: number, passed: boolean) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
    moduleId?: string;
  }) => void;
  onSaveNote: (moduleId: string, note: string) => void;
}

function ModuleWorkspace({
  module,
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onMarkModuleStep,
  onBack,
  onAddVocabToSrs,
  onCompleteModuleQuiz,
  onLogWeakSpot,
  onSaveNote,
}: ModuleWorkspaceProps) {
  const [subTab, setSubTab] = useState<ModuleStepId>('explicacao');
  const [showDialogueTranslations, setShowDialogueTranslations] = useState(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number>(-1);
  const [activeChipId, setActiveChipId] = useState<string | null>(null);
  const [activeSeqId, setActiveSeqId] = useState<string | null>(null);
  const stopSeqRef = useRef<(() => void) | null>(null);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wordOrderSelections, setWordOrderSelections] = useState<Record<string, number[]>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Module notes state
  const [noteText, setNoteText] = useState(profile.customNotes[module.id] ?? '');
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  const t = getUiStrings(uiLang);
  const ext = getExtraStrings(uiLang);
  const displayOptions = profile.displayOptions;
  const phaseCopy = PHASE_TRANSLATIONS[module.phase][uiLang];
  const modSubtitle =
    uiLang === 'fr'
      ? MODULE_SUBTITLES[module.id]?.fr
      : uiLang === 'en'
      ? MODULE_SUBTITLES[module.id]?.en
      : null;

  useEffect(() => {
    setSubTab('explicacao');
    setAnswers({});
    setWordOrderSelections({});
    setCheckedQuestions({});
    setQuizSubmitted(false);
    setNoteText(profile.customNotes[module.id] ?? '');
    onMarkModuleStep(module.id, 'explicacao');
    return () => {
      stopSeqRef.current?.();
      stopSpeaking();
    };
  }, [module.id]);

  const handleSelectSubTab = (tab: ModuleStepId) => {
    setSubTab(tab);
    if (tab !== 'quiz') {
      onMarkModuleStep(module.id, tab);
    }
  };

  const handleToggleFullDialogue = () => {
    if (playingLineIdx !== -1) {
      stopSeqRef.current?.();
      stopSeqRef.current = null;
      setPlayingLineIdx(-1);
      return;
    }
    stopSeqRef.current = speakDialogueSequence(
      module.dialogue.map((l) => l.pt),
      speechSpeed,
      (idx) => setPlayingLineIdx(idx),
      () => {
        setPlayingLineIdx(-1);
        stopSeqRef.current = null;
      }
    );
  };

  const isQuestionCorrect = (qId: string): boolean => {
    const q = module.quiz.find((item) => item.id === qId);
    if (!q) return false;
    if (q.type === 'word-order') {
      const indices = wordOrderSelections[qId] ?? [];
      const built = indices.map((i) => q.words?.[i] ?? '').join(' ');
      return normalizePtText(built) === normalizePtText(q.correctAnswer);
    }
    const ans = answers[qId] ?? '';
    if (q.type === 'fill-blank') {
      const accepted = q.acceptedAnswers ?? [q.correctAnswer];
      return accepted.some((a) => normalizePtText(a) === normalizePtText(ans));
    }
    return ans === q.correctAnswer;
  };

  const handlePlaySingleWordChip = (chipId: string, text: string) => {
    stopSeqRef.current?.();
    stopSeqRef.current = null;
    setActiveSeqId(null);
    setActiveChipId(chipId);
    speakPtBr(
      text,
      speechSpeed,
      () => setActiveChipId((curr) => (curr === chipId ? null : curr)),
      undefined,
      profile.voiceGender
    );
  };

  const handleTogglePlaySequence = (
    seqId: string,
    items: Array<{ chipId: string; text: string }>
  ) => {
    if (activeSeqId === seqId) {
      stopSeqRef.current?.();
      stopSeqRef.current = null;
      setActiveSeqId(null);
      setActiveChipId(null);
      return;
    }
    stopSeqRef.current?.();
    setActiveSeqId(seqId);
    stopSeqRef.current = speakSequence(
      items.map((item) => item.text),
      {
        rate: speechSpeed,
        gender: profile.voiceGender,
        pauseMs: 350,
        onItemChange: (index) => {
          setActiveChipId(index >= 0 ? items[index]?.chipId ?? null : null);
        },
        onComplete: () => {
          setActiveSeqId(null);
          setActiveChipId(null);
          stopSeqRef.current = null;
        },
      }
    );
  };

  const handleCheckSingleQuestion = (qId: string) => {
    setCheckedQuestions((prev) => ({ ...prev, [qId]: true }));
    const q = module.quiz.find((item) => item.id === qId);
    if (q && !isQuestionCorrect(qId)) {
      onLogWeakSpot({
        source: 'quiz',
        promptPt: q.promptPt,
        expectedPt: q.correctAnswer,
        explanation: q.explanationDarijaLat,
        darijaAr: q.explanationDarijaAr,
        darijaLat: q.explanationDarijaLat,
        moduleId: module.id,
      });
    }
  };

  const handleSubmitFullQuiz = () => {
    const allChecked: Record<string, boolean> = {};
    let correct = 0;
    for (const q of module.quiz) {
      allChecked[q.id] = true;
      if (isQuestionCorrect(q.id)) {
        correct += 1;
      } else {
        onLogWeakSpot({
          source: 'quiz',
          promptPt: q.promptPt,
          expectedPt: q.correctAnswer,
          explanation: q.explanationDarijaLat,
          darijaAr: q.explanationDarijaAr,
          darijaLat: q.explanationDarijaLat,
          moduleId: module.id,
        });
      }
    }
    setCheckedQuestions(allChecked);
    setQuizSubmitted(true);
    const { percent, passed } = checkModuleQuizPass(correct, module.quiz.length);
    onCompleteModuleQuiz(module.id, percent, passed);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setWordOrderSelections({});
    setCheckedQuestions({});
    setQuizSubmitted(false);
  };

  const correctCount = module.quiz.filter((q) => isQuestionCorrect(q.id)).length;
  const quizResult = checkModuleQuizPass(correctCount, module.quiz.length);
  const isCompleted = profile.completedModules.includes(module.id);

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.path.backToPath}</span>
          </button>

          <DisplayOptionsPopover
            options={displayOptions}
            uiLang={uiLang}
            onChange={onUpdateDisplayOptions}
            voiceGender={profile.voiceGender}
            onChangeVoiceGender={onUpdateVoiceGender}
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700">
            {t.path.moduleLabel(String(module.number).padStart(2, '0'))} · {phaseCopy.title} ·{' '}
            {module.cefrLevel}
            {isCompleted ? ` · ${t.path.completed}` : ''}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{module.titlePt}</h1>
          {modSubtitle && <p className="text-sm font-medium text-slate-600">{modSubtitle}</p>}
          {displayOptions.showDarijaAr && (
            <p dir="rtl" className="font-arabic text-base text-slate-800 text-right">
              {module.titleDarijaAr}
            </p>
          )}
          {displayOptions.showDarijaLat && (
            <p className="text-xs text-slate-500">{module.titleDarijaLat}</p>
          )}
        </div>

        {/* 4 Internal Module Tabs */}
        <div
          role="tablist"
          aria-label="Module steps"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl"
        >
          {[
            { id: 'explicacao' as const, label: t.path.tabs.explicacao, icon: BookOpen },
            { id: 'dialogo' as const, label: t.path.tabs.dialogo, icon: MessageCircle },
            {
              id: 'vocabulario' as const,
              label: `${t.path.tabs.vocabulario} (${module.vocabulary.length})`,
              icon: BookmarkPlus,
            },
            {
              id: 'quiz' as const,
              label: `${t.path.tabs.quiz} (${module.quiz.length})`,
              icon: HelpCircle,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectSubTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-tab 1: Guide / Explicação */}
      {subTab === 'explicacao' && (
        <div className="space-y-5">
          {module.sections.map((sec, idx) => (
            <article
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">
                {idx + 1}. {sec.heading}
              </h2>

              <div className="space-y-2.5 text-slate-800">
                {displayOptions.showDarijaAr && (
                  <p
                    dir="rtl"
                    className="font-arabic text-base leading-relaxed text-slate-900 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-right"
                  >
                    {sec.explanationDarijaAr}
                  </p>
                )}
                {displayOptions.showDarijaLat && (
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {sec.explanationDarijaLat}
                  </p>
                )}
              </div>

              {sec.brazilianShortcut && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-950">
                  <p className="font-semibold text-emerald-800 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{t.path.brazilianShortcut}</span>
                  </p>
                  <p>{sec.brazilianShortcut}</p>
                </div>
              )}

              {displayOptions.showFrenchBridge && sec.frenchBridge && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-sm text-amber-950">
                  <p className="font-semibold text-amber-800 mb-1 flex items-center gap-1.5">
                    <Languages className="w-4 h-4 shrink-0" />
                    <span>{t.path.frenchBridgeTitle}</span>
                  </p>
                  <p>{sec.frenchBridge}</p>
                </div>
              )}

              {displayOptions.showFrenchBridge && sec.falseFriendWarning && (
                <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 text-sm text-rose-950">
                  <p className="font-semibold text-rose-700 mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{t.path.falseFriendTitle}</span>
                  </p>
                  <p>{sec.falseFriendWarning}</p>
                </div>
              )}

              {sec.table && sec.table.length > 0 && (() => {
                const tableSeqId = `table-${idx}`;
                const allTableItems = sec.table.flatMap((row, rIdx) =>
                  splitAudioExamples(row.pt).map((word, wIdx) => ({
                    chipId: `s${idx}-r${rIdx}-w${wIdx}`,
                    text: word,
                  }))
                );
                const isTablePlaying = activeSeqId === tableSeqId;

                return (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">{ext.audioChips.tapWordTip}</p>
                      <button
                        type="button"
                        onClick={() => handleTogglePlaySequence(tableSeqId, allTableItems)}
                        className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          isTablePlaying
                            ? 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {isTablePlaying ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            <span>{ext.audioChips.stop}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" />
                            <span>{ext.audioChips.playAll}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                            <th className="py-2.5 px-3">{t.path.tablePt}</th>
                            {displayOptions.showPhonetics && (
                              <th className="py-2.5 px-3">{t.path.tablePronunciation}</th>
                            )}
                            <th className="py-2.5 px-3">{t.path.tableMeaning}</th>
                            <th className="py-2.5 px-3 text-right">{t.path.tableAudio}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sec.table.map((row, rIdx) => {
                            const words = splitAudioExamples(row.pt);
                            const rowSeqId = `row-${idx}-${rIdx}`;
                            const rowItems = words.map((word, wIdx) => ({
                              chipId: `s${idx}-r${rIdx}-w${wIdx}`,
                              text: word,
                            }));
                            const isRowSeqPlaying = activeSeqId === rowSeqId;

                            return (
                              <tr key={rIdx} className="hover:bg-slate-50/60">
                                <td className="py-3 px-3">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {rowItems.map((item) => {
                                      const isChipPlaying = activeChipId === item.chipId;
                                      return (
                                        <button
                                          key={item.chipId}
                                          type="button"
                                          onClick={() =>
                                            handlePlaySingleWordChip(item.chipId, item.text)
                                          }
                                          className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                            isChipPlaying
                                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                              : 'bg-white border-slate-200 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50/60'
                                          }`}
                                        >
                                          <Volume2
                                            className={`w-3.5 h-3.5 shrink-0 ${
                                              isChipPlaying ? 'text-white' : 'text-emerald-700'
                                            }`}
                                          />
                                          <span>{item.text}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {row.note && (
                                    <div className="text-xs font-normal text-slate-500 mt-1.5">
                                      {row.note}
                                    </div>
                                  )}
                                </td>
                                {displayOptions.showPhonetics && (
                                  <td className="py-3 px-3 text-slate-600 text-xs sm:text-sm">
                                    {row.phonetic}
                                  </td>
                                )}
                                <td className="py-3 px-3 space-y-1">
                                  {displayOptions.showDarijaAr && (
                                    <div
                                      dir="rtl"
                                      className="font-arabic text-slate-900 text-sm text-right"
                                    >
                                      {row.darijaAr}
                                    </div>
                                  )}
                                  {displayOptions.showDarijaLat && (
                                    <div className="text-xs text-slate-600">{row.darijaLat}</div>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-right">
                                  {rowItems.length > 1 ? (
                                    <button
                                      type="button"
                                      onClick={() => handleTogglePlaySequence(rowSeqId, rowItems)}
                                      className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                                        isRowSeqPlaying
                                          ? 'bg-emerald-600 border-emerald-600 text-white'
                                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700'
                                      }`}
                                    >
                                      {isRowSeqPlaying ? (
                                        <>
                                          <Square className="w-3 h-3 fill-current" />
                                          <span>{ext.audioChips.stop}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Play className="w-3 h-3 fill-current" />
                                          <span>{ext.audioChips.playAll}</span>
                                        </>
                                      )}
                                    </button>
                                  ) : (
                                    <AudioButton
                                      text={rowItems[0]?.text ?? row.pt}
                                      rate={speechSpeed}
                                      uiLang={uiLang}
                                      showSpeedToggle={false}
                                      compact
                                    />
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </article>
          ))}

          {/* Personal Notes for this module */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="module-notes" className="text-sm font-bold text-slate-900">
                {t.path.myNotesTitle}
              </label>
              {noteSavedToast && (
                <span className="text-xs font-semibold text-emerald-700">{t.path.noteSaved}</span>
              )}
            </div>
            <textarea
              id="module-notes"
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={t.path.notesPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onSaveNote(module.id, noteText);
                  setNoteSavedToast(true);
                  setTimeout(() => setNoteSavedToast(false), 2000);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                {t.path.saveNote}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Sub-tab 2: Diálogo Real */}
      {subTab === 'dialogo' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.path.dialogueTitle}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{module.dialogueContext}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleFullDialogue}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                  playingLineIdx !== -1
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {playingLineIdx !== -1 ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>{t.path.stopDialogue}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.path.playFullDialogue}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSpeechSpeedChange(speechSpeed === 1.0 ? 0.75 : 1.0)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 tabular-nums"
              >
                {speechSpeed === 1.0 ? t.speedNormal : t.speedSlow}
              </button>

              <button
                type="button"
                onClick={() => setShowDialogueTranslations((v) => !v)}
                aria-pressed={showDialogueTranslations}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                {showDialogueTranslations ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>
                  {showDialogueTranslations ? t.path.hideTranslations : t.path.showTranslations}
                </span>
              </button>
            </div>
          </div>

          <ShadowingBar
            lines={module.dialogue.map((l) => l.pt)}
            rate={speechSpeed}
            voiceGender={profile.voiceGender}
            uiLang={uiLang}
            onActiveIndexChange={(idx) => setPlayingLineIdx(idx)}
          />

          <div className="divide-y divide-slate-100">
            {module.dialogue.map((line, index) => {
              const isActive = playingLineIdx === index;
              return (
                <div
                  key={index}
                  className={`py-4 px-3 -mx-3 rounded-xl transition-colors ${
                    isActive ? 'bg-emerald-50/80' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <p className="text-xs font-semibold text-emerald-700">{line.speaker}</p>
                      <p className="text-base sm:text-lg font-semibold text-slate-900">{line.pt}</p>
                      {showDialogueTranslations && (
                        <div className="pt-1">
                          <MeaningStack
                            darijaAr={line.darijaAr}
                            darijaLat={line.darijaLat}
                            phonetic={line.phonetic}
                            frenchBridge={line.frenchBridge}
                            displayOptions={displayOptions}
                            uiLang={uiLang}
                            compact
                          />
                        </div>
                      )}
                    </div>
                    <AudioButton
                      text={line.pt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      showSpeedToggle={false}
                      compact
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sub-tab 3: Vocabulário-Chave */}
      {subTab === 'vocabulario' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">{t.path.vocabTitle}</h2>
            <span className="text-xs text-slate-500">{t.path.vocabHint}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {module.vocabulary.map((item) => {
              const alreadySaved = profile.savedVocabIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`bg-white border rounded-2xl p-5 space-y-3 ${
                    item.isFalseFriend ? 'border-rose-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-slate-900">{item.pt}</h3>
                    </div>
                    <AudioButton
                      text={item.pt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      onRateChange={onSpeechSpeedChange}
                      compact
                    />
                  </div>

                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3.5">
                    <MeaningStack
                      darijaAr={item.darijaAr}
                      darijaLat={item.darijaLat}
                      phonetic={item.phonetic}
                      frenchBridge={item.frenchBridge}
                      isFalseFriend={item.isFalseFriend}
                      displayOptions={displayOptions}
                      uiLang={uiLang}
                      compact
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <p className="text-sm font-medium text-slate-900">“{item.examplePt}”</p>
                    {displayOptions.showDarijaAr && (
                      <p dir="rtl" className="font-arabic text-xs text-slate-700 text-right">
                        {item.exampleDarijaAr}
                      </p>
                    )}
                    {displayOptions.showDarijaLat && (
                      <p className="text-xs text-slate-500">{item.exampleDarijaLat}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={alreadySaved}
                    onClick={() => onAddVocabToSrs(item)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      alreadySaved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {alreadySaved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t.path.addedToDeck}</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-4 h-4" />
                        <span>{t.path.addToDeck}</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Sub-tab 4: Quiz do Módulo */}
      {subTab === 'quiz' && (
        <section className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.path.quizTitle(module.number)}
              </h2>
              <p className="text-sm text-slate-600">{t.path.quizSubtitle}</p>
            </div>
            {quizSubmitted && (
              <div
                className={`px-4 py-2 rounded-xl border text-sm font-bold tabular-nums ${
                  quizResult.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {t.path.quizScoreResult(
                  correctCount,
                  module.quiz.length,
                  quizResult.percent,
                  quizResult.passed
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {module.quiz.map((q, idx) => {
              const checked = Boolean(checkedQuestions[q.id]);
              const correct = isQuestionCorrect(q.id);
              const selectedWordIndices = wordOrderSelections[q.id] ?? [];

              return (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.path.questionOf(idx + 1, module.quiz.length)} ·{' '}
                      {q.type === 'multiple-choice'
                        ? t.path.qTypeMcq
                        : q.type === 'fill-blank'
                        ? t.path.qTypeFill
                        : t.path.qTypeOrder}
                    </p>
                    <h3 className="text-base font-bold text-slate-900">{q.promptPt}</h3>
                    {displayOptions.showDarijaAr && (
                      <p dir="rtl" className="font-arabic text-sm text-slate-800 text-right">
                        {q.promptDarijaAr}
                      </p>
                    )}
                    {displayOptions.showDarijaLat && (
                      <p className="text-xs text-slate-600">{q.promptDarijaLat}</p>
                    )}
                  </div>

                  {/* Multiple choice */}
                  {q.type === 'multiple-choice' && q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt) => {
                        const isSelected = answers[q.id] === opt;
                        const isRightOpt = opt === q.correctAnswer;
                        let style = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                        if (checked) {
                          if (isRightOpt) {
                            style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                          } else if (isSelected && !isRightOpt) {
                            style = 'border-rose-400 bg-rose-50 text-rose-900';
                          }
                        } else if (isSelected) {
                          style = 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-semibold';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                              setCheckedQuestions((prev) => ({ ...prev, [q.id]: true }));
                            }}
                            className={`text-left min-h-[44px] px-4 py-3 rounded-xl border text-sm transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill-in-the-blank */}
                  {q.type === 'fill-blank' && (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        aria-label={t.path.questionOf(idx + 1, module.quiz.length)}
                        value={answers[q.id] ?? ''}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder={t.path.fillPlaceholder}
                        className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheckSingleQuestion(q.id)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 whitespace-nowrap"
                      >
                        {t.path.check}
                      </button>
                    </div>
                  )}

                  {/* Word-order sentence builder */}
                  {q.type === 'word-order' && q.words && (
                    <div className="space-y-3">
                      <div className="min-h-[52px] p-3 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] flex flex-wrap items-center gap-2">
                        {selectedWordIndices.length === 0 ? (
                          <span className="text-xs text-slate-400">{t.path.tapWordsHint}</span>
                        ) : (
                          selectedWordIndices.map((wordIdx, pos) => (
                            <button
                              key={`${wordIdx}-${pos}`}
                              type="button"
                              onClick={() =>
                                setWordOrderSelections((prev) => ({
                                  ...prev,
                                  [q.id]: (prev[q.id] ?? []).filter((_, p) => p !== pos),
                                }))
                              }
                              className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                            >
                              {q.words?.[wordIdx]}
                            </button>
                          ))
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {q.words.map((word, wIdx) => {
                          const used = selectedWordIndices.includes(wIdx);
                          return (
                            <button
                              key={`${word}-${wIdx}`}
                              type="button"
                              disabled={used}
                              onClick={() =>
                                setWordOrderSelections((prev) => ({
                                  ...prev,
                                  [q.id]: [...(prev[q.id] ?? []), wIdx],
                                }))
                              }
                              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-sm font-medium transition-colors ${
                                used
                                  ? 'border-slate-100 bg-slate-100 text-slate-400 cursor-default'
                                  : 'border-slate-300 bg-white text-slate-900 hover:border-emerald-500'
                              }`}
                            >
                              {word}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCheckSingleQuestion(q.id)}
                          className="min-h-[40px] px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                        >
                          {t.path.checkSentence}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWordOrderSelections((prev) => ({ ...prev, [q.id]: [] }))
                          }
                          className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          {t.path.clear}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Instant Feedback */}
                  {checked && (
                    <div
                      className={`rounded-xl p-4 border space-y-1.5 text-sm ${
                        correct
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-rose-50/70 border-rose-200 text-rose-950'
                      }`}
                    >
                      <p className="font-bold">
                        {correct ? t.path.correctFeedback : t.path.expectedAnswer(q.correctAnswer)}
                      </p>
                      {displayOptions.showDarijaAr && (
                        <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right">
                          {q.explanationDarijaAr}
                        </p>
                      )}
                      {displayOptions.showDarijaLat && (
                        <p className="text-xs text-slate-700">{q.explanationDarijaLat}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.path.retryQuiz}</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitFullQuiz}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.path.submitQuiz}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
