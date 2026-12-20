import type {
  AppStateData,
  CelpeBrasBand,
  DailyGoalMinutes,
  FlashcardCategory,
  FlashcardItem,
  ModuleStepId,
  UiLanguage,
  UserProfile,
  VoiceGender,
  WeakSpotItem,
} from '../types';

export const SYNC_PREFIX = 'FB1-';
export const SYNC_HASH_PREFIX = '#sync=';

type CompactWeakSpotSource = 'q' | 'd' | 'v' | 't';

/**
 * Ultra-compact portable payload encoded directly into FB1-... Sync Codes & Magic Links.
 * Short keys keep URLs small, shareable via WhatsApp, and 100% self-contained with zero backend.
 *
 * n  = name
 * l  = UI language
 * g  = daily goal (10 | 15 | 30)
 * x  = XP
 * s  = [streakDays, lastActiveDate]
 * m  = [completedModules, moduleScores]
 * w  = weak spots tuples: [sourceCode, promptPt, expectedPt, correctStreak, explanation?, darijaAr?, darijaLat?, moduleId?]
 * v  = [verbsCompleted, dictationsCompleted, speakingCompleted, listenQuizCompleted, matchPairsCompleted, sentenceBuilderCompleted, roleplaysCompleted]
 * sp = speech/shadowing speed (0.75 | 1)
 * p  = [favoriteCardIds, savedVocabIds, customCardsTuples]
 * vg = voice gender ('f' | 'm')
 * ed = target exam date (YYYY-MM-DD)
 */
export interface CompactSyncPayload {
  n: string;
  l: UiLanguage;
  g: DailyGoalMinutes;
  x: number;
  s: [number, string | null];
  m: [string[], Record<string, number>];
  w: Array<
    [
      CompactWeakSpotSource,
      string,
      string,
      number,
      string?,
      string?,
      string?,
      string?,
    ]
  >;
  v: [number, number, number, number, number, number, string[]];
  sp: 0.75 | 1;
  p: [
    string[],
    string[],
    Array<[string, string, string, string, string?, string?]>,
  ];
  vg?: 'f' | 'm';
  ed?: string;
  rm?: string[];
  ep?: [string | null, string[]];
  st?: [number, string[], string[]];
}

export interface SyncSummary {
  name: string;
  uiLanguage: UiLanguage;
  dailyGoalMinutes: DailyGoalMinutes;
  xp: number;
  completedLessons: number;
  streakDays: number;
  weakSpotsCount: number;
  savedPhrasesCount: number;
}

export type SyncDecodeErrorCode = 'empty' | 'invalid_format' | 'checksum_mismatch' | 'corrupted_data';

export type DecodeSyncResult =
  | {
      ok: true;
      code: string;
      payload: CompactSyncPayload;
      summary: SyncSummary;
    }
  | {
      ok: false;
      errorCode: SyncDecodeErrorCode;
    };

const VALID_LANGS = new Set<UiLanguage>(['en', 'fr', 'darija', 'pt']);
const VALID_GOALS = new Set<DailyGoalMinutes>([10, 15, 30]);
const VALID_CATEGORIES = new Set<FlashcardCategory>([
  'Survival',
  'Supermarket & Food',
  'Health & Pharmacy',
  'Polícia Federal & Docs',
  'Banking & Business',
  'Verbs & Connectors',
  'Street Slang',
  'False Friends (FR vs. PT)',
]);

const ALL_MODULE_STEPS: ModuleStepId[] = ['explicacao', 'dialogo', 'vocabulario', 'quiz'];

function sourceToCompact(source: WeakSpotItem['source']): CompactWeakSpotSource {
  if (source === 'quiz') return 'q';
  if (source === 'dictation') return 'd';
  if (source === 'verb') return 'v';
  return 't';
}

function compactToSource(code: unknown): WeakSpotItem['source'] {
  if (code === 'q') return 'quiz';
  if (code === 'd') return 'dictation';
  if (code === 'v') return 'verb';
  return 'tutor';
}

function bandToCompact(band: CelpeBrasBand | null | undefined): string | null {
  if (band === 'Básico') return 'b';
  if (band === 'Intermediário') return 'i';
  if (band === 'Intermediário Superior') return 'is';
  if (band === 'Avançado') return 'a';
  return null;
}

