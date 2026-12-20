import type { VoiceGender } from '../types';

export type SpeechRate = 1.0 | 0.75;

export const FEMALE_PT_BR_VOICES = [
  'luciana',
  'francisca',
  'maria',
  'fernanda',
  'vitoria',
  'vitória',
  'camila',
  'brenda',
  'giovanna',
  'leticia',
  'letícia',
  'shelley',
  'sandy',
  'google português do brasil',
];

export const MALE_PT_BR_VOICES = [
  'antonio',
  'antônio',
  'daniel',
  'felipe',
  'rafael',
  'ricardo',
  'thiago',
  'fabio',
  'fábio',
  'humberto',
  'julio',
  'júlio',
  'nicolau',
  'donato',
  'valerio',
  'valério',
  'eddy',
  'reed',
];

const EUROPEAN_PT_VOICE_HINTS = ['pt-pt', 'portugal', 'joana', 'catarina', 'cristiano', 'ines', 'inês', 'duarte'];

export function isEuropeanPtVoice(voice: MinimalVoiceInfo): boolean {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  const name = voice.name.toLowerCase();
  if (lang === 'pt-pt' || lang.startsWith('pt-pt')) return true;
  if (name.includes('portugal') && !name.includes('brazil') && !name.includes('brasil')) {
    return true;
  }
  if (!lang.startsWith('pt-br') && EUROPEAN_PT_VOICE_HINTS.some((hint) => name.includes(hint))) {
    return true;
  }
  return false;
}

export function isPtBrVoice(voice: MinimalVoiceInfo): boolean {
  if (isEuropeanPtVoice(voice)) return false;
  const lang = voice.lang.toLowerCase().replace('_', '-');
  const name = voice.name.toLowerCase();
  if (lang === 'pt-br' || lang.startsWith('pt-br')) return true;
  if (lang.startsWith('pt') && (name.includes('brazil') || name.includes('brasil'))) return true;
  return false;
}

export interface MinimalVoiceInfo {
  name: string;
  lang: string;
}

export interface ResolvedVoiceSelection<T extends MinimalVoiceInfo = SpeechSynthesisVoice> {
  voice: T | null;
  voiceName: string;
  pitch: number;
  hasDistinctNativeVoice: boolean;
}

let activeVoiceGender: VoiceGender = 'female';
let pendingSpeakTimer: number | null = null;
let activeUtteranceRef: SpeechSynthesisUtterance | null = null;
let voicesInitialized = false;
const voiceListeners = new Set<() => void>();

export function setActiveVoiceGender(gender: VoiceGender): void {
  activeVoiceGender = gender;
}

