import { AlertTriangle, Smartphone, Download, Flame, BookOpen, Award, User } from 'lucide-react';
import type { UiLanguage } from '../types';
import type { SyncSummary } from '../utils/progressSync';
import { getSyncStrings } from '../utils/syncI18n';

interface SyncConflictModalProps {
  uiLang: UiLanguage;
  localSummary: SyncSummary;
  incomingSummary: SyncSummary;
  onKeepLocal: () => void;
  onLoadIncoming: () => void;
}

export function SyncConflictModal({
  uiLang,
  localSummary,
  incomingSummary,
  onKeepLocal,
  onLoadIncoming,
}: SyncConflictModalProps) {
  const s = getSyncStrings(uiLang).conflict;

  const renderCard = (
    title: string,
    summary: SyncSummary,
    variant: 'local' | 'incoming'
  ) => (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        variant === 'incoming'
          ? 'bg-emerald-50/60 border-emerald-200'
          : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex items-center gap-2">
        {variant === 'local' ? (
          <Smartphone className="w-4 h-4 text-slate-600 shrink-0" />
        ) : (
          <Download className="w-4 h-4 text-emerald-700 shrink-0" />
        )}
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">{title}</h3>
      </div>

      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="inline-flex items-center gap-1.5 text-slate-600 text-xs">
            <User className="w-3.5 h-3.5" />
            <span>{s.nameLabel}</span>
          </dt>
          <dd className="font-bold text-slate-900 truncate max-w-[140px]">{summary.name}</dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="inline-flex items-center gap-1.5 text-slate-600 text-xs">
            <Award className="w-3.5 h-3.5" />
            <span>{s.xpLabel}</span>
          </dt>
          <dd className="font-bold text-slate-900 tabular-nums">{summary.xp} XP</dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="inline-flex items-center gap-1.5 text-slate-600 text-xs">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{s.lessonsLabel}</span>
          </dt>
          <dd className="font-bold text-slate-900 tabular-nums">
            {summary.completedLessons}/12
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="inline-flex items-center gap-1.5 text-slate-600 text-xs">
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>{s.streakLabel}</span>
          </dt>
          <dd className="font-bold text-slate-900 tabular-nums">
            {summary.streakDays} {s.daysUnit}
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-conflict-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5 my-auto">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 id="sync-conflict-title" className="text-lg font-extrabold text-slate-900">
              {s.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {renderCard(s.thisDevice, localSummary, 'local')}
          {renderCard(s.incomingCode, incomingSummary, 'incoming')}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onKeepLocal}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            {s.keepThisDevice}
          </button>
          <button
            type="button"
            onClick={onLoadIncoming}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
          >
            {s.loadIncoming}
          </button>
        </div>
      </div>
    </div>
  );
}