function compactToBand(code: unknown): CelpeBrasBand | null {
  if (code === 'b') return 'Básico';
  if (code === 'i') return 'Intermediário';
  if (code === 'is') return 'Intermediário Superior';
  if (code === 'a') return 'Avançado';
  return null;
}

/**
 * Deterministic 32-bit FNV-1a checksum encoded as 4 uppercase/lowercase-safe base36 chars.
 */
export function computeChecksum(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (hash % 1679616).toString(36).padStart(4, '0').toUpperCase();
}

/**
 * UTF-8 safe Base64URL encoder that works identically in browsers and Node.js.
 */
export function encodeBase64UrlUtf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/**
 * UTF-8 safe Base64URL decoder that works identically in browsers and Node.js.
 */
export function decodeBase64UrlUtf8(base64url: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(base64url)) {
    throw new Error('Invalid Base64URL characters');
  }
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const full = padded + '='.repeat(padLen);

  if (typeof atob === 'function') {
    const binary = atob(full);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  return Buffer.from(full, 'base64').toString('utf-8');
}

export function buildCompactPayload(state: AppStateData): CompactSyncPayload {
  const profile = state.profiles[state.activeProfileId];

  const compactWeakSpots: CompactSyncPayload['w'] = profile.weakSpots
    .slice(0, 30)
    .map((item) => {
      const tuple: CompactSyncPayload['w'][number] = [
        sourceToCompact(item.source),
        item.promptPt.slice(0, 140),
        item.expectedPt.slice(0, 160),
        Math.max(0, Math.min(2, Math.floor(item.correctStreak || 0))),
      ];
      if (item.explanation || item.darijaAr || item.darijaLat || item.moduleId) {
        tuple.push(item.explanation ? item.explanation.slice(0, 140) : '');
      }
      if (item.darijaAr || item.darijaLat || item.moduleId) {
        tuple.push(item.darijaAr ? item.darijaAr.slice(0, 120) : '');
      }
      if (item.darijaLat || item.moduleId) {
        tuple.push(item.darijaLat ? item.darijaLat.slice(0, 120) : '');
      }
      if (item.moduleId) {
        tuple.push(item.moduleId);
      }
      return tuple;
    });

  const compactCustomCards: CompactSyncPayload['p'][2] = profile.customCards
    .slice(0, 25)
    .map((card) => {
      const tuple: CompactSyncPayload['p'][2][number] = [
        (card.pt || '').slice(0, 140),
        (card.phonetic || '').slice(0, 140),
        (card.darijaAr || '').slice(0, 140),
        (card.darijaLat || '').slice(0, 140),
      ];
      if (card.meaningEn || card.category !== 'Survival') {
        tuple.push((card.meaningEn || '').slice(0, 120));
      }
      if (card.category !== 'Survival') {
        tuple.push(card.category);
      }
      return tuple;
    });

  return {
    n: (profile.name || 'Learner').trim().slice(0, 40),
    l: state.uiLanguage,
    g: profile.dailyGoalMinutes || 15,
    x: Math.max(0, Math.round(profile.xp || 0)),
    s: [Math.max(0, Math.round(profile.streakDays || 0)), profile.lastActiveDate || null],
    m: [profile.completedModules.slice(0, 20), { ...profile.moduleScores }],
    w: compactWeakSpots,
    v: [
      profile.practiceStats.verbsCompleted || 0,
      profile.practiceStats.dictationsCompleted || 0,
      profile.practiceStats.speakingCompleted || 0,
      profile.practiceStats.listenQuizCompleted || 0,
      profile.practiceStats.matchPairsCompleted || 0,
      profile.practiceStats.sentenceBuilderCompleted || 0,
      profile.practiceStats.roleplaysCompleted.slice(0, 10),
    ],
    sp: state.speechSpeed === 0.75 ? 0.75 : 1,
    p: [
      profile.favoriteCardIds.slice(0, 60),
      profile.savedVocabIds.slice(0, 60),
      compactCustomCards,
    ],
    vg: profile.voiceGender === 'male' ? 'm' : 'f',
    ed: profile.targetExamDate || undefined,
    ...(profile.practiceStats.roleplaySimCompleted.length > 0
      ? { rm: profile.practiceStats.roleplaySimCompleted.slice(0, 10) }
      : {}),
    ...(profile.examPrep &&
    (profile.examPrep.bestOralBand !== null || profile.examPrep.completedTaskIds.length > 0)
      ? {
          ep: [
            bandToCompact(profile.examPrep.bestOralBand),
            profile.examPrep.completedTaskIds.slice(0, 12),
          ] as [string | null, string[]],
        }
      : {}),
    ...(profile.streetTraps &&
    (profile.streetTraps.bestRapidFireScore > 0 ||
      profile.streetTraps.masteredIds.length > 0 ||
      profile.streetTraps.bookmarkedIds.length > 0)
      ? {
          st: [
            Math.max(0, Math.round(profile.streetTraps.bestRapidFireScore || 0)),
            profile.streetTraps.masteredIds.slice(0, 60),
            profile.streetTraps.bookmarkedIds.slice(0, 60),
          ] as [number, string[], string[]],
        }
      : {}),
  };
}