export function getActiveVoiceGender(): VoiceGender {
  return activeVoiceGender;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function initSpeechVoices(): void {
  if (!isSpeechSynthesisSupported() || voicesInitialized) return;
  voicesInitialized = true;
  window.speechSynthesis.getVoices();
  const handleChange = () => {
    voiceListeners.forEach((cb) => cb());
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', handleChange);
  } else {
    window.speechSynthesis.onvoiceschanged = handleChange;
  }
}

export function subscribeVoicesChanged(cb: () => void): () => void {
  initSpeechVoices();
  voiceListeners.add(cb);
  return () => {
    voiceListeners.delete(cb);
  };
}

/**
 * Pure voice selection logic (unit-testable) supporting distinct Male & Female pt-BR
 * priority lists plus natural pitch fallback when a device only ships 1 Brazilian voice.
 */
export function selectPtBrVoiceFromList<T extends MinimalVoiceInfo>(
  voices: T[],
  gender: VoiceGender
): ResolvedVoiceSelection<T> {
  if (!voices.length) {
    return {
      voice: null,
      voiceName: 'Default pt-BR',
      pitch: gender === 'male' ? 0.8 : 1.02,
      hasDistinctNativeVoice: false,
    };
  }

  const ptBrVoices = voices.filter((v) => isPtBrVoice(v));

  // Explicitly avoid European Portuguese (pt-PT) voices; fall back only to generic non-PT-PT Portuguese voices
  const genericNonPtPtVoices = voices.filter((v) => {
    const lang = v.lang.toLowerCase().replace('_', '-');
    return lang === 'pt' && !isEuropeanPtVoice(v);
  });

  const pool = ptBrVoices.length > 0 ? ptBrVoices : genericNonPtPtVoices;

  if (!pool.length) {
    return {
      voice: null,
      voiceName: 'Default pt-BR',
      pitch: gender === 'male' ? 0.8 : 1.02,
      hasDistinctNativeVoice: false,
    };
  }

  const findByList = (list: string[]): T | null => {
    for (const key of list) {
      const match = pool.find((v) => v.name.toLowerCase().includes(key));
      if (match) return match;
    }
    return null;
  };

  const femaleMatch = findByList(FEMALE_PT_BR_VOICES) ?? pool[0];
  const maleMatch = findByList(MALE_PT_BR_VOICES);

  if (gender === 'male') {
    if (maleMatch && maleMatch.name !== femaleMatch.name) {
      return {
        voice: maleMatch,
        voiceName: maleMatch.name,
        pitch: 0.96,
        hasDistinctNativeVoice: true,
      };
    }
    // Check if there is any second distinct pt-BR voice not matching female list
    const altMale = pool.find(
      (v) =>
        v.name !== femaleMatch.name &&
        !FEMALE_PT_BR_VOICES.some((f) => v.name.toLowerCase().includes(f))
    );
    if (altMale) {
      return {
        voice: altMale,
        voiceName: altMale.name,
        pitch: 0.94,
        hasDistinctNativeVoice: true,
      };
    }
    // Smart fallback: subtle natural male pitch shift on best available pt-BR voice
    return {
      voice: femaleMatch,
      voiceName: `${femaleMatch.name} (Male pitch)`,
      pitch: 0.8,
      hasDistinctNativeVoice: false,
    };
  }

  // Female speaker
  const hasNativeMaleToo = Boolean(maleMatch && maleMatch.name !== femaleMatch.name);
  return {
    voice: femaleMatch,
    voiceName: femaleMatch.name,
    pitch: hasNativeMaleToo ? 1.0 : 1.02,
    hasDistinctNativeVoice: true,
  };
}

export function getVoiceDiagnostics(): {
  femaleVoiceName: string;
  maleVoiceName: string;
  hasDistinctMaleVoice: boolean;
  ptBrVoiceCount: number;
} {
  if (!isSpeechSynthesisSupported()) {
    return {
      femaleVoiceName: 'Default pt-BR',
      maleVoiceName: 'Default pt-BR (Male pitch)',
      hasDistinctMaleVoice: false,
      ptBrVoiceCount: 0,
    };
  }
  initSpeechVoices();
  const voices = window.speechSynthesis.getVoices();
  const ptBrCount = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('pt-br')
  ).length;
  const f = selectPtBrVoiceFromList(voices, 'female');
  const m = selectPtBrVoiceFromList(voices, 'male');
  return {
    femaleVoiceName: f.voiceName,
    maleVoiceName: m.voiceName,
    hasDistinctMaleVoice: m.hasDistinctNativeVoice,
    ptBrVoiceCount: ptBrCount,
  };
}

export function getBestPtBrVoice(
  gender: VoiceGender = activeVoiceGender
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  initSpeechVoices();
  return selectPtBrVoiceFromList(window.speechSynthesis.getVoices(), gender).voice;
}

