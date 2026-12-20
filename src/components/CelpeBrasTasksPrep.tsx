import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Headphones,
  Loader2,
  Mail,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { MiniTaskEvaluation, UiLanguage, UserProfile } from '../types';
import {
  CELPE_BRAS_MINI_TASKS,
  type CelpeBrasMiniTask,
} from '../data/examPrepData';
import { getExamPrepStrings } from '../utils/examPrepI18n';
import { countSentences, evaluateMiniTaskOffline } from '../utils/examPrepEngine';
import { countWords } from '../utils/scoring';
import { stopSpeaking, type SpeechRate } from '../utils/speech';
import { AudioButton } from './AudioButton';

interface CelpeBrasTasksPrepProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onSaveMiniTaskResult: (evaluation: MiniTaskEvaluation) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
  }) => void;
}

type TaskFilter = 'all' | 'listening' | 'reading';

export function CelpeBrasTasksPrep({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onSaveMiniTaskResult,
  onLogWeakSpot,
}: CelpeBrasTasksPrepProps) {
  const s = getExamPrepStrings(uiLang).tasks;
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [grading, setGrading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [evaluation, setEvaluation] = useState<MiniTaskEvaluation | null>(null);
  const feedbackRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, [selectedTaskId]);

  useEffect(() => {
    if (!evaluation || !feedbackRef.current) return;
    const rect = feedbackRef.current.getBoundingClientRect();
    const targetTop = Math.max(0, window.scrollY + rect.top - 84);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, [evaluation]);

  const completedIds = profile.examPrep?.completedTaskIds ?? [];
  const taskScores = profile.examPrep?.taskScores ?? {};

  const filteredTasks = CELPE_BRAS_MINI_TASKS.filter((task) =>
    filter === 'all' ? true : task.kind === filter
  );

  const activeTask: CelpeBrasMiniTask | null =
    CELPE_BRAS_MINI_TASKS.find((t) => t.id === selectedTaskId) ?? null;

  const openTask = (taskId: string) => {
    stopSpeaking();
    setSelectedTaskId(taskId);
    setShowTranscript(false);
    setShowModel(false);
    setErrorMsg('');
    setEvaluation(null);
  };

  const handleGrade = async () => {
    if (!activeTask) return;
    const text = (drafts[activeTask.id] || '').trim();
    if (text.length < 20) {
      setErrorMsg(s.minLengthError);
      return;
    }

    setErrorMsg('');
    setGrading(true);

    let result: MiniTaskEvaluation | null = null;
    try {
      const resp = await fetch('/api/exam-task-grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: activeTask.id,
          taskKind: activeTask.kind,
          register: activeTask.register,
          sourceTextPt: activeTask.sourceTextPt,
          taskPromptPt: activeTask.taskPromptPt,
          userText: text,
          uiLang,
        }),
      });
      const data = await resp.json();
      if (resp.ok && !data.offlineFallback && typeof data.taskCompletionScore === 'number') {
        result = data as MiniTaskEvaluation;
      }
    } catch {
      // Fall back to deterministic offline evaluator
    }

    if (!result) {
      result = evaluateMiniTaskOffline(activeTask, text, uiLang);
    }

    for (const ws of result.weakSpots) {
      onLogWeakSpot({
        source: 'tutor',
        promptPt: ws.promptPt,
        expectedPt: ws.expectedPt,
        explanation: ws.explanation,
        darijaAr: ws.darijaAr,
        darijaLat: ws.darijaLat,
      });
    }

    setEvaluation(result);
    onSaveMiniTaskResult(result);
    setGrading(false);
  };

  // TASK LIST VIEW
  if (!activeTask) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all' as const, label: s.filterAll },
              { id: 'listening' as const, label: s.filterListening },
              { id: 'reading' as const, label: s.filterReading },
            ]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === f.id
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const isDone = completedIds.includes(task.id);
            const savedScore = taskScores[task.id];

            return (
              <article
                key={task.id}
                data-testid={`mini-task-card-${task.id}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                        task.kind === 'listening'
                          ? 'bg-sky-50 text-sky-800 border border-sky-200'
                          : 'bg-violet-50 text-violet-800 border border-violet-200'
                      }`}
                    >
                      {task.kind === 'listening' ? (
                        <Headphones className="w-3.5 h-3.5" />
                      ) : (
                        <Mail className="w-3.5 h-3.5" />
                      )}
                      <span>{task.badge[uiLang]}</span>
                    </span>

                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 tabular-nums">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {typeof savedScore === 'number'
                            ? `${savedScore.toFixed(1)}/5`
                            : s.completedBadge}
                        </span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{task.title[uiLang]}</h3>
                  <p className="text-xs font-medium text-slate-500">{task.contextLabel[uiLang]}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {task.instructions[uiLang]}
                  </p>
                </div>

                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    data-testid={`open-task-btn-${task.id}`}
                    onClick={() => openTask(task.id)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 transition-colors"
                  >
                    <span>{s.openTaskBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ACTIVE TASK VIEW
  const currentDraft = drafts[activeTask.id] || '';
  const sentences = countSentences(currentDraft);
  const words = countWords(currentDraft);
  const taskIdx = CELPE_BRAS_MINI_TASKS.findIndex((t) => t.id === activeTask.id);
  const nextTask = CELPE_BRAS_MINI_TASKS[(taskIdx + 1) % CELPE_BRAS_MINI_TASKS.length];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedTaskId(null)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{s.backToList}</span>
        </button>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-lg ${
            activeTask.kind === 'listening'
              ? 'bg-sky-50 text-sky-800 border border-sky-200'
              : 'bg-violet-50 text-violet-800 border border-violet-200'
          }`}
        >
          {activeTask.kind === 'listening' ? (
            <Headphones className="w-3.5 h-3.5" />
          ) : (
            <Mail className="w-3.5 h-3.5" />
          )}
          <span>{activeTask.badge[uiLang]}</span>
        </span>
      </div>

      {/* Source Stimulus Card (Audio OR Reading) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-700">
            {activeTask.kind === 'listening' ? s.audioSectionTitle : s.readingSectionTitle}
          </p>
          <h2 className="text-xl font-bold text-slate-900">{activeTask.title[uiLang]}</h2>
          <p className="text-xs text-slate-500">{activeTask.sourceSenderPt}</p>
        </div>

        {activeTask.kind === 'listening' ? (
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AudioButton
                text={activeTask.sourceTextPt}
                rate={speechSpeed}
                uiLang={uiLang}
                onRateChange={onSpeechSpeedChange}
                label={s.playMessage}
                large
              />
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="text-xs font-semibold text-slate-600 hover:text-emerald-700 underline underline-offset-2"
              >
                {showTranscript ? s.hideTranscript : s.showTranscript}
              </button>
            </div>
            {showTranscript && (
              <p className="text-sm text-slate-800 leading-relaxed pt-2 border-t border-slate-200">
                {activeTask.sourceTextPt}
              </p>
            )}
          </div>
        ) : (
          <article className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
            {activeTask.sourceSubjectPt && (
              <p className="text-xs font-bold text-slate-900 pb-2 border-b border-slate-200">
                {activeTask.sourceSubjectPt}
              </p>
            )}
            <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {activeTask.sourceTextPt}
            </p>
          </article>
        )}

        {/* Task Prompt & Checklist */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{s.taskPromptTitle}</h3>
            <p className="text-sm text-emerald-900 font-medium mt-1 leading-relaxed">
              {activeTask.taskPromptPt}
            </p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {activeTask.instructions[uiLang]}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <p className="text-xs font-bold text-slate-700">{s.checklistTitle}</p>
            <div className="space-y-1.5">
              {activeTask.checklist[uiLang].map((item, idx) => {
                const key = `${activeTask.id}-${idx}`;
                return (
                  <label
                    key={key}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedItems[key])}
                      onChange={(e) =>
                        setCheckedItems((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Writing Area */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="celpe-task-textarea" className="font-bold text-slate-700">
              {s.yourReplyLabel}
            </label>
            <div className="flex items-center gap-3 tabular-nums">
              <span
                className={`font-bold ${
                  sentences >= 4 && sentences <= 6 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {s.sentenceCount(sentences)}
              </span>
              <span className="text-slate-500">{s.wordCount(words)}</span>
            </div>
          </div>

          <textarea
            id="celpe-task-textarea"
            data-testid="celpe-task-textarea"
            rows={6}
            value={currentDraft}
            onChange={(e) => {
              const val = e.target.value;
              setDrafts((prev) => ({ ...prev, [activeTask.id]: val }));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={s.replyPlaceholder}
            className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 leading-relaxed focus:border-emerald-600 focus:outline-none"
          />

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-testid="grade-mini-task-btn"
              disabled={grading}
              onClick={handleGrade}
              className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60"
            >
              {grading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{grading ? s.grading : s.gradeBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowModel((v) => !v)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileText className="w-4 h-4" />
              <span>{showModel ? s.hideModelBtn : s.showModelBtn}</span>
            </button>
          </div>
        </div>

        {showModel && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-emerald-800">{s.modelTitle}</p>
              <AudioButton
                text={activeTask.modelResponsePt}
                rate={speechSpeed}
                uiLang={uiLang}
                onRateChange={onSpeechSpeedChange}
                compact
              />
            </div>
            <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {activeTask.modelResponsePt}
            </p>
          </div>
        )}
      </section>

      {/* Instant AI Grading Result */}
      {evaluation && (
        <section
          ref={feedbackRef}
          data-testid="mini-task-feedback"
          className="bg-white border border-emerald-300 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>{s.resultTitle}</span>
            </h3>

            <div className="flex items-center gap-2.5 tabular-nums">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-center">
                <p className="text-[11px] font-medium text-emerald-800">{s.taskCompletionLabel}</p>
                <p className="text-base font-extrabold text-emerald-900">
                  {evaluation.taskCompletionScore.toFixed(1)} / 5
                </p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2 text-center">
                <p className="text-[11px] font-medium text-sky-800">{s.toneScoreLabel}</p>
                <p className="text-base font-extrabold text-sky-900">
                  {evaluation.toneScore.toFixed(1)} / 5
                </p>
              </div>
            </div>
          </div>

          {/* Corrected Brazilian Portuguese Version */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-emerald-900">{s.correctedTitle}</p>
              <AudioButton
                text={evaluation.correctedPt}
                rate={speechSpeed}
                uiLang={uiLang}
                onRateChange={onSpeechSpeedChange}
                compact
              />
            </div>
            <p className="text-sm text-slate-900 whitespace-pre-line leading-relaxed">
              {evaluation.correctedPt}
            </p>
          </div>

          {/* Key Improvements */}
          {evaluation.keyImprovements.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">{s.improvementsTitle}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {evaluation.keyImprovements.map((imp, idx) => (
                  <div
                    key={idx}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2 text-xs leading-relaxed"
                  >
                    <span className="line-through text-rose-700">{imp.original}</span>
                    <span className="mx-1.5 text-slate-400">→</span>
                    <strong className="text-emerald-800">{imp.improved}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Coach Explanation */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
            <p className="text-xs font-bold text-slate-700">{s.explanationTitle}</p>
            <p className="text-sm text-slate-800 leading-relaxed">{evaluation.explanation}</p>
          </div>

          {evaluation.weakSpots.length > 0 && (
            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{s.weakSpotsLogged(evaluation.weakSpots.length)}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEvaluation(null)}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{s.tryAgainBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => openTask(nextTask.id)}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800"
            >
              <span>{s.nextTaskBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