/**
 * Encodes the active user's progress into a self-contained portable Sync Code:
 * FB1-<4-CHAR-CHECKSUM>-<BASE64URL-JSON>
 */
export function encodeProgressSyncCode(state: AppStateData): string {
  const payload = buildCompactPayload(state);
  const json = JSON.stringify(payload);
  const encoded = encodeBase64UrlUtf8(json);
  const checksum = computeChecksum(encoded);
  return `${SYNC_PREFIX}${checksum}-${encoded}`;
}

/**
 * Extracts a clean `FB1-...` Sync Code from raw code text, a full Magic Link URL,
 * `#sync=FB1-...` fragment, or a pasted WhatsApp message containing the link/code.
 */
export function extractSyncCode(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Match FB1-<4 alnum>-<base64url> anywhere inside a URL, hash, or pasted message
  const match = trimmed.match(/FB1-[A-Za-z0-9]{4}-[A-Za-z0-9_-]+/i);
  if (match) {
    const found = match[0];
    const parts = found.split('-');
    // Preserve exact case of the base64url payload while normalizing prefix & checksum
    const prefix = parts[0].toUpperCase();
    const checksum = parts[1].toUpperCase();
    const payload = found.slice(prefix.length + 1 + checksum.length + 1);
    return `${prefix}-${checksum}-${payload}`;
  }

  return null;
}

export function buildMagicLink(
  syncCode: string,
  origin?: string,
  pathname?: string
): string {
  const safeOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://falabrasil.app');
  const safePath =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  return `${safeOrigin}${safePath}${SYNC_HASH_PREFIX}${syncCode}`;
}

export function getPayloadSummary(payload: CompactSyncPayload): SyncSummary {
  return {
    name: payload.n,
    uiLanguage: payload.l,
    dailyGoalMinutes: payload.g,
    xp: payload.x,
    completedLessons: payload.m[0].length,
    streakDays: payload.s[0],
    weakSpotsCount: payload.w.length,
    savedPhrasesCount: payload.p[0].length + payload.p[2].length,
  };
}

export function getProfileSummary(state: AppStateData): SyncSummary {
  const p = state.profiles[state.activeProfileId];
  return {
    name: p.name,
    uiLanguage: state.uiLanguage,
    dailyGoalMinutes: p.dailyGoalMinutes || 15,
    xp: p.xp,
    completedLessons: p.completedModules.length,
    streakDays: p.streakDays,
    weakSpotsCount: p.weakSpots.length,
    savedPhrasesCount: p.favoriteCardIds.length + p.customCards.length,
  };
}