export function stopSpeaking(): void {
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

/**
 * Splits multi-word lesson table entries like "Rua / Carro" or "Não / Pão / Coração"
 * into clean individual pronounceable chips without breaking single phrases.
 */
export function splitAudioExamples(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.includes('/')) {
    return trimmed
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (trimmed.includes(' | ')) {
    return trimmed
      .split(' | ')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [trimmed];
}

/**
 * Reliable pt-BR utterance playback:
 * Calls cancel() + resume() + 60ms delay so rapid clicks on 2nd/3rd words
 * NEVER stall or silently drop on Chrome/Safari.
 */
export function speakPtBr(
  text: string,
  rate: SpeechRate = 1.0,
  onEnd?: () => void,
  onStart?: () => void,
  gender: VoiceGender = activeVoiceGender
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onEnd?.();
    return false;
  }

  initSpeechVoices();

  const wasBusy =
    pendingSpeakTimer !== null ||
    window.speechSynthesis.speaking ||
    window.speechSynthesis.pending;

  stopSpeaking();

  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore resume issues in older engines
  }

  const dispatchUtterance = () => {
    if (!isSpeechSynthesisSupported()) {
      onEnd?.();
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const selection = selectPtBrVoiceFromList(voices, gender);

    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = 'pt-BR';
    utterance.rate = rate;
    utterance.pitch = selection.pitch;
    if (selection.voice) {
      utterance.voice = selection.voice;
    }

    activeUtteranceRef = utterance;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (activeUtteranceRef === utterance) {
        activeUtteranceRef = null;
      }
      onEnd?.();
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  };

  // Speak synchronously when idle so iOS Safari preserves the user tap gesture;
  // use a short 60ms cancel debounce only when interrupting active speech.
  if (!wasBusy) {
    dispatchUtterance();
  } else {
    pendingSpeakTimer = window.setTimeout(() => {
      pendingSpeakTimer = null;
      dispatchUtterance();
    }, 60);
  }

  return true;
}

export interface SpeakSequenceOptions {
  rate?: SpeechRate;
  gender?: VoiceGender;
  pauseMs?: number;
  onItemChange?: (index: number) => void;
  onComplete?: () => void;
}

/**
 * Clean sequential speech chain using utterance.onend with a 350ms natural pause
 * between items — never firing multiple speak() calls simultaneously.
 */
export function speakSequence(
  texts: string[],
  options: SpeakSequenceOptions = {}
): () => void {
  const {
    rate = 1.0,
    gender = activeVoiceGender,
    pauseMs = 350,
    onItemChange,
    onComplete,
  } = options;

  const cleanTexts = texts.map((s) => s.trim()).filter(Boolean);
  if (!isSpeechSynthesisSupported() || cleanTexts.length === 0) {
    onComplete?.();
    return () => {};
  }

  initSpeechVoices();
  let cancelled = false;
  let stepTimer: number | null = null;

  stopSpeaking();
  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore
  }

  const playIndex = (idx: number) => {
    if (cancelled) return;
    if (idx >= cleanTexts.length) {
      onItemChange?.(-1);
      onComplete?.();
      return;
    }

    onItemChange?.(idx);
    const voices = window.speechSynthesis.getVoices();
    const selection = selectPtBrVoiceFromList(voices, gender);

    const utterance = new SpeechSynthesisUtterance(cleanTexts[idx]);
    utterance.lang = 'pt-BR';
    utterance.rate = rate;
    utterance.pitch = selection.pitch;
    if (selection.voice) {
      utterance.voice = selection.voice;
    }

    let advanced = false;
    const advance = () => {
      if (cancelled || advanced) return;
      advanced = true;
      if (idx + 1 >= cleanTexts.length) {
        onItemChange?.(-1);
        onComplete?.();
        return;
      }
      stepTimer = window.setTimeout(() => {
        stepTimer = null;
        playIndex(idx + 1);
      }, pauseMs);
    };

    utterance.onend = advance;
    utterance.onerror = advance;

    window.speechSynthesis.speak(utterance);
  };

  stepTimer = window.setTimeout(() => {
    stepTimer = null;
    playIndex(0);
  }, 60);

  return () => {
    cancelled = true;
    if (stepTimer !== null) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    stopSpeaking();
    onItemChange?.(-1);
  };
}

export function speakDialogueSequence(
  lines: string[],
  rate: SpeechRate = 1.0,
  onLineChange?: (index: number) => void,
  onComplete?: () => void,
  gender: VoiceGender = activeVoiceGender
): () => void {
  return speakSequence(lines, {
    rate,
    gender,
    pauseMs: 350,
    onItemChange: onLineChange,
    onComplete,
  });
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function startPtBrRecognition(callbacks: {
  onTranscript: (transcript: string, isFinal: boolean) => void;
  onError: (message: string) => void;
  onEnd: () => void;
  lang?: string;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Speech recognition is not supported in this browser.');
    callbacks.onEnd();
    return null;
  }

  let recognition: BrowserSpeechRecognition;
  try {
    recognition = new Ctor();
  } catch {
    callbacks.onError('Speech recognition is not available on this device. Please type your answer.');
    callbacks.onEnd();
    return null;
  }

  recognition.lang = callbacks.lang ?? 'pt-BR';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let transcript = '';
    let isFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    callbacks.onTranscript(transcript.trim(), isFinal);
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      callbacks.onError('Microphone permission unavailable on this browser. Please type your answer instead.');
    } else if (event.error === 'no-speech') {
      callbacks.onError('No speech detected. Try speaking closer to the microphone.');
    } else {
      callbacks.onError(`Speech recognition error (${event.error}).`);
    }
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start microphone. You can type your answer instead.');
    callbacks.onEnd();
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function isMediaRecorderSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}
