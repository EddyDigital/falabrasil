import { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import type {
  CelpeBrasBand,
  OralInterviewEvaluation,
  UiLanguage,
  UserProfile,
} from '../types';
import { ORAL_INTERVIEW_QUESTIONS } from '../data/examPrepData';
import { getExamPrepStrings } from '../utils/examPrepI18n';
import { evaluateOralInterviewOffline } from '../utils/examPrepEngine';
import {
  isSpeechRecognitionSupported,
  startPtBrRecognition,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';
import { AudioButton } from './AudioButton';

interface OralInterviewPrepProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onSaveOralResult: (evaluation: OralInterviewEvaluation) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
  }) => void;
}

type InterviewStage = 'intro' | 'active' | 'report';

function bandBadgeClass(band: CelpeBrasBand): string {
  if (band === 'Avançado') return 'bg-emerald-700 text-white';
  if (band === 'Intermediário Superior') return 'bg-emerald-100 text-emerald-900 border border-emerald-300';
  if (band === 'Intermediário') return 'bg-amber-100 text-amber-900 border border-amber-300';
  return 'bg-slate-100 text-slate-800 border border-slate-300';
}

export function OralInterviewPrep({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onSaveOralResult,
  onLogWeakSpot,
}: OralInterviewPrepProps) {
  const s = getExamPrepStrings(uiLang).oral;
  const [stage, setStage] = useState<InterviewStage>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(ORAL_INTERVIEW_QUESTIONS[0].recommendedSeconds);
  const [timerPaused, setTimerPaused] = useState(false);
  const [showTips, setShowTips] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [report, setReport] = useState<OralInterviewEvaluation | null>(
    profile.examPrep?.oralHistory?.[0] ?? null
  );
  const [showSamples, setShowSamples] = useState(false);

  const stopRecRef = useRef<(() => void) | null>(null);
  const voiceSupported = isSpeechRecognitionSupported();
  const activeQuestion = ORAL_INTERVIEW_QUESTIONS[currentIdx];

  useEffect(() => {
    if (stage !== 'active' || timerPaused) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, timerPaused, currentIdx]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecRef.current?.();
    };
  }, []);

  const stopVoiceIfActive = () => {
    if (stopRecRef.current) {
      stopRecRef.current();
      stopRecRef.current = null;
    }
    setIsListening(false);
  };

  const handleStart = () => {
    stopSpeaking();
    stopVoiceIfActive();
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(ORAL_INTERVIEW_QUESTIONS[0].recommendedSeconds);
    setTimerPaused(false);
    setVoiceError('');
    setSubmitError('');
    setShowSamples(false);
    setStage('active');
  };

  const handleSelectQuestion = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= ORAL_INTERVIEW_QUESTIONS.length) return;
    stopSpeaking();
    stopVoiceIfActive();
    setCurrentIdx(nextIdx);
    setSecondsLeft(ORAL_INTERVIEW_QUESTIONS[nextIdx].recommendedSeconds);
    setTimerPaused(false);
    setVoiceError('');
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopVoiceIfActive();
      return;
    }
    if (!voiceSupported) {
      setVoiceError(s.voiceUnsupported);
      return;
    }
    stopSpeaking();
    setVoiceError('');
    const qId = activeQuestion.id;
    const stopFn = startPtBrRecognition({
      onTranscript: (transcript) => {
        setAnswers((prev) => {
          const existing = (prev[qId] || '').trim();
          const merged = existing ? `${existing} ${transcript.trim()}` : transcript.trim();
          return { ...prev, [qId]: merged };
        });
      },
      onError: (err) => {
        setVoiceError(err);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        stopRecRef.current = null;
      },
    });
    if (stopFn) {
      stopRecRef.current = stopFn;
      setIsListening(true);
    } else {
      setVoiceError(s.voiceUnsupported);
    }
  };

  const handleFinishInterview = async () => {
    stopSpeaking();
    stopVoiceIfActive();

    const hasAnyAnswer = ORAL_INTERVIEW_QUESTIONS.some(
      (q) => (answers[q.id] || '').trim().length >= 3
    );
    if (!hasAnyAnswer) {
      setSubmitError(s.emptyWarning);
      return;
    }

    setSubmitError('');
    setEvaluating(true);

    let finalReport: OralInterviewEvaluation | null = null;
    try {
      const resp = await fetch('/api/exam-oral-eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uiLang,
          learnerName: profile.name,
          answers: ORAL_INTERVIEW_QUESTIONS.map((q) => ({
            topic: q.topic[uiLang],
            questionPt: q.examinerQuestionPt,
            answerPt: (answers[q.id] || '').trim(),
          })),
        }),
      });
      const data = await resp.json();
      if (resp.ok && !data.offlineFallback && data.scores && data.band) {
        finalReport = data as OralInterviewEvaluation;
      }
    } catch {
      // Fall back cleanly to deterministic offline rubric
    }

    if (!finalReport) {
      finalReport = evaluateOralInterviewOffline(answers, uiLang);
    }

    // Auto-log missed structures to My Weak Spots
    for (const ws of finalReport.weakSpots) {
      onLogWeakSpot({
        source: 'tutor',
        promptPt: ws.promptPt,
        expectedPt: ws.expectedPt,
        explanation: ws.explanation,
        darijaAr: ws.darijaAr,
        darijaLat: ws.darijaLat,
      });
    }

    setReport(finalReport);
    onSaveOralResult(finalReport);
    setEvaluating(false);
    setStage('report');
  };

  const formatTimer = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const sec = String(secs % 60).padStart(2, '0');
    return `${m}:${sec}`;
  };

  // INTRO VIEW
  if (stage === 'intro') {
    const bestBand = profile.examPrep?.bestOralBand ?? null;
    return (
      <div className="space-y-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">{s.startTitle}</h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {s.startSubtitle}
              </p>
            </div>
            {bestBand && (
              <div className="shrink-0 flex flex-col items-start sm:items-end gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {s.estimatedBand}
                </span>
                <span
                  data-testid="oral-best-band-badge"
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${bandBadgeClass(
                    bestBand
                  )}`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{bestBand}</span>
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {ORAL_INTERVIEW_QUESTIONS.map((q) => (
              <div
                key={q.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-1"
              >
                <p className="text-[11px] font-bold text-emerald-700 tabular-nums">
                  Q{q.order} · 01:30
                </p>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {q.topic[uiLang]}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-testid="start-oral-interview-btn"
              onClick={handleStart}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
            >
              <Mic className="w-4 h-4" />
              <span>{s.startBtn}</span>
            </button>

            {report && (
              <button
                type="button"
                onClick={() => setStage('report')}
                className="inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Award className="w-4 h-4 text-emerald-700" />
                <span>{s.reportTitle}</span>
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // REPORT VIEW
  if (stage === 'report' && report) {
    const criteriaRows = [
      { key: 'comprehension', label: s.criteria.comprehension, val: report.scores.comprehension },
      { key: 'fluency', label: s.criteria.fluency, val: report.scores.fluency },
      { key: 'grammar', label: s.criteria.grammar, val: report.scores.grammar },
      { key: 'vocabulary', label: s.criteria.vocabulary, val: report.scores.vocabulary },
    ];

    return (
      <div className="space-y-5" data-testid="oral-evaluation-report">
        <section className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Sparkles className="w-4 h-4" />
                <span>{report.source === 'ai' ? s.aiSourceBadge : s.offlineSourceBadge}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{s.reportTitle}</h2>
              <p className="text-sm text-slate-600">{s.bandDescriptions[report.band]}</p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
              <span className="text-xs font-medium text-slate-500">{s.estimatedBand}</span>
              <span
                data-testid="oral-report-band"
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-extrabold ${bandBadgeClass(
                  report.band
                )}`}
              >
                <Award className="w-4 h-4" />
                <span>{report.band}</span>
              </span>
              <span className="text-xs font-bold text-slate-700 tabular-nums">
                {s.averageLabel}: {report.averageScore.toFixed(1)} / 5.0
              </span>
            </div>
          </div>

          {/* 4 Criteria Bars (0-5 Celpe-Bras Scale) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
            {criteriaRows.map((c) => {
              const pct = Math.min(100, Math.max(0, (c.val / 5) * 100));
              return (
                <div
                  key={c.key}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-slate-800">{c.label}</span>
                    <span className="font-extrabold text-emerald-800 tabular-nums">
                      {c.val.toFixed(1)} / 5
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Concrete Strengths & Fixes */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">{s.strengthsFixesTitle}</h3>
            <ul className="space-y-2">
              {report.strengthsFixes.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weak Spots Sync Banner */}
          <div
            data-testid="oral-weakspots-banner"
            className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5"
          >
            <BookOpen className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {report.weakSpots.length > 0
                ? s.weakSpotsAdded(report.weakSpots.length)
                : s.noWeakSpotsAdded}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{s.retakeBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSamples((v) => !v)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>{showSamples ? s.hideSampleAnswers : s.sampleAnswersToggle}</span>
            </button>
          </div>
        </section>

        {showSamples && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            {ORAL_INTERVIEW_QUESTIONS.map((q) => (
              <article
                key={q.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-700">
                    Q{q.order} · {q.topic[uiLang]}
                  </p>
                  <AudioButton
                    text={q.sampleAnswerPt}
                    rate={speechSpeed}
                    uiLang={uiLang}
                    onRateChange={onSpeechSpeedChange}
                    compact
                  />
                </div>
                <p className="text-sm font-bold text-slate-900">“{q.examinerQuestionPt}”</p>
                {answers[q.id]?.trim() && (
                  <div className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5">
                    <span className="font-semibold text-slate-500 block mb-0.5">
                      {s.yourAnswerLabel}:
                    </span>
                    {answers[q.id]}
                  </div>
                )}
                <div className="text-xs sm:text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-lg p-3 leading-relaxed">
                  <span className="text-xs font-bold text-emerald-800 block mb-0.5">
                    {s.sampleAnswerLabel}:
                  </span>
                  {q.sampleAnswerPt}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    );
  }

  // ACTIVE INTERVIEW RUNNER
  const isLastQuestion = currentIdx === ORAL_INTERVIEW_QUESTIONS.length - 1;
  const answeredCount = ORAL_INTERVIEW_QUESTIONS.filter(
    (q) => (answers[q.id] || '').trim().length >= 3
  ).length;

  return (
    <div className="space-y-5">
      {/* Progress & Timer Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-emerald-700">
              {s.questionProgress(currentIdx + 1, ORAL_INTERVIEW_QUESTIONS.length)} ·{' '}
              {activeQuestion.topic[uiLang]}
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              {ORAL_INTERVIEW_QUESTIONS.map((q, idx) => {
                const hasAns = (answers[q.id] || '').trim().length >= 3;
                const active = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleSelectQuestion(idx)}
                    aria-label={`Q${idx + 1}`}
                    className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : hasAns
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-bold tabular-nums ${
                secondsLeft === 0
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setTimerPaused((p) => !p)}
              aria-label={timerPaused ? s.resumeTimer : s.pauseTimer}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              {timerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(activeQuestion.recommendedSeconds);
                setTimerPaused(false);
              }}
              aria-label={s.resetTimer}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Examiner Prompt Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-2 flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              “{activeQuestion.examinerQuestionPt}”
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{activeQuestion.phonetic}</p>
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-1.5">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-sm text-slate-900 text-right leading-relaxed"
              >
                {activeQuestion.darijaAr}
              </p>
              <p className="text-xs text-slate-600">{activeQuestion.darijaLat}</p>
            </div>
          </div>

          <AudioButton
            text={activeQuestion.examinerQuestionPt}
            rate={speechSpeed}
            uiLang={uiLang}
            onRateChange={onSpeechSpeedChange}
            label={s.listenExaminer}
          />
        </div>

        {/* Toggleable Talking Points */}
        <div>
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{showTips ? s.hideTips : s.showTips}</span>
          </button>
          {showTips && (
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {activeQuestion.tips[uiLang].map((tip, idx) => (
                <li
                  key={idx}
                  className="text-xs text-slate-700 bg-emerald-50/60 border border-emerald-200/80 rounded-xl px-3 py-2 leading-snug"
                >
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Voice + Text Answer Input */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="oral-answer-textarea"
              className="text-xs font-bold text-slate-700"
            >
              {s.answerLabel}
            </label>
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                isListening
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {isListening ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              <span>{isListening ? s.listeningBtn : s.speakBtn}</span>
            </button>
          </div>

          {voiceError && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>{voiceError}</span>
            </div>
          )}

          <textarea
            id="oral-answer-textarea"
            data-testid="oral-answer-textarea"
            rows={4}
            value={answers[activeQuestion.id] || ''}
            onChange={(e) => {
              const val = e.target.value;
              setAnswers((prev) => ({ ...prev, [activeQuestion.id]: val }));
              if (submitError) setSubmitError('');
            }}
            placeholder={s.answerPlaceholder}
            className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 leading-relaxed focus:border-emerald-600 focus:outline-none"
          />
          <p className="text-[11px] text-slate-500">{s.voiceTip}</p>

          {submitError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>{submitError}</span>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => handleSelectQuestion(currentIdx - 1)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{s.prevBtn}</span>
          </button>

          <div className="flex items-center gap-2.5">
            {!isLastQuestion ? (
              <button
                type="button"
                data-testid="oral-next-btn"
                onClick={() => handleSelectQuestion(currentIdx + 1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
              >
                <span>{s.nextBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                data-testid="oral-finish-btn"
                disabled={evaluating}
                onClick={handleFinishInterview}
                className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                {evaluating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{evaluating ? s.evaluating : s.finishBtn}</span>
              </button>
            )}
          </div>
        </div>

        {!isLastQuestion && answeredCount >= 1 && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={evaluating}
              onClick={handleFinishInterview}
              className="text-xs font-semibold text-slate-500 hover:text-emerald-700 underline underline-offset-2"
            >
              {s.finishBtn} ({answeredCount}/5)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