function sanitizeDecodedPayload(raw: unknown): CompactSyncPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CompactSyncPayload>;

  if (typeof obj.n !== 'string' || !obj.n.trim()) return null;
  const name = obj.n.trim().slice(0, 40);
  const uiLang: UiLanguage = VALID_LANGS.has(obj.l as UiLanguage) ? (obj.l as UiLanguage) : 'en';
  const dailyGoal: DailyGoalMinutes = VALID_GOALS.has(obj.g as DailyGoalMinutes)
    ? (obj.g as DailyGoalMinutes)
    : 15;
  const xp = typeof obj.x === 'number' && Number.isFinite(obj.x) ? Math.max(0, Math.round(obj.x)) : 0;

  const streakDays =
    Array.isArray(obj.s) && typeof obj.s[0] === 'number' && Number.isFinite(obj.s[0])
      ? Math.max(0, Math.round(obj.s[0]))
      : 0;
  const lastActiveDate =
    Array.isArray(obj.s) && typeof obj.s[1] === 'string' && obj.s[1].length <= 20
      ? obj.s[1]
      : null;

  const completedModules =
    Array.isArray(obj.m) && Array.isArray(obj.m[0])
      ? obj.m[0].filter((id): id is string => typeof id === 'string' && id.length <= 30)
      : [];
  const moduleScores: Record<string, number> = {};
  if (Array.isArray(obj.m) && obj.m[1] && typeof obj.m[1] === 'object') {
    for (const [k, val] of Object.entries(obj.m[1] as Record<string, unknown>)) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        moduleScores[k.slice(0, 30)] = Math.max(0, Math.min(100, Math.round(val)));
      }
    }
  }

  const weakSpots: CompactSyncPayload['w'] = Array.isArray(obj.w)
    ? obj.w
        .filter((item): item is CompactSyncPayload['w'][number] => Array.isArray(item) && item.length >= 4)
        .slice(0, 30)
        .map((item) => [
          item[0] === 'q' || item[0] === 'd' || item[0] === 'v' || item[0] === 't' ? item[0] : 't',
          String(item[1] || '').slice(0, 140),
          String(item[2] || '').slice(0, 160),
          typeof item[3] === 'number' && Number.isFinite(item[3])
            ? Math.max(0, Math.min(2, Math.floor(item[3])))
            : 0,
          item[4] ? String(item[4]).slice(0, 140) : undefined,
          item[5] ? String(item[5]).slice(0, 120) : undefined,
          item[6] ? String(item[6]).slice(0, 120) : undefined,
          item[7] ? String(item[7]).slice(0, 30) : undefined,
        ])
    : [];

  const vRaw = Array.isArray(obj.v) ? obj.v : [];
  const safeNum = (val: unknown) =>
    typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0;
  const verbsTuple: CompactSyncPayload['v'] = [
    safeNum(vRaw[0]),
    safeNum(vRaw[1]),
    safeNum(vRaw[2]),
    safeNum(vRaw[3]),
    safeNum(vRaw[4]),
    safeNum(vRaw[5]),
    Array.isArray(vRaw[6])
      ? vRaw[6].filter((r): r is string => typeof r === 'string' && r.length <= 40).slice(0, 10)
      : [],
  ];

  const speed: 0.75 | 1 = obj.sp === 0.75 ? 0.75 : 1;

  const pRaw = Array.isArray(obj.p) ? obj.p : [];
  const favIds = Array.isArray(pRaw[0])
    ? pRaw[0].filter((id): id is string => typeof id === 'string' && id.length <= 60).slice(0, 60)
    : [];
  const savedVocabIds = Array.isArray(pRaw[1])
    ? pRaw[1].filter((id): id is string => typeof id === 'string' && id.length <= 60).slice(0, 60)
    : [];
  const customCards: CompactSyncPayload['p'][2] = Array.isArray(pRaw[2])
    ? pRaw[2]
        .filter((c): c is CompactSyncPayload['p'][2][number] => Array.isArray(c) && c.length >= 4)
        .slice(0, 25)
        .map((c) => [
          String(c[0] || '').slice(0, 140),
          String(c[1] || '').slice(0, 140),
          String(c[2] || '').slice(0, 140),
          String(c[3] || '').slice(0, 140),
          c[4] ? String(c[4]).slice(0, 120) : undefined,
          c[5] ? String(c[5]).slice(0, 40) : undefined,
        ])
    : [];

  return {
    n: name,
    l: uiLang,
    g: dailyGoal,
    x: xp,
    s: [streakDays, lastActiveDate],
    m: [completedModules, moduleScores],
    w: weakSpots,
    v: verbsTuple,
    sp: speed,
    p: [favIds, savedVocabIds, customCards],
    vg: obj.vg === 'm' ? 'm' : 'f',
    ed: typeof obj.ed === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.ed) ? obj.ed : undefined,
    ...(Array.isArray(obj.rm)
      ? {
          rm: obj.rm
            .filter((id): id is string => typeof id === 'string' && id.length <= 30)
            .slice(0, 10),
        }
      : {}),
    ...(Array.isArray(obj.ep)
      ? {
          ep: [
            compactToBand(obj.ep[0]) ? String(obj.ep[0]) : null,
            Array.isArray(obj.ep[1])
              ? obj.ep[1]
                  .filter((id): id is string => typeof id === 'string' && id.length <= 30)
                  .slice(0, 12)
              : [],
          ] as [string | null, string[]],
        }
      : {}),
    ...(Array.isArray(obj.st)
      ? {
          st: [
            safeNum(obj.st[0]),
            Array.isArray(obj.st[1])
              ? obj.st[1]
                  .filter((id): id is string => typeof id === 'string' && id.length <= 24)
                  .slice(0, 60)
              : [],
            Array.isArray(obj.st[2])
              ? obj.st[2]
                  .filter((id): id is string => typeof id === 'string' && id.length <= 24)
                  .slice(0, 60)
              : [],
          ] as [number, string[], string[]],
        }
      : {}),
  };
}

