import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookOpen,
  Play,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { DisplayOptions, UiLanguage } from '../types';
import { TOP_25_BRAZILIAN_VERBS, VERB_DRILL_PROMPTS, type BrazilianVerb } from '../data/verbs';
import { getExtraStrings } from '../utils/i18nExtra';
import { normalizePtText } from '../utils/scoring';
import { AudioButton } from './AudioButton';
import type { SpeechRate } from '../utils/speech';

interface VerbsHubProps {
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  displayOptions: DisplayOptions;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onCompleteVerbDrill: () => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
  }) => void;
}

export function VerbsHub({
  uiLang,
  speechSpeed,
  displayOptions,
  onSpeechSpeedChange,
  onCompleteVerbDrill,
  onLogWeakSpot,
}: VerbsHubProps) {
  const [subView, setSubView] = useState<'reference' | 'drill'>('reference');
  const [search, setSearch] = useState('');
  const [selectedVerbId, setSelectedVerbId] = useState<string>(TOP_25_BRAZILIAN_VERBS[0].id);

  // 2-Minute Verb Drill state
  const [drillRunning, setDrillRunning] = useState(false);
  const [drillFinished, setDrillFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState('');
  const [drillFeedback, setDrillFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [drillCorrect, setDrillCorrect] = useState(0);
  const [drillAttempted, setDrillAttempted] = useState(0);

  const ext = getExtraStrings(uiLang);

  const filteredVerbs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TOP_25_BRAZILIAN_VERBS;
    return TOP_25_BRAZILIAN_VERBS.filter(
      (v) =>
        v.infinitive.toLowerCase().includes(q) ||
        v.meaningEn.toLowerCase().includes(q) ||
        v.meaningFr.toLowerCase().includes(q) ||
        v.darijaLat.toLowerCase().includes(q) ||
        v.darijaAr.includes(q)
    );
  }, [search]);

  const activeVerb: BrazilianVerb =
    filteredVerbs.find((v) => v.id === selectedVerbId) ??
    filteredVerbs[0] ??
    TOP_25_BRAZILIAN_VERBS[0];

  useEffect(() => {
    if (!drillRunning || drillFinished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setDrillRunning(false);
          setDrillFinished(true);
          onCompleteVerbDrill();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [drillRunning, drillFinished]);

  const currentPrompt = VERB_DRILL_PROMPTS[drillIdx % VERB_DRILL_PROMPTS.length];

  const handleStartDrill = () => {
    setSecondsLeft(120);
    setDrillIdx(0);
    setDrillInput('');
    setDrillFeedback('idle');
    setDrillCorrect(0);
    setDrillAttempted(0);
    setDrillFinished(false);
    setDrillRunning(true);
  };

  const handleCheckDrill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drillInput.trim() || drillFeedback !== 'idle') return;
    const ok = normalizePtText(drillInput) === normalizePtText(currentPrompt.answer);
    setDrillAttempted((n) => n + 1);
    if (ok) {
      setDrillCorrect((n) => n + 1);
      setDrillFeedback('correct');
    } else {
      setDrillFeedback('wrong');
      onLogWeakSpot({
        source: 'verb',
        promptPt: `${currentPrompt.sentenceBefore}___${currentPrompt.sentenceAfter} (${currentPrompt.verbInfinitive})`,
        expectedPt: currentPrompt.fullPt,
        explanation:
          uiLang === 'fr'
            ? currentPrompt.hintFr
            : uiLang === 'darija'
            ? currentPrompt.hintDarijaLat
            : currentPrompt.hintEn,
        darijaAr: currentPrompt.hintDarijaAr,
        darijaLat: currentPrompt.hintDarijaLat,
      });
    }
  };

  const handleNextDrillPrompt = () => {
    setDrillIdx((i) => i + 1);
    setDrillInput('');
    setDrillFeedback('idle');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const getVerbMeaning = (v: BrazilianVerb) => {
    if (uiLang === 'fr') return v.meaningFr;
    if (uiLang === 'darija') return v.darijaLat;
    if (uiLang === 'pt') return `${v.meaningEn} · ${v.darijaLat}`;
    return v.meaningEn;
  };

  const getVerbExampleTranslation = (v: BrazilianVerb) => {
    if (uiLang === 'fr') return v.exampleFr;
    if (uiLang === 'darija') return v.exampleDarijaLat;
    return v.exampleEn;
  };

  const cleanSpokenForm = (form: string) => form.replace(/\s*\([^)]*\)/g, '').trim();

  const pronounRows: Array<{ label: string; key: 'eu' | 'voce' | 'aGente' | 'elesElas' }> = [
    { label: 'eu', key: 'eu' },
    { label: 'você', key: 'voce' },
    { label: 'a gente', key: 'aGente' },
    { label: 'eles / elas', key: 'elesElas' },
  ];

  return (
    <div className="space-y-5">
      {/* Header & Mode Switch */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">{ext.verbs.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{ext.verbs.subtitle}</p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setSubView('reference')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                subView === 'reference'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{ext.verbs.referenceMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('drill')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                subView === 'drill'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{ext.verbs.drillMode}</span>
            </button>
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{ext.verbs.noTuVosNote}</span>
        </div>
      </div>

      {/* VIEW 1: TOP 25 REFERENCE */}
      {subView === 'reference' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Searchable 25-verb selector list */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={ext.verbs.searchPlaceholder}
                aria-label={ext.verbs.searchPlaceholder}
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5 max-h-[440px] overflow-y-auto pr-0.5">
              {filteredVerbs.map((verb, idx) => {
                const active = verb.id === activeVerb.id;
                return (
                  <button
                    key={verb.id}
                    type="button"
                    onClick={() => setSelectedVerbId(verb.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold">{verb.infinitive}</span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {getVerbMeaning(verb)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Verb Conjugation Table (Present, Simple Past, Near Future) */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {activeVerb.infinitive}
                </h3>
                {displayOptions.showMeaningEnFr && (
                  <p className="text-sm font-medium text-slate-700">{getVerbMeaning(activeVerb)}</p>
                )}
                {displayOptions.showPhonetics && (
                  <p className="text-xs text-slate-500 italic">{activeVerb.phonetic}</p>
                )}
                {displayOptions.showDarijaAr && (
                  <p dir="rtl" className="font-arabic text-base text-slate-800 text-left">
                    {activeVerb.darijaAr}
                  </p>
                )}
                {displayOptions.showDarijaLat && (
                  <p className="text-xs text-slate-500">{activeVerb.darijaLat}</p>
                )}
              </div>

              <AudioButton
                text={activeVerb.infinitive.replace(/\s*\([^)]*\)/g, '')}
                rate={speechSpeed}
                onRateChange={onSpeechSpeedChange}
                uiLang={uiLang}
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-3">{ext.verbs.pronounHeader}</th>
                    <th className="py-2.5 px-3">{ext.verbs.present}</th>
                    <th className="py-2.5 px-3">{ext.verbs.past}</th>
                    <th className="py-2.5 px-3">{ext.verbs.nearFuture}</th>
                    <th className="py-2.5 px-3 text-right">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pronounRows.map((row) => {
                    const spokenPronoun = row.key === 'elesElas' ? 'eles' : row.label;
                    const rowSentence = `${spokenPronoun} ${cleanSpokenForm(activeVerb.present[row.key])}, ${spokenPronoun} ${cleanSpokenForm(activeVerb.past[row.key])}, ${spokenPronoun} ${cleanSpokenForm(activeVerb.nearFuture[row.key])}`;
                    return (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-bold text-emerald-800 whitespace-nowrap">
                          {row.label}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {activeVerb.present[row.key]}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {activeVerb.past[row.key]}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700">
                          {activeVerb.nearFuture[row.key]}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <AudioButton
                            text={rowSentence}
                            rate={speechSpeed}
                            uiLang={uiLang}
                            showSpeedToggle={false}
                            compact
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Real Brazilian Example */}
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    {ext.verbs.exampleLabel}
                  </p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    “{activeVerb.examplePt}”
                  </p>
                </div>
                <AudioButton
                  text={activeVerb.examplePt}
                  rate={speechSpeed}
                  uiLang={uiLang}
                  showSpeedToggle={false}
                  compact
                />
              </div>
              {displayOptions.showMeaningEnFr && (
                <p className="text-xs sm:text-sm text-slate-700">
                  {getVerbExampleTranslation(activeVerb)}
                </p>
              )}
              {displayOptions.showDarijaAr && (
                <p dir="rtl" className="font-arabic text-sm text-slate-800 text-right">
                  {activeVerb.exampleDarijaAr}
                </p>
              )}
              {displayOptions.showDarijaLat && (
                <p className="text-xs text-slate-500">{activeVerb.exampleDarijaLat}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: 2-MINUTE VERB FILL-IN-THE-BLANK DRILL */}
      {subView === 'drill' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          {!drillRunning && !drillFinished && (
            <div className="text-center py-6 space-y-4 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <Timer className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900">{ext.verbs.drillTitle}</h3>
                <p className="text-sm text-slate-600">{ext.verbs.drillSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={handleStartDrill}
                className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{ext.verbs.startDrill}</span>
              </button>
            </div>
          )}

          {drillRunning && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold tabular-nums">
                  <Timer className="w-4 h-4" />
                  <span>
                    {ext.verbs.timeLeft}: {formatTimer(secondsLeft)}
                  </span>
                </span>
                <span className="text-sm font-bold text-emerald-700 tabular-nums">
                  {ext.verbs.scoreLabel}: {drillCorrect}/{drillAttempted}
                </span>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 space-y-3">
                <p className="text-xs font-semibold text-emerald-700">
                  {uiLang === 'fr'
                    ? currentPrompt.hintFr
                    : uiLang === 'darija'
                    ? currentPrompt.hintDarijaLat
                    : currentPrompt.hintEn}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
                  {currentPrompt.sentenceBefore}
                  <span className="inline-block min-w-[90px] border-b-2 border-emerald-600 text-emerald-700 px-1.5 text-center">
                    {drillInput || '___'}
                  </span>
                  {currentPrompt.sentenceAfter}
                </p>
                {displayOptions.showDarijaAr && (
                  <p dir="rtl" className="font-arabic text-sm text-slate-700 text-right">
                    {currentPrompt.hintDarijaAr}
                  </p>
                )}
              </div>

              <form onSubmit={handleCheckDrill} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  autoFocus
                  disabled={drillFeedback !== 'idle'}
                  value={drillInput}
                  onChange={(e) => setDrillInput(e.target.value)}
                  placeholder={currentPrompt.verbInfinitive}
                  className="flex-1 min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-base text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                {drillFeedback === 'idle' ? (
                  <button
                    type="submit"
                    disabled={!drillInput.trim()}
                    className="min-h-[46px] px-6 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-45"
                  >
                    {ext.verbs.checkAnswer}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextDrillPrompt}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-6 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
                  >
                    <span>{ext.verbs.nextBlank}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </form>

              {drillFeedback !== 'idle' && (
                <div
                  className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    drillFeedback === 'correct'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {drillFeedback === 'correct' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                    <span>
                      {drillFeedback === 'correct'
                        ? ext.verbs.correctFeedback
                        : ext.verbs.wrongFeedback(currentPrompt.answer)}
                    </span>
                  </div>
                  <AudioButton
                    text={currentPrompt.fullPt}
                    rate={speechSpeed}
                    uiLang={uiLang}
                    showSpeedToggle={false}
                    compact
                  />
                </div>
              )}
            </div>
          )}

          {drillFinished && (
            <div className="text-center py-6 space-y-4 max-w-lg mx-auto">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900">
                  {ext.verbs.drillFinishedTitle}
                </h3>
                <p className="text-sm text-slate-600">
                  {ext.verbs.drillFinishedSummary(drillCorrect, drillAttempted)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartDrill}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{ext.verbs.playAgain}</span>
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
