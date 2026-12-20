import { AlertTriangle, Languages } from 'lucide-react';
import type { DisplayOptions, UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';

interface MeaningStackProps {
  darijaAr?: string;
  darijaLat?: string;
  meaningEnFr?: string | null;
  phonetic?: string;
  frenchBridge?: string;
  isFalseFriend?: boolean;
  displayOptions: DisplayOptions;
  uiLang: UiLanguage;
  align?: 'left' | 'center';
  compact?: boolean;
}

/**
 * Balanced multilingual translation block.
 * - Top row: Active UI language translation (EN / FR) cleanly aligned.
 * - Dedicated Darija block with subtle top divider + tiny "Darija" badge,
 *   isolating RTL Arabic script (dir="rtl" lang="ar") and Latin transliteration.
 * - Bottom row: Compact Pronunciation pill cleanly separated below.
 */
export function MeaningStack({
  darijaAr,
  darijaLat,
  meaningEnFr,
  phonetic,
  frenchBridge,
  isFalseFriend = false,
  displayOptions,
  uiLang,
  align = 'left',
  compact = false,
}: MeaningStackProps) {
  const t = getUiStrings(uiLang);
  const isCentered = align === 'center';

  const hasEnFr = displayOptions.showMeaningEnFr && Boolean(meaningEnFr);
  const hasDarijaAr = displayOptions.showDarijaAr && Boolean(darijaAr);
  const hasDarijaLat = displayOptions.showDarijaLat && Boolean(darijaLat);
  const hasDarija = hasDarijaAr || hasDarijaLat;
  const hasPhonetic = displayOptions.showPhonetics && Boolean(phonetic);
  const hasBridge = displayOptions.showFrenchBridge && Boolean(frenchBridge);

  if (!hasEnFr && !hasDarija && !hasPhonetic && !hasBridge) {
    return null;
  }

  return (
    <div
      className={`${compact ? 'space-y-2.5' : 'space-y-3'} min-w-0 ${
        isCentered ? 'text-center' : 'text-left'
      }`}
    >
      {/* Top Row: Active UI language translation */}
      {hasEnFr && (
        <p
          className={`${
            compact ? 'text-sm' : 'text-base'
          } font-semibold text-slate-900 leading-snug break-words`}
        >
          {meaningEnFr}
        </p>
      )}

      {/* Structured Darija Divider Block (isolated RTL Arabic + Latin transliteration) */}
      {hasDarija && (
        <div
          className={`${
            hasEnFr ? 'pt-2.5 border-t border-slate-200/75' : ''
          } space-y-1.5 min-w-0`}
        >
          <div
            className={`flex items-center gap-2 ${
              isCentered ? 'justify-center' : 'justify-between'
            }`}
          >
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-900/5 border border-slate-900/10 text-[10px] font-bold tracking-wide text-slate-600 uppercase shrink-0">
              Darija
            </span>
          </div>

          <div className="rounded-lg bg-white/75 border border-slate-200/70 px-3 py-2 space-y-1 min-w-0">
            {hasDarijaAr && (
              <p
                dir="rtl"
                lang="ar"
                className={`font-arabic ${
                  compact ? 'text-[15px]' : 'text-base sm:text-lg'
                } font-semibold text-slate-900 leading-relaxed break-words ${
                  isCentered ? 'text-center' : 'text-right'
                }`}
              >
                {darijaAr}
              </p>
            )}

            {hasDarijaLat && (
              <p
                className={`${
                  compact ? 'text-xs' : 'text-sm'
                } text-slate-600 font-medium leading-snug break-words ${
                  hasDarijaAr ? 'pt-1 border-t border-slate-100' : ''
                }`}
              >
                {darijaLat}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Bottom Row: Compact Pronunciation Pill */}
      {hasPhonetic && (
        <div
          className={`${
            hasEnFr || hasDarija ? 'pt-2 border-t border-slate-200/70' : ''
          } flex flex-wrap items-center gap-1.5 ${isCentered ? 'justify-center' : 'justify-start'}`}
        >
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/90 border border-slate-200 text-[11px] font-semibold text-slate-600 shrink-0">
            {t.dashboard.pronunciationLabel.replace(/:$/, '')}
          </span>
          <span className="text-xs font-semibold text-slate-800 break-words">{phonetic}</span>
        </div>
      )}

      {hasBridge && (
        <div
          className={`rounded-xl p-2.5 border text-xs flex items-start gap-2 text-left min-w-0 ${
            isFalseFriend
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          {isFalseFriend ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-700" />
          ) : (
            <Languages className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
          )}
          <div className="leading-snug min-w-0 break-words">
            <span className="font-semibold">{t.cards.frenchBridgePrefix} </span>
            <span>{frenchBridge}</span>
          </div>
        </div>
      )}
    </div>
  );
}