/**
 * Decodes and validates a `FB1-...` Sync Code OR full Magic Link URL.
 * Verifies prefix + checksum before parsing JSON so truncated/invalid codes never crash.
 */
export function decodeProgressSyncCode(rawInput: string): DecodeSyncResult {
  if (!rawInput || !rawInput.trim()) {
    return { ok: false, errorCode: 'empty' };
  }

  const extracted = extractSyncCode(rawInput);
  if (!extracted) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  const firstDash = extracted.indexOf('-');
  const secondDash = extracted.indexOf('-', firstDash + 1);
  if (firstDash !== 3 || secondDash !== 8) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  const checksum = extracted.slice(4, 8);
  const encodedPayload = extracted.slice(9);
  if (!encodedPayload) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  const expectedChecksum = computeChecksum(encodedPayload);
  if (checksum !== expectedChecksum) {
    return { ok: false, errorCode: 'checksum_mismatch' };
  }

  try {
    const jsonStr = decodeBase64UrlUtf8(encodedPayload);
    const parsed = JSON.parse(jsonStr);
    const sanitized = sanitizeDecodedPayload(parsed);
    if (!sanitized) {
      return { ok: false, errorCode: 'corrupted_data' };
    }
    return {
      ok: true,
      code: extracted,
      payload: sanitized,
      summary: getPayloadSummary(sanitized),
    };
  } catch {
    return { ok: false, errorCode: 'corrupted_data' };
  }
}

/**
 * Deterministic fingerprint of the user's current portable sync state.
 * Used to highlight when new progress exists since the last Copy/Share/Restore.
 */
export function getProgressSyncFingerprint(state: AppStateData): string {
  const code = encodeProgressSyncCode(state);
  return computeChecksum(code);
}

/**
 * Returns true if this device already has meaningful local learning progress
 * so incoming Magic Links show a comparison confirmation before overwriting.
 */
export function hasMeaningfulLocalProgress(state: AppStateData): boolean {
  const p = state.profiles[state.activeProfileId];
  return (
    p.xp > 0 ||
    p.completedModules.length > 0 ||
    p.streakDays > 0 ||
    p.weakSpots.length > 0 ||
    p.customCards.length > 0 ||
    p.favoriteCardIds.length > 0 ||
    p.examHistory.length > 0 ||
    p.levelHistory.length > 0 ||
    p.practiceStats.roleplaySimCompleted.length > 0 ||
    (p.examPrep &&
      (p.examPrep.bestOralBand !== null || p.examPrep.completedTaskIds.length > 0)) ||
    (p.streetTraps &&
      (p.streetTraps.bestRapidFireScore > 0 ||
        p.streetTraps.masteredIds.length > 0 ||
        p.streetTraps.bookmarkedIds.length > 0)) ||
    Object.keys(p.srsState).length > 0
  );
}

/**
 * Applies a validated CompactSyncPayload onto the active profile in AppStateData,
 * preserving device-local display toggles while faithfully restoring all portable progress.
 */
