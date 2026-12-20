import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import type { UiLanguage } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getSyncStrings } from '../utils/syncI18n';

interface PWAInstallButtonProps {
  uiLang: UiLanguage;
  compact?: boolean;
}

export function PWAInstallButton({ uiLang, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const s = getSyncStrings(uiLang).pwa;

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors ${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'w-full min-h-[42px] px-4 py-2 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{s.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100 transition-colors ${
            compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'w-full min-h-[42px] px-4 py-2 text-xs sm:text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{s.installIosBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-pwa-title" className="text-base font-bold text-slate-900">
                  {s.iosModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={s.close}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
                <p>{s.iosStep1}</p>
                <p>{s.iosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >
                {s.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
