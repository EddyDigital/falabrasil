import { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, RotateCcw, Square, Mic } from 'lucide-react';
import type { UiLanguage, VoiceGender } from '../types';
import { getExtraStrings } from '../utils/i18nExtra';
import { speakPtBr, stopSpeaking, type SpeechRate } from '../utils/speech';

interface ShadowingBarProps {
  lines: string[];
  rate: SpeechRate;
  voiceGender: VoiceGender;
  uiLang: UiLanguage;
  onActiveIndexChange?: (idx: number) => void;
}

type ShadowPhase = 'idle' | 'speaking' | 'countdown' | 'paused' | 'done';

export function ShadowingBar({
  lines,
  rate,
  voiceGender,
  uiLang,
  onActiveIndexChange,
}: ShadowingBarProps) {
  const [phase, setPhase] = useState<ShadowPhase>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [countdown, setCountdown] = useState(3);

  const cancelledRef = useRef(false);
  const pausedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  const ext = getExtraStrings(uiLang);

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearTimers();
      stopSpeaking();
      onActiveIndexChange?.(-1);
    };
  }, []);

  const runLine = (idx: number) => {
    if (cancelledRef.current || pausedRef.current) return;
    const list = linesRef.current;
    if (idx >= list.length) {
      setPhase('done');
      onActiveIndexChange?.(-1);
      return;
    }

    setCurrentIdx(idx);
    setPhase('speaking');
    setCountdown(3);
    onActiveIndexChange?.(idx);

    const startRepeatPause = () => {
      if (cancelledRef.current || pausedRef.current) return;
      setPhase('countdown');
      let remaining = 3;
      setCountdown(remaining);
      clearTimers();
      timerRef.current = setInterval(() => {
        if (cancelledRef.current || pausedRef.current) {
          clearTimers();
          return;
        }
        remaining -= 1;
        if (remaining <= 0) {
          clearTimers();
          runLine(idx + 1);
        } else {
          setCountdown(remaining);
        }
      }, 1000);
    };

    speakPtBr(list[idx], rate, startRepeatPause, undefined, voiceGender);
  };

  const handleStart = () => {
    if (lines.length === 0) return;
    cancelledRef.current = false;
    pausedRef.current = false;
    clearTimers();
    stopSpeaking();
    runLine(0);
  };

  const handlePause = () => {
    pausedRef.current = true;
    clearTimers();
    stopSpeaking();
    setPhase('paused');
  };

  const handleResume = () => {
    if (lines.length === 0) return;
    cancelledRef.current = false;
    pausedRef.current = false;
    runLine(currentIdx);
  };

  const handleStop = () => {
    cancelledRef.current = true;
    pausedRef.current = false;
    clearTimers();
    stopSpeaking();
    setPhase('idle');
    setCurrentIdx(0);
    setCountdown(3);
    onActiveIndexChange?.(-1);
  };

  if (lines.length === 0) return null;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        phase === 'countdown'
          ? 'bg-amber-50/80 border-amber-300'
          : phase === 'speaking'
          ? 'bg-emerald-50/80 border-emerald-300'
          : 'bg-[#F8FAFC] border-slate-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              phase === 'countdown'
                ? 'bg-amber-100 text-amber-800'
                : phase === 'speaking'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {phase === 'countdown' ? (
              <Mic className="w-4 h-4" />
            ) : (
              <Headphones className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold text-slate-900">{ext.shadowing.title}</p>
              {(phase === 'speaking' || phase === 'countdown' || phase === 'paused') && (
                <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                  {ext.shadowing.lineProgress(currentIdx + 1, lines.length)}
                </span>
              )}
            </div>

            {phase === 'idle' && (
              <p className="text-xs text-slate-600 mt-0.5">{ext.shadowing.subtitle}</p>
            )}
            {phase === 'speaking' && (
              <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                {ext.shadowing.listeningNow}
              </p>
            )}
            {phase === 'countdown' && (
              <p className="text-xs font-bold text-amber-900 mt-0.5 tabular-nums">
                {ext.shadowing.repeatNow} ({countdown}s)
              </p>
            )}
            {phase === 'paused' && (
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                {ext.shadowing.pausedLabel}
              </p>
            )}
            {phase === 'done' && (
              <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                {ext.shadowing.finished}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {(phase === 'idle' || phase === 'done') && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>{ext.shadowing.start}</span>
            </button>
          )}

          {(phase === 'speaking' || phase === 'countdown') && (
            <>
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>{ext.shadowing.pause}</span>
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ext.shadowing.restart}</span>
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{ext.shadowing.stop}</span>
              </button>
            </>
          )}

          {phase === 'paused' && (
            <>
              <button
                type="button"
                onClick={handleResume}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{ext.shadowing.resume}</span>
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ext.shadowing.restart}</span>
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{ext.shadowing.stop}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
