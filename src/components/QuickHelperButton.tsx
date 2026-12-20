import { useRef, useState } from 'react';
import {
  HelpCircle,
  X,
  Mic,
  MicOff,
  Send,
  BookmarkPlus,
  Check,
  Loader2,
  Languages,
} from 'lucide-react';
import type {
  FlashcardItem,
  QuickHelperResult,
  UiLanguage,
  VoiceGender,
} from '../types';
import { resolveOfflineQuickHelper } from '../data/converseData';
import { getExtraStrings } from '../utils/i18nExtra';
import {
  isSpeechRecognitionSupported,
  startPtBrRecognition,
  type SpeechRate,
} from '../utils/speech';
import { AudioButton } from './AudioButton';

interface QuickHelperButtonProps {
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  voiceGender: VoiceGender;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onSaveCard: (card: Omit<FlashcardItem, 'id' | 'isCustom'>) => void;
}

export function QuickHelperButton({
  uiLang,
  speechSpeed,
  voiceGender,
  onUpdateVoiceGender,
  onSaveCard,
}: QuickHelperButtonProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuickHelperResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [listening, setListening] = useState(false);
  const stopRecRef = useRef<(() => void) | null>(null);

  const ext = getExtraStrings(uiLang);
  const micSupported = isSpeechRecognitionSupported();

  const handleSubmit = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q || loading) return;
    if (overrideQuery) setQuery(overrideQuery);
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch('/api/quick-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, uiLang }),
      });

      if (res.ok) {
        const json = await res.json();
        if (!json.offlineFallback && json.naturalPt) {
          setResult({
            naturalPt: json.naturalPt,
            formalPt: json.formalPt,
            phonetic: json.phonetic || '',
            darijaAr: json.darijaAr || '',
            darijaLat: json.darijaLat || '',
            explanation: json.explanation || '',
            frenchBridge: json.frenchBridge || '',
            source: 'ai',
          });
        } else {
          setResult(resolveOfflineQuickHelper(q, uiLang));
        }
      } else {
        setResult(resolveOfflineQuickHelper(q, uiLang));
      }
    } catch {
      setResult(resolveOfflineQuickHelper(q, uiLang));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMic = () => {
    if (listening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setListening(false);
      return;
    }
    setListening(true);
    stopRecRef.current = startPtBrRecognition({
      onTranscript: (transcript) => {
        if (transcript) setQuery(transcript);
      },
      onError: () => setListening(false),
      onEnd: () => {
        setListening(false);
        stopRecRef.current = null;
      },
    });
  };

  const handleSaveToDeck = () => {
    if (!result || saved) return;
    onSaveCard({
      category: 'Survival',
      pt: result.naturalPt,
      phonetic: result.phonetic || result.naturalPt,
      darijaAr: result.darijaAr || query,
      darijaLat: result.darijaLat || query,
      meaningEn: query,
      frenchBridge: result.frenchBridge || undefined,
      examplePt: result.formalPt,
      exampleDarijaAr: result.darijaAr || '',
      exampleDarijaLat: result.darijaLat || '',
    });
    setSaved(true);
  };

  return (
    <>
      {/* Unobtrusive Compact Floating Action Button (cleanly above mobile bottom nav) */}
      <button
        type="button"
        data-testid="quick-helper-fab"
        onClick={() => setOpen(true)}
        aria-label={ext.quickHelper.title}
        className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-slate-900/95 backdrop-blur-xs text-white text-xs font-bold shadow-md shadow-slate-900/15 hover:bg-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 whitespace-nowrap"
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
        <span>{ext.quickHelper.fabLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-helper-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[88vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 id="quick-helper-title" className="text-lg font-bold text-slate-900">
                  {ext.quickHelper.title}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{ext.quickHelper.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopRecRef.current?.();
                  setListening(false);
                  setOpen(false);
                }}
                aria-label="Close"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Speaker Voice Quick Switch inside helper */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                {ext.voice.speakerLabel} (pt-BR):
              </span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                {(['female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={voiceGender === g}
                    onClick={() => onUpdateVoiceGender(g)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      voiceGender === g
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g === 'female' ? ext.voice.female : ext.voice.male}
                  </button>
                ))}
              </div>
            </div>

            {/* Query Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSubmit();
              }}
              className="space-y-2.5"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ext.quickHelper.placeholder}
                  aria-label={ext.quickHelper.placeholder}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                {micSupported && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label="Voice input"
                    className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors ${
                      listening
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-45"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{ext.quickHelper.translating}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{ext.quickHelper.translateBtn}</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Example Chips */}
            {!result && !loading && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  {ext.quickHelper.tryExamples}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ext.quickHelper.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => void handleSubmit(ex)}
                      className="text-xs px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-800 transition-colors"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Result Card */}
            {result && !loading && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {result.source === 'ai'
                      ? ext.quickHelper.aiBadge
                      : ext.quickHelper.offlineBadge}
                  </span>
                </div>

                {/* Natural Spoken */}
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-emerald-800">
                        {ext.quickHelper.naturalSpokenLabel}
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                        {result.naturalPt}
                      </p>
                    </div>
                    <AudioButton
                      text={result.naturalPt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      showSpeedToggle={false}
                      compact
                    />
                  </div>
                  {result.phonetic && (
                    <p className="text-xs text-slate-600 italic">
                      {ext.quickHelper.pronunciationLabel}: {result.phonetic}
                    </p>
                  )}
                </div>

                {/* Formal / Polite */}
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-600">
                        {ext.quickHelper.formalPoliteLabel}
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                        {result.formalPt}
                      </p>
                    </div>
                    <AudioButton
                      text={result.formalPt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      showSpeedToggle={false}
                      compact
                    />
                  </div>
                </div>

                {/* Darija + Explanation */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
                  {result.darijaAr && (
                    <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right">
                      {result.darijaAr}
                    </p>
                  )}
                  {result.darijaLat && (
                    <p className="text-slate-700 font-medium">{result.darijaLat}</p>
                  )}
                  {result.explanation && (
                    <p className="text-slate-600 leading-relaxed pt-1">{result.explanation}</p>
                  )}
                  {result.frenchBridge && (
                    <p className="text-amber-800 font-medium flex items-center gap-1.5 pt-1">
                      <Languages className="w-3.5 h-3.5 shrink-0" />
                      <span>{result.frenchBridge}</span>
                    </p>
                  )}
                </div>

                {/* 1-Tap Save to SRS Deck */}
                <button
                  type="button"
                  disabled={saved}
                  onClick={handleSaveToDeck}
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                    saved
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {saved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{ext.quickHelper.savedToDeck}</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-4 h-4" />
                      <span>{ext.quickHelper.saveToDeck}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
