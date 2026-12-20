import { useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { speakPtBr, stopSpeaking, type SpeechRate } from '../utils/speech';
import type { UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';

interface AudioButtonProps {
  text: string;
  rate: SpeechRate;
  uiLang?: UiLanguage;
  onRateChange?: (rate: SpeechRate) => void;
  showSpeedToggle?: boolean;
  label?: string;
  compact?: boolean;
  large?: boolean;
}

export function AudioButton({
  text,
  rate,
  uiLang = 'en',
  onRateChange,
  showSpeedToggle = true,
  label,
  compact = false,
  large = false,
}: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const t = getUiStrings(uiLang);

  const handlePlay = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      return;
    }
    speakPtBr(
      text,
      rate,
      () => setIsPlaying(false),
      () => setIsPlaying(true)
    );
  };

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handlePlay}
        aria-label={isPlaying ? `${t.stop}: ${text}` : `${t.listen}: ${text}`}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
          large
            ? 'min-h-[48px] px-5 py-2.5 text-sm'
            : compact
            ? 'min-h-[38px] px-2.5 py-1.5 text-xs'
            : 'min-h-[42px] px-3.5 py-2 text-xs sm:text-sm'
        } ${
          isPlaying
            ? 'bg-emerald-700 text-white border-emerald-700'
            : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
        }`}
      >
        {isPlaying ? (
          <Square className={large ? 'w-4 h-4 fill-current' : 'w-3.5 h-3.5 fill-current'} />
        ) : (
          <Volume2 className={large ? 'w-5 h-5' : 'w-4 h-4'} />
        )}
        <span>{isPlaying ? t.stop : label ?? t.listen}</span>
      </button>

      {showSpeedToggle && onRateChange && (
        <button
          type="button"
          onClick={() => onRateChange(rate === 1.0 ? 0.75 : 1.0)}
          aria-label={`${t.toggleSpeedAria}: ${rate === 1.0 ? t.speedNormal : t.speedSlow}`}
          className={`inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
            large
              ? 'min-h-[48px] px-3.5 text-xs sm:text-sm'
              : compact
              ? 'min-h-[38px] px-2 text-xs'
              : 'min-h-[42px] px-2.5 text-xs'
          }`}
          title={`${t.speedNormal} / ${t.speedSlow}`}
        >
          {rate === 1.0 ? '1.0x' : '0.75x'}
        </button>
      )}
    </div>
  );
}