export function applySyncedPayloadToState(
  currentState: AppStateData,
  payload: CompactSyncPayload
): AppStateData {
  const pid = currentState.activeProfileId;
  const existing = currentState.profiles[pid];
  const nowIso = new Date().toISOString();

  const restoredSteps: Record<string, ModuleStepId[]> = { ...existing.moduleStepsCompleted };
  for (const modId of payload.m[0]) {
    restoredSteps[modId] = [...ALL_MODULE_STEPS];
  }

  const restoredWeakSpots: WeakSpotItem[] = payload.w.map((tuple, idx) => ({
    id: `sync-ws-${idx}-${computeChecksum(tuple[1] + tuple[2])}`,
    source: compactToSource(tuple[0]),
    promptPt: tuple[1],
    expectedPt: tuple[2],
    correctStreak: tuple[3],
    explanation: tuple[4] || undefined,
    darijaAr: tuple[5] || undefined,
    darijaLat: tuple[6] || undefined,
    moduleId: tuple[7] || undefined,
    createdAt: nowIso,
  }));

  const restoredCustomCards: FlashcardItem[] = payload.p[2].map((tuple, idx) => {
    const category: FlashcardCategory =
      tuple[5] && VALID_CATEGORIES.has(tuple[5] as FlashcardCategory)
        ? (tuple[5] as FlashcardCategory)
        : 'Survival';
    return {
      id: `sync-card-${idx}-${computeChecksum(tuple[0])}`,
      category,
      pt: tuple[0],
      phonetic: tuple[1],
      darijaAr: tuple[2],
      darijaLat: tuple[3],
      meaningEn: tuple[4] || undefined,
      examplePt: tuple[0],
      exampleDarijaAr: tuple[2],
      exampleDarijaLat: tuple[3],
      isCustom: true,
    };
  });

  const voiceGender: VoiceGender = payload.vg === 'm' ? 'male' : 'female';

  const updatedProfile: UserProfile = {
    ...existing,
    name: payload.n,
    dailyGoalMinutes: payload.g,
    xp: payload.x,
    streakDays: payload.s[0],
    lastActiveDate: payload.s[1],
    targetExamDate: payload.ed || existing.targetExamDate,
    voiceGender,
    completedModules: [...payload.m[0]],
    moduleStepsCompleted: restoredSteps,
    moduleScores: { ...payload.m[1] },
    weakSpots: restoredWeakSpots,
    practiceStats: {
      verbsCompleted: payload.v[0],
      dictationsCompleted: payload.v[1],
      speakingCompleted: payload.v[2],
      listenQuizCompleted: payload.v[3],
      matchPairsCompleted: payload.v[4],
      sentenceBuilderCompleted: payload.v[5],
      roleplaysCompleted: [...payload.v[6]],
      roleplaySimCompleted: Array.isArray(payload.rm) ? [...payload.rm] : [],
    },
    favoriteCardIds: [...payload.p[0]],
    savedVocabIds: [...payload.p[1]],
    customCards: restoredCustomCards,
    examPrep: {
      bestOralBand: Array.isArray(payload.ep) ? compactToBand(payload.ep[0]) : null,
      bestOralAverage:
        Array.isArray(payload.ep) && compactToBand(payload.ep[0])
          ? compactToBand(payload.ep[0]) === 'Avançado'
            ? 4.5
            : compactToBand(payload.ep[0]) === 'Intermediário Superior'
            ? 3.7
            : compactToBand(payload.ep[0]) === 'Intermediário'
            ? 2.8
            : 1.6
          : 0,
      completedTaskIds:
        Array.isArray(payload.ep) && Array.isArray(payload.ep[1]) ? [...payload.ep[1]] : [],
      taskScores: {},
      oralHistory: [],
    },
    streetTraps: {
      bestRapidFireScore: Array.isArray(payload.st) ? payload.st[0] : 0,
      bestRapidFireStreak: 0,
      masteredIds:
        Array.isArray(payload.st) && Array.isArray(payload.st[1]) ? [...payload.st[1]] : [],
      bookmarkedIds:
        Array.isArray(payload.st) && Array.isArray(payload.st[2]) ? [...payload.st[2]] : [],
    },
  };

  const nextState: AppStateData = {
    ...currentState,
    uiLanguage: payload.l,
    speechSpeed: payload.sp === 0.75 ? 0.75 : 1.0,
    onboardingCompleted: true,
    profiles: {
      ...currentState.profiles,
      [pid]: updatedProfile,
    },
  };

  return {
    ...nextState,
    lastSyncedFingerprint: getProgressSyncFingerprint(nextState),
  };
}

/**
 * Extracts a `#sync=FB1-...` parameter from a URL hash string (or null if none).
 */
export function extractSyncFromHash(hash: string): string | null {
  if (!hash) return null;
  const idx = hash.indexOf(SYNC_HASH_PREFIX);
  if (idx === -1) return null;
  const rawVal = hash.slice(idx + SYNC_HASH_PREFIX.length).split('&')[0];
  try {
    return decodeURIComponent(rawVal);
  } catch {
    return rawVal;
  }
}
