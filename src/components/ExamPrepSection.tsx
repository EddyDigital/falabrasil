import { useState } from 'react';
import { Award, CheckCircle2, FileEdit, Mic } from 'lucide-react';
import type {
  MiniTaskEvaluation,
  OralInterviewEvaluation,
  UiLanguage,
  UserProfile,
} from '../types';
import { CELPE_BRAS_MINI_TASKS } from '../data/examPrepData';
import { getExamPrepStrings } from '../utils/examPrepI18n';
import type { SpeechRate } from '../utils/speech';
import { OralInterviewPrep } from './OralInterviewPrep';
import { CelpeBrasTasksPrep } from './CelpeBrasTasksPrep';

interface ExamPrepSectionProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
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

type PrepSubMode = 'oral' | 'tasks';

export function ExamPrepSection({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onSaveOralResult,
  onSaveMiniTaskResult,
  onLogWeakSpot,
}: ExamPrepSectionProps) {
  const s = getExamPrepStrings(uiLang);
  const [subMode, setSubMode] = useState<PrepSubMode>('oral');

  const bestBand = profile.examPrep?.bestOralBand ?? null;
  const completedTasksCount = profile.examPrep?.completedTaskIds?.length ?? 0;
  const totalTasks = CELPE_BRAS_MINI_TASKS.length;

  return (
    <div className="space-y-6">
      {/* Exam Prep Progress Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-700">{s.topSwitcher.kicker}</p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{s.topSwitcher.title}</h2>
          <p className="text-sm text-slate-600 max-w-2xl">{s.topSwitcher.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2">
            <p className="text-[11px] font-medium text-slate-500">{s.topSwitcher.bestBandLabel}</p>
            <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <Award className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{bestBand ?? s.topSwitcher.notEvaluatedYet}</span>
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2">
            <p className="text-[11px] font-medium text-slate-500">Celpe-Bras</p>
            <p
              data-testid="exam-prep-tasks-counter"
              className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5 tabular-nums"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{s.topSwitcher.tasksCompletedLabel(completedTasksCount, totalTasks)}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Mode A / Sub-Mode B Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          data-testid="prep-submode-oral"
          onClick={() => setSubMode('oral')}
          className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
            subMode === 'oral'
              ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500/30'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              subMode === 'oral' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Mic className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-bold text-slate-900">{s.subModes.oralTitle}</p>
            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{s.subModes.oralDesc}</p>
          </div>
        </button>

        <button
          type="button"
          data-testid="prep-submode-tasks"
          onClick={() => setSubMode('tasks')}
          className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
            subMode === 'tasks'
              ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500/30'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              subMode === 'tasks' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <FileEdit className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-bold text-slate-900">{s.subModes.tasksTitle}</p>
            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{s.subModes.tasksDesc}</p>
          </div>
        </button>
      </div>

      {subMode === 'oral' ? (
        <OralInterviewPrep
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onSaveOralResult={onSaveOralResult}
          onLogWeakSpot={onLogWeakSpot}
        />
      ) : (
        <CelpeBrasTasksPrep
          profile={profile}
          uiLang={uiLang}
          speechSpeed={speechSpeed}
          onSpeechSpeedChange={onSpeechSpeedChange}
          onSaveMiniTaskResult={onSaveMiniTaskResult}
          onLogWeakSpot={onLogWeakSpot}
        />
      )}
    </div>
  );
}
