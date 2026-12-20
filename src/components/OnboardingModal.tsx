import { useState } from 'react';
import { ArrowRight, Check, KeyRound, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import type { DailyGoalMinutes, UiLanguage } from '../types';
import { UI_LANGUAGE_OPTIONS } from '../utils/i18n';
import { getSyncStrings } from '../utils/syncI18n';
import { decodeProgressSyncCode, type CompactSyncPayload } from '../utils/progressSync';

interface OnboardingModalProps {
  uiLang: UiLanguage;
  onChangeUiLanguage: (lang: UiLanguage) => void;
  onCompleteOnboarding: (name: string, uiLang: UiLanguage, dailyGoalMinutes: DailyGoalMinutes) => void;
  onRestoreFromPayload: (payload: CompactSyncPayload) => void;
}

const GOAL_OPTIONS: DailyGoalMinutes[] = [10, 15, 30];

export function OnboardingModal({
  uiLang,
  onChangeUiLanguage,
  onCompleteOnboarding,
  onRestoreFromPayload,
}: OnboardingModalProps) {
  const [mode, setMode] = useState<'setup' | 'restore'>('setup');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<DailyGoalMinutes>(15);
  const [nameError, setNameError] = useState<string | null>(null);

  const [restoreInput, setRestoreInput] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const strings = getSyncStrings(uiLang);
  const s = strings.onboarding;

  const handleSubmitSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setNameError(s.nameRequiredError);
      return;
    }
    setNameError(null);
    onCompleteOnboarding(cleaned.slice(0, 40), uiLang, goal);
  };

  const handleSubmitRestore = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeProgressSyncCode(restoreInput);
    if (!decoded.ok) {
      setRestoreError(strings.toasts.errors[decoded.errorCode]);
      return;
    }
    setRestoreError(null);
    onRestoreFromPayload(decoded.payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 my-auto space-y-6">
        {/* Top brand & language bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-lg font-extrabold tracking-tight text-emerald-700">
              FalaBrasil
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{s.badge}</span>
            </span>
          </div>

          <div className="space-y-1">
            <h1 id="onboarding-title" className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {mode === 'setup' ? s.title : s.restoreTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {mode === 'setup' ? s.subtitle : s.restoreHint}
            </p>
          </div>
        </div>

        {/* UI Language Picker — Always visible so friends can pick their language right away */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            {s.languageLabel}
          </label>
          <div
            role="group"
            aria-label={s.languageLabel}
            className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200"
          >
            {UI_LANGUAGE_OPTIONS.map((opt) => {
              const active = uiLang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeUiLanguage(opt.id)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {mode === 'setup' ? (
          <form onSubmit={handleSubmitSetup} className="space-y-5">
            {/* First Name */}
            <div className="space-y-1.5">
              <label htmlFor="onboarding-name" className="block text-xs font-semibold text-slate-700">
                {s.nameLabel}
              </label>
              <input
                id="onboarding-name"
                type="text"
                autoFocus
                maxLength={40}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder={s.namePlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
              {nameError && (
                <p className="text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{nameError}</span>
                </p>
              )}
            </div>

            {/* Daily Goal */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700">{s.goalLabel}</span>
              <div className="grid grid-cols-3 gap-2.5">
                {GOAL_OPTIONS.map((min) => {
                  const selected = goal === min;
                  return (
                    <button
                      key={min}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setGoal(min)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 ring-1 ring-emerald-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold text-slate-900">{min} min</span>
                        {selected && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{s.goalHint[min]}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                <span>{s.startBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setRestoreError(null);
                  setMode('restore');
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{s.alreadyHaveCodeBtn}</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitRestore} className="space-y-4">
            <div className="space-y-1.5">
              <textarea
                rows={3}
                dir="ltr"
                value={restoreInput}
                onChange={(e) => {
                  setRestoreInput(e.target.value);
                  if (restoreError) setRestoreError(null);
                }}
                placeholder={s.restorePlaceholder}
                aria-label={s.restoreTitle}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              {restoreError && (
                <p className="text-xs text-rose-700 flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{restoreError}</span>
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>{s.restoreBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('setup')}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{s.backToSetupBtn}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
