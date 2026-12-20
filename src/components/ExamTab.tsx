import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Volume2,
  Square,
  CheckCircle2,
  XCircle,
  Mic,
  Play,
  Sparkles,
  FileText,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Award,
  RotateCcw,
} from 'lucide-react';
import type {
  AiWritingFeedback,
  ExamAttemptRecord,
  MecMockExam,
  MiniTaskEvaluation,
  OralInterviewEvaluation,
  UiLanguage,
  UserProfile,
} from '../types';
import { MEC_MOCK_EXAMS } from '../data/exams';
import { calculateExamResult, countWords } from '../utils/scoring';
import {
  isMediaRecorderSupported,
  speakPtBr,
  stopSpeaking,
  type SpeechRate,
} from '../utils/speech';
import { getUiStrings } from '../utils/i18n';
import { getExamPrepStrings } from '../utils/examPrepI18n';
import { ExamPrepSection } from './ExamPrepSection';

interface ExamTabProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onSaveAttempt: (attempt: ExamAttemptRecord) => void;
  onSaveOralResult: (evaluation: OralInterviewEvaluation) => void;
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

type ExamStep = 'hub' | 'part1' | 'part2' | 'part3' | 'part4' | 'results';
type ExamHubView = 'prep' | 'mec';

export function ExamTab({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onSaveAttempt,
  onSaveOralResult,
  onSaveMiniTaskResult,
  onLogWeakSpot,
}: ExamTabProps) {
  const t = getUiStrings(uiLang);
  const prepStrings = getExamPrepStrings(uiLang);
  const [hubView, setHubView] = useState<ExamHubView>('prep');
  const [activeExam, setActiveExam] = useState<MecMockExam | null>(null);
  const [step, setStep] = useState<ExamStep>('hub');
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  // Part 1: Listening state
  const [audioPlayCounts, setAudioPlayCounts] = useState<Record<string, number>>({});
  const [playingPassageId, setPlayingPassageId] = useState<string | null>(null);
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, number>>({});

  // Part 2: Reading state
  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});

  // Part 3: Writing state
  const [writingText, setWritingText] = useState('');
  const [checkedChecklist, setCheckedChecklist] = useState<Record<number, boolean>>({});
  const [writingRubricScores, setWritingRubricScores] = useState<Record<string, number>>({});
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<AiWritingFeedback | null>(null);
  const [aiError, setAiError] = useState('');

  // Part 4: Oral state
  const [oralRubricScores, setOralRubricScores] = useState<Record<string, number>>({});
  const [showOralSamples, setShowOralSamples] = useState<Record<string, boolean>>({});
  const [recordingQId, setRecordingQId] = useState<string | null>(null);
  const [recordedAudioUrls, setRecordedAudioUrls] = useState<Record<string, string>>({});
  const [micError, setMicError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Results state
  const [latestAttempt, setLatestAttempt] = useState<ExamAttemptRecord | null>(null);

  // 15-minute countdown timer per exam part
  useEffect(() => {
    if (step === 'hub' || step === 'results') return;
    setSecondsLeft(15 * 60);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => {
      window.clearInterval(id);
      stopSpeaking();
    };
  }, [step]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      Object.values(recordedAudioUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const startExam = (exam: MecMockExam) => {
    stopSpeaking();
    setActiveExam(exam);
    setAudioPlayCounts({});
    setPlayingPassageId(null);
    setListeningAnswers({});
    setReadingAnswers({});
    setWritingText('');
    setCheckedChecklist({});
    setWritingRubricScores({ c1: 2, c2: 2, c3: 1, c4: 1 });
    setShowModelAnswer(false);
    setAiFeedback(null);
    setAiError('');
    setOralRubricScores(Object.fromEntries(exam.oralQuestions.map((q) => [q.id, 1.5])));
    setShowOralSamples({});
    setRecordedAudioUrls({});
    setMicError('');
    setLatestAttempt(null);
    setStep('part1');
  };

  const formatTimer = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handlePlayExamAudio = (passageId: string, transcript: string) => {
    if (playingPassageId === passageId) {
      stopSpeaking();
      setPlayingPassageId(null);
      return;
    }
    const used = audioPlayCounts[passageId] ?? 0;
    if (used >= 2) return;

    setAudioPlayCounts((prev) => ({ ...prev, [passageId]: used + 1 }));
    setPlayingPassageId(passageId);
    speakPtBr(
      transcript,
      speechSpeed,
      () => setPlayingPassageId(null),
      () => setPlayingPassageId(passageId)
    );
  };

  const handleRequestAiCorrection = async () => {
    if (!activeExam) return;
    if (writingText.trim().length < 20) {
      setAiError(t.exam.aiMinCharsError);
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiFeedback(null);
    try {
      const resp = await fetch('/api/correct-writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: writingText,
          promptTitle: activeExam.writingTask.title,
          promptInstructions: activeExam.writingTask.promptPt,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAiError(data.error || t.exam.aiOfflineError);
      } else {
        setAiFeedback(data as AiWritingFeedback);
      }
    } catch {
      setAiError(t.exam.aiOfflineError);
    } finally {
      setAiLoading(false);
    }
  };

  const handleToggleOralRecording = async (qId: string) => {
    if (recordingQId === qId) {
      mediaRecorderRef.current?.stop();
      setRecordingQId(null);
      return;
    }

    if (!isMediaRecorderSupported()) {
      setMicError(t.exam.micUnsupported);
      return;
    }

    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrls((prev) => {
          if (prev[qId]) URL.revokeObjectURL(prev[qId]);
          return { ...prev, [qId]: url };
        });
        stream.getTracks().forEach((tr) => tr.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingQId(qId);
    } catch {
      setMicError(t.exam.micDenied);
    }
  };

  const handleFinishExam = () => {
    if (!activeExam) return;
    stopSpeaking();

    let listeningCorrect = 0;
    const wrongAnswers: ExamAttemptRecord['wrongAnswers'] = [];

    for (const q of activeExam.listeningQuestions) {
      const chosenIdx = listeningAnswers[q.id];
      if (chosenIdx === q.correctIndex) {
        listeningCorrect += 1;
      } else {
        wrongAnswers.push({
          part: 'Auditiva',
          questionPt: q.questionPt,
          chosen: chosenIdx !== undefined ? q.options[chosenIdx] : t.exam.unanswered,
          correct: q.options[q.correctIndex],
          explanationDarijaAr: q.explanationDarijaAr,
          explanationDarijaLat: q.explanationDarijaLat,
        });
      }
    }

    let readingCorrect = 0;
    for (const q of activeExam.readingQuestions) {
      const chosenIdx = readingAnswers[q.id];
      if (chosenIdx === q.correctIndex) {
        readingCorrect += 1;
      } else {
        wrongAnswers.push({
          part: 'Leitora',
          questionPt: q.questionPt,
          chosen: chosenIdx !== undefined ? q.options[chosenIdx] : t.exam.unanswered,
          correct: q.options[q.correctIndex],
          explanationDarijaAr: q.explanationDarijaAr,
          explanationDarijaLat: q.explanationDarijaLat,
        });
      }
    }

    const listeningScore = (listeningCorrect / activeExam.listeningQuestions.length) * 10;
    const readingScore = (readingCorrect / activeExam.readingQuestions.length) * 10;

    const rubricWritingTotal = Object.values(writingRubricScores).reduce((sum, v) => sum + v, 0);
    const writingScore = aiFeedback ? aiFeedback.scoreOutOf10 : rubricWritingTotal;

    const oralScore = Object.values(oralRubricScores).reduce((sum, v) => sum + v, 0);

    const summary = calculateExamResult(listeningScore, readingScore, writingScore, oralScore);

    const record: ExamAttemptRecord = {
      id: `att-${Date.now()}`,
      examId: activeExam.id,
      examTitle: activeExam.title,
      completedAt: new Date().toISOString(),
      listeningScore: summary.listeningScore,
      readingScore: summary.readingScore,
      writingScore: summary.writingScore,
      oralScore: summary.oralScore,
      totalScore: summary.totalScore,
      passed: summary.passed,
      writingText,
      wrongAnswers,
    };

    setLatestAttempt(record);
    onSaveAttempt(record);
    setStep('results');
  };

  // HUB SCREEN
  if (step === 'hub' || !activeExam) {
    return (
      <div className="space-y-6">
        {/* Top Mode Switcher: Celpe-Bras & Naturalization Prep vs Full MEC Mock Exams */}
        <div className="inline-flex flex-wrap gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-2xl w-full sm:w-auto">
          <button
            type="button"
            data-testid="exam-mode-prep"
            onClick={() => {
              stopSpeaking();
              setHubView('prep');
            }}
            className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              hubView === 'prep'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {prepStrings.topSwitcher.prepTab}
          </button>
          <button
            type="button"
            data-testid="exam-mode-mec"
            onClick={() => {
              stopSpeaking();
              setHubView('mec');
            }}
            className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              hubView === 'mec'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {prepStrings.topSwitcher.mecTab}
          </button>
        </div>

        {hubView === 'prep' ? (
          <ExamPrepSection
            profile={profile}
            uiLang={uiLang}
            speechSpeed={speechSpeed}
            onSpeechSpeedChange={onSpeechSpeedChange}
            onSaveOralResult={onSaveOralResult}
            onSaveMiniTaskResult={onSaveMiniTaskResult}
            onLogWeakSpot={onLogWeakSpot}
          />
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-emerald-700">{t.exam.kicker}</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{t.exam.title}</h1>
              <p className="text-sm text-slate-600 mt-1">{t.exam.subtitle}</p>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MEC_MOCK_EXAMS.map((exam) => {
            const pastForExam = profile.examHistory.filter((h) => h.examId === exam.id);
            const best = pastForExam.reduce((acc, h) => Math.max(acc, h.totalScore), 0);

            return (
              <article
                key={exam.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-emerald-700">{exam.code}</p>
                  <h2 className="text-xl font-bold text-slate-900">{exam.title}</h2>
                  <p className="text-sm text-slate-600">{exam.subtitle}</p>

                  <ul className="pt-2 space-y-1.5 text-xs text-slate-700 border-t border-slate-100">
                    {t.exam.partsSummary.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {pastForExam.length > 0
                      ? t.exam.bestScore(best, best >= 24)
                      : t.exam.notTakenYet}
                  </div>
                  <button
                    type="button"
                    onClick={() => startExam(exam)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap"
                  >
                    <span>{t.exam.startMock}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Attempt History */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t.exam.historyTitle(profile.examHistory.length)}
          </h2>
          {profile.examHistory.length === 0 ? (
            <p className="text-sm text-slate-500">{t.exam.noHistory(profile.name)}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2 pr-4">{t.exam.colExam}</th>
                    <th className="py-2 px-3">{t.exam.colListening}</th>
                    <th className="py-2 px-3">{t.exam.colReading}</th>
                    <th className="py-2 px-3">{t.exam.colWriting}</th>
                    <th className="py-2 px-3">{t.exam.colOral}</th>
                    <th className="py-2 px-3">{t.exam.colTotal}</th>
                    <th className="py-2 pl-3 text-right">{t.exam.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {profile.examHistory.map((att) => (
                    <tr key={att.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        <div>{att.examTitle}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(att.completedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-3">{att.listeningScore}/10</td>
                      <td className="py-3 px-3">{att.readingScore}/10</td>
                      <td className="py-3 px-3">{att.writingScore}/10</td>
                      <td className="py-3 px-3">{att.oralScore}/10</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{att.totalScore}/40</td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`text-xs font-bold ${
                            att.passed ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {att.passed ? t.exam.statusPass : t.exam.statusFail}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
          </div>
        )}
      </div>
    );
  }

  // RESULTS SCREEN
  if (step === 'results' && latestAttempt) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <section
          className={`bg-white border rounded-2xl p-6 sm:p-8 space-y-5 ${
            latestAttempt.passed ? 'border-emerald-300' : 'border-rose-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  latestAttempt.passed ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {latestAttempt.passed ? (
                  <>
                    <Award className="w-5 h-5" />
                    <span>{t.exam.resultsPassedBanner}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" />
                    <span>{t.exam.resultsFailedBanner}</span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {latestAttempt.examTitle}
              </h1>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-4xl font-extrabold text-slate-900 tabular-nums">
                {latestAttempt.totalScore}
                <span className="text-lg font-medium text-slate-500"> / 40</span>
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {Math.round((latestAttempt.totalScore / 40) * 100)}% ({t.exam.minScoreNote})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 tabular-nums">
            {[
              { label: t.exam.colListening, score: latestAttempt.listeningScore },
              { label: t.exam.colReading, score: latestAttempt.readingScore },
              { label: t.exam.colWriting, score: latestAttempt.writingScore },
              { label: t.exam.colOral, score: latestAttempt.oralScore },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{item.score} / 10</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep('hub')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              {t.exam.backToExams}
            </button>
            <button
              type="button"
              onClick={() => startExam(activeExam)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.exam.retakeExam}</span>
            </button>
          </div>
        </section>

        {/* Review of Missed Questions */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t.exam.wrongAnswersTitle(latestAttempt.wrongAnswers.length)}
          </h2>
          {latestAttempt.wrongAnswers.length === 0 ? (
            <p className="text-sm text-emerald-700 font-medium">{t.exam.allCorrectCongrats}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {latestAttempt.wrongAnswers.map((w, idx) => (
                <div key={idx} className="py-4 space-y-2">
                  <p className="text-xs font-semibold text-rose-700">
                    {t.exam.partLabel}{' '}
                    {w.part === 'Auditiva' ? t.exam.colListening : t.exam.colReading}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{w.questionPt}</p>
                  <div className="text-xs space-y-1">
                    <p className="text-rose-700">
                      {t.exam.yourChoice} {w.chosen}
                    </p>
                    <p className="text-emerald-700 font-semibold">
                      {t.exam.correctChoice} {w.correct}
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
                    <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right leading-relaxed">
                      {w.explanationDarijaAr}
                    </p>
                    <p className="text-slate-700">{w.explanationDarijaLat}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ACTIVE EXAM RUNNER (Parts 1–4)
  const wordsWritten = countWords(writingText);
  const rubricWritingSum = Object.values(writingRubricScores).reduce((a, b) => a + b, 0);
  const rubricOralSum = Object.values(oralRubricScores).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Exam Runner Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{activeExam.code}</p>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">{activeExam.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold tabular-nums">
            <Clock className="w-4 h-4" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setStep('hub');
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            {t.exam.exit}
          </button>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
        {[
          { id: 'part1' as const, label: t.exam.step1 },
          { id: 'part2' as const, label: t.exam.step2 },
          { id: 'part3' as const, label: t.exam.step3 },
          { id: 'part4' as const, label: t.exam.step4 },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setStep(p.id)}
            className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate ${
              step === p.id
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* PART 1: LISTENING */}
      {step === 'part1' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t.exam.part1Title}</h2>
                <p className="text-xs text-slate-600">{t.exam.part1Hint}</p>
              </div>
              <button
                type="button"
                onClick={() => onSpeechSpeedChange(speechSpeed === 1.0 ? 0.75 : 1.0)}
                className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap"
              >
                {speechSpeed === 1.0 ? t.speedNormal : t.speedSlow}
              </button>
            </div>

            {activeExam.listeningPassages.map((passage) => {
              const playsUsed = audioPlayCounts[passage.id] ?? 0;
              const isPlaying = playingPassageId === passage.id;
              const exhausted = playsUsed >= 2 && !isPlaying;

              return (
                <div key={passage.id} className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {passage.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">{passage.context}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        {t.exam.playsUsed(playsUsed)}
                      </span>
                      <button
                        type="button"
                        disabled={exhausted}
                        onClick={() => handlePlayExamAudio(passage.id, passage.transcriptPt)}
                        className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                          isPlaying
                            ? 'bg-rose-600 text-white'
                            : exhausted
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {isPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span>
                          {isPlaying ? t.stop : exhausted ? t.exam.limitReached : t.exam.playAudio}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Questions */}
                  <div className="space-y-4">
                    {activeExam.listeningQuestions
                      .filter((q) => q.passageId === passage.id)
                      .map((q, idx) => (
                        <div key={q.id} className="space-y-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {idx + 1}. {q.questionPt}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => {
                              const selected = listeningAnswers[q.id] === optIdx;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setListeningAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className={`text-left min-h-[42px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                                    selected
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep('part2')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              <span>{t.exam.nextPart2}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PART 2: READING */}
      {step === 'part2' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.exam.part2Title}</h2>
              <p className="text-xs text-slate-600">{t.exam.part2Hint}</p>
            </div>

            {activeExam.readingPassages.map((passage) => (
              <div key={passage.id} className="space-y-4 pt-4 border-t border-slate-100">
                <article className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-900">{passage.title}</span>
                    <span>{passage.sourceType}</span>
                  </div>
                  <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                    {passage.contentPt}
                  </p>
                </article>

                <div className="space-y-4">
                  {activeExam.readingQuestions
                    .filter((q) => q.passageId === passage.id)
                    .map((q, idx) => (
                      <div key={q.id} className="space-y-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {idx + 1}. {q.questionPt}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = readingAnswers[q.id] === optIdx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setReadingAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left min-h-[42px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                                  selected
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('part1')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.exam.backPart1}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep('part3')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              <span>{t.exam.nextPart3}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PART 3: WRITING */}
      {step === 'part3' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.exam.part3Title}</h2>
              <p className="text-sm font-semibold text-emerald-700 mt-1">
                {activeExam.writingTask.title}
              </p>
              <p className="text-sm text-slate-800 mt-2 leading-relaxed">
                {activeExam.writingTask.promptPt}
              </p>
              <div className="mt-3 bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
                <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right leading-relaxed">
                  {activeExam.writingTask.promptDarijaAr}
                </p>
                <p className="text-slate-600">{activeExam.writingTask.promptDarijaLat}</p>
              </div>
            </div>

            {/* Editor + Live Word Counter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="exam-writing-textarea" className="font-semibold text-slate-700">
                  {t.exam.yourEssayLabel}
                </label>
                <span
                  className={`font-bold tabular-nums ${
                    wordsWritten >= activeExam.writingTask.minWords &&
                    wordsWritten <= activeExam.writingTask.maxWords
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {t.exam.wordCount(
                    wordsWritten,
                    activeExam.writingTask.minWords,
                    activeExam.writingTask.maxWords
                  )}
                </span>
              </div>
              <textarea
                id="exam-writing-textarea"
                rows={8}
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
                placeholder={t.exam.essayPlaceholder}
                className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 leading-relaxed focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {/* Guided Checklist */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">{t.exam.checklistTitle}</h3>
              <div className="space-y-1.5">
                {activeExam.writingTask.checklist.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedChecklist[idx])}
                      onChange={(e) =>
                        setCheckedChecklist((prev) => ({ ...prev, [idx]: e.target.checked }))
                      }
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Model Answer + Optional AI Tutor */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModelAnswer((v) => !v)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <FileText className="w-4 h-4" />
                <span>{showModelAnswer ? t.exam.hideModel : t.exam.showModel}</span>
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={handleRequestAiCorrection}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? t.exam.aiCorrectLoading : t.exam.aiCorrectBtn}</span>
              </button>
            </div>

            {showModelAnswer && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
                <p className="text-xs font-bold text-emerald-800">{t.exam.modelAnswerTitle}</p>
                <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  {activeExam.writingTask.modelAnswerPt}
                </p>
              </div>
            )}

            {aiError && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>{aiError}</span>
              </div>
            )}

            {aiFeedback && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-emerald-900">{t.exam.aiFeedbackTitle}</h3>
                  <span className="text-base font-extrabold text-emerald-800 tabular-nums">
                    {aiFeedback.scoreOutOf10}/10
                  </span>
                </div>
                <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right leading-relaxed">
                  {aiFeedback.summaryDarijaAr}
                </p>
                <p className="text-xs text-slate-700">{aiFeedback.summaryDarijaLat}</p>
                <div className="bg-white border border-emerald-200 rounded-lg p-3 text-sm text-slate-900 whitespace-pre-line">
                  <p className="text-xs font-semibold text-emerald-700 mb-1">
                    {t.exam.aiCorrectedVersion}
                  </p>
                  {aiFeedback.correctedText}
                </div>
                {aiFeedback.corrections.length > 0 && (
                  <div className="space-y-2">
                    {aiFeedback.corrections.map((c, i) => (
                      <div
                        key={i}
                        className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1.5"
                      >
                        <p>
                          <span className="line-through text-rose-700">{c.original}</span> →{' '}
                          <strong className="text-emerald-700">{c.corrected}</strong>
                        </p>
                        <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right leading-relaxed">
                          {c.explanationDarijaAr}
                        </p>
                        <p className="text-slate-600">{c.explanationDarijaLat}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Self-Grading Rubric */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">{t.exam.rubricTitle}</h3>
                <span className="text-sm font-bold text-emerald-700 tabular-nums">
                  {aiFeedback ? `${aiFeedback.scoreOutOf10}/10` : `${rubricWritingSum}/10`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeExam.writingTask.rubricCriteria.map((crit) => {
                  const val = writingRubricScores[crit.id] ?? 0;
                  return (
                    <div
                      key={crit.id}
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900">{crit.label}</span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          {val}/{crit.maxPoints}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{crit.description}</p>
                      <input
                        type="range"
                        aria-label={crit.label}
                        min={0}
                        max={crit.maxPoints}
                        step={0.5}
                        value={val}
                        onChange={(e) =>
                          setWritingRubricScores((prev) => ({
                            ...prev,
                            [crit.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-emerald-600"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('part2')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.exam.backPart2}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep('part4')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              <span>{t.exam.nextPart4}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PART 4: ORAL INTERVIEW */}
      {step === 'part4' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t.exam.part4Title}</h2>
                <p className="text-xs text-slate-600">{t.exam.part4Hint}</p>
              </div>
              <span className="text-sm font-bold text-emerald-700 tabular-nums">
                {t.exam.oralSelfScore} {rubricOralSum}/10
              </span>
            </div>

            {micError && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                <span>{micError}</span>
              </div>
            )}

            <div className="space-y-4">
              {activeExam.oralQuestions.map((oq, idx) => {
                const isRec = recordingQId === oq.id;
                const audioUrl = recordedAudioUrls[oq.id];
                const score = oralRubricScores[oq.id] ?? 1.5;

                return (
                  <article
                    key={oq.id}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <p className="text-xs font-semibold text-emerald-700">
                          {t.exam.questionNum(idx + 1, activeExam.oralQuestions.length)}
                        </p>
                        <h3 className="text-base font-bold text-slate-900">
                          “{oq.examinerQuestionPt}”
                        </h3>
                        <p className="text-xs text-slate-500">
                          {t.dashboard.pronunciationLabel} {oq.phonetic}
                        </p>
                        <p dir="rtl" className="font-arabic text-sm text-slate-800 text-right leading-relaxed">
                          {oq.darijaAr}
                        </p>
                        <p className="text-xs text-slate-600">{oq.darijaLat}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakPtBr(oq.examinerQuestionPt, speechSpeed)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-emerald-200 bg-white text-emerald-700 text-xs font-semibold hover:bg-emerald-50 shrink-0 whitespace-nowrap"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{t.exam.listenExaminer}</span>
                      </button>
                    </div>

                    <div className="text-xs text-slate-600">
                      <strong>{t.exam.suggestedPoints}</strong> {oq.suggestedPoints.join(' · ')}
                    </div>

                    {/* Recorder & Playback */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleOralRecording(oq.id)}
                        className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                          isRec
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isRec ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Mic className="w-4 h-4" />
                        )}
                        <span>{isRec ? t.exam.stopRecording : t.exam.recordAnswer}</span>
                      </button>

                      {audioUrl && <audio controls src={audioUrl} className="h-10 max-w-full" />}

                      <button
                        type="button"
                        onClick={() =>
                          setShowOralSamples((prev) => ({ ...prev, [oq.id]: !prev[oq.id] }))
                        }
                        className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{showOralSamples[oq.id] ? t.exam.hideSample : t.exam.showSample}</span>
                      </button>
                    </div>

                    {showOralSamples[oq.id] && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-950">
                        <strong>{t.exam.sampleAnswerLabel}</strong> “{oq.sampleAnswerPt}”
                      </div>
                    )}

                    {/* Rubric Slider (0–2 pts) */}
                    <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label
                        htmlFor={`oral-score-${oq.id}`}
                        className="text-xs font-semibold text-slate-700"
                      >
                        {t.exam.selfScorePrompt}{' '}
                        <strong className="text-emerald-700 tabular-nums">{score} / 2 pts</strong>
                      </label>
                      <input
                        id={`oral-score-${oq.id}`}
                        type="range"
                        min={0}
                        max={2}
                        step={0.5}
                        value={score}
                        onChange={(e) =>
                          setOralRubricScores((prev) => ({
                            ...prev,
                            [oq.id]: Number(e.target.value),
                          }))
                        }
                        className="sm:w-48 accent-emerald-600"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('part3')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.exam.backPart3}</span>
            </button>
            <button
              type="button"
              onClick={handleFinishExam}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.exam.finishExam}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
