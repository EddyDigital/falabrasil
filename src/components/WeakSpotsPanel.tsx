import { useState } from 'react';
import {
  Target,
  CheckCircle2,
  X,
  RotateCcw,
  Eye,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { DisplayOptions, UiLanguage, WeakSpotItem } from '../types';
import { getExtraStrings } from '../utils/i18nExtra';
import { AudioButton } from './AudioButton';
import type { SpeechRate } from '../utils/speech';

interface WeakSpotsPanelProps {
  weakSpots: WeakSpotItem[];
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  displayOptions: DisplayOptions;
  onReviewItem: (id: string, gotItRight: boolean) => void;
  compact?: boolean;
}

export function WeakSpotsPanel({
  weakSpots,
  uiLang,
  speechSpeed,
  displayOptions,
  onReviewItem,
  compact = false,
}: WeakSpotsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [graduatedCount, setGraduatedCount] = useState(0);

  const ext = getExtraStrings(uiLang);

  const openReview = () => {
    const ids = weakSpots.slice(0, 12).map((w) => w.id);
    setQueueIds(ids);
    setCursor(0);
    setRevealed(false);
    setGraduatedCount(0);
    setModalOpen(true);
  };

  const currentId = queueIds[cursor];
  const currentItem = weakSpots.find((w) => w.id === currentId) ?? null;
  const sessionDone = modalOpen && cursor >= queueIds.length;

  const handleGrade = (gotItRight: boolean) => {
    if (!currentItem) return;
    const willGraduate = gotItRight && currentItem.correctStreak + 1 >= 2;
    if (willGraduate) {
      setGraduatedCount((c) => c + 1);
    }
    onReviewItem(currentItem.id, gotItRight);
    setRevealed(false);
    setCursor((c) => c + 1);
  };

  return (
    <>
      <section
        className={`bg-white border rounded-2xl ${
          weakSpots.length > 0 ? 'border-amber-200' : 'border-slate-200'
        } ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                weakSpots.length > 0
                  ? 'bg-amber-50 border border-amber-200 text-amber-700'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              }`}
            >
              {weakSpots.length > 0 ? (
                <Target className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {ext.weakSpots.cardTitle}
                </h2>
                {weakSpots.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold tabular-nums">
                    {ext.weakSpots.countLabel(weakSpots.length)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {weakSpots.length > 0
                  ? ext.weakSpots.modalSubtitle
                  : ext.weakSpots.emptyDesc}
              </p>
            </div>
          </div>

          {weakSpots.length > 0 && (
            <button
              type="button"
              onClick={openReview}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-amber-600 text-white text-xs sm:text-sm font-bold hover:bg-amber-700 whitespace-nowrap shrink-0"
            >
              <span>{ext.weakSpots.reviewCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="weak-spots-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 id="weak-spots-modal-title" className="text-lg font-bold text-slate-900">
                  {ext.weakSpots.modalTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{ext.weakSpots.modalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={ext.weakSpots.closeBtn}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {sessionDone || !currentItem ? (
              <div className="text-center py-6 space-y-4">
                <Sparkles className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">
                    {ext.weakSpots.sessionDoneTitle}
                  </h3>
                  <p className="text-sm text-slate-600">{ext.weakSpots.sessionDoneDesc}</p>
                  {graduatedCount > 0 && (
                    <p className="text-xs font-bold text-emerald-700 pt-1">
                      {graduatedCount} × {ext.weakSpots.graduatedBadge}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                >
                  {ext.weakSpots.closeBtn}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{ext.weakSpots.sourceLabels[currentItem.source]}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                    {ext.weakSpots.progressStreak(currentItem.correctStreak)}
                  </span>
                </div>

                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2">
                  <p className="text-base font-bold text-slate-900 leading-relaxed">
                    {currentItem.promptPt}
                  </p>
                </div>

                {!revealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{ext.weakSpots.showAnswer}</span>
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-base font-extrabold text-emerald-950">
                          {currentItem.expectedPt}
                        </p>
                        <AudioButton
                          text={currentItem.expectedPt}
                          rate={speechSpeed}
                          uiLang={uiLang}
                          showSpeedToggle={false}
                          compact
                        />
                      </div>
                      {currentItem.explanation && (
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {currentItem.explanation}
                        </p>
                      )}
                      {displayOptions.showDarijaAr && currentItem.darijaAr && (
                        <p dir="rtl" className="font-arabic text-sm text-slate-900 text-right">
                          {currentItem.darijaAr}
                        </p>
                      )}
                      {displayOptions.showDarijaLat && currentItem.darijaLat && (
                        <p className="text-xs text-slate-600">{currentItem.darijaLat}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleGrade(false)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs sm:text-sm font-bold hover:bg-rose-100"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{ext.weakSpots.stillHard}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGrade(true)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{ext.weakSpots.iGotIt}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
