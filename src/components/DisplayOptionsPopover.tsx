import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Check, Volume2 } from 'lucide-react';
import type { DisplayOptions, UiLanguage, VoiceGender } from '../types';
import { getUiStrings } from '../utils/i18n';
import { getExtraStrings } from '../utils/i18nExtra';

interface DisplayOptionsPopoverProps {
  options: DisplayOptions;
  uiLang: UiLanguage;
  onChange: (next: DisplayOptions) => void;
  voiceGender?: VoiceGender;
  onChangeVoiceGender?: (gender: VoiceGender) => void;
}

export function DisplayOptionsPopover({
  options,
  uiLang,
  onChange,
  voiceGender,
  onChangeVoiceGender,
}: DisplayOptionsPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const t = getUiStrings(uiLang);
  const ext = getExtraStrings(uiLang);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const toggle = (key: keyof DisplayOptions) => {
    onChange({ ...options, [key]: !options[key] });
  };

  const activeCount = Object.values(options).filter(Boolean).length;

  const items: { key: keyof DisplayOptions; label: string }[] = [
    { key: 'showDarijaAr', label: t.layerDarijaAr },
    { key: 'showDarijaLat', label: t.layerDarijaLat },
    { key: 'showMeaningEnFr', label: t.layerMeaningEnFr },
    { key: 'showPhonetics', label: t.layerPhonetics },
    { key: 'showFrenchBridge', label: t.layerFrenchBridge },
  ];

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
          open
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
        <span>{t.displayOptions}</span>
        <span className="text-[11px] text-slate-500 tabular-nums">({activeCount}/5)</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t.displayOptionsTitle}
          className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-lg p-4 z-50 space-y-3"
        >
          <div className="space-y-0.5 pb-2 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900">{t.displayOptionsTitle}</p>
            <p className="text-xs text-slate-500">{t.displayOptionsSubtitle}</p>
          </div>

          {voiceGender && onChangeVoiceGender && (
            <div className="pb-2.5 border-b border-slate-100 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>{ext.voice.speakerLabel} (pt-BR)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(['female', 'male'] as const).map((g) => {
                  const active = voiceGender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeVoiceGender(g)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g === 'female' ? ext.voice.female : ext.voice.male}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            {items.map((item) => {
              const checked = options[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => toggle(item.key)}
                  className={`w-full flex items-center justify-between gap-3 min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span className="leading-snug">{item.label}</span>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
