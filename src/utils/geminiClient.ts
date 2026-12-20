import type {
  AiWritingFeedback,
  CelpeBrasBand,
  LevelCode,
  LevelEvaluationRecord,
  MiniTaskEvaluation,
  OralInterviewEvaluation,
  QuickHelperResult,
  TutorCoachingNote,
  UiLanguage,
} from '../types';
import type { RoleplayCoachingFeedback } from './roleplaySimEngine';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export interface GeminiContentPart {
  text: string;
}

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: GeminiContentPart[];
}

export interface GeminiProxyRequest {
  model?: string;
  contents: string | GeminiContentTurn[];
  config?: Record<string, unknown>;
}

export interface GeminiProxyResponse {
  text: string;
  candidates: unknown[];
}

const VALID_LEVELS = new Set<LevelCode>(['Pre-A1', 'A1', 'A1+', 'A2', 'A2+', 'B1']);

const VALID_CELPE_BANDS = new Set<CelpeBrasBand>([
  'Básico',
  'Intermediário',
  'Intermediário Superior',
  'Avançado',
]);

const VALID_MODULES: Record<string, string> = {
  'mod-01': 'Module 1 — Brazilian Sounds & Survival',
  'mod-02': 'Module 2 — Daily Verbs & "A Gente"',
  'mod-03': 'Module 3 — Past & Future in Daily Brazil',
  'mod-04': 'Module 4 — French Bridge & False Friends',
  'mod-05': 'Module 5 — Supermarket, Padaria & Food',
  'mod-06': 'Module 6 — Getting Around & Neighborhood',
  'mod-07': 'Module 7 — Health, SUS & Pharmacy',
  'mod-08': 'Module 8 — Home, Rent & Daily Services',
  'mod-09': 'Module 9 — Banking, Pix, MEI & Work',
  'mod-10': 'Module 10 — Polícia Federal, CRNM & Docs',
  'mod-11': 'Module 11 — Opinions, Stories & MEC Writing',
  'mod-12': 'Module 12 — MEC Oral & Naturalization Mastery',
};

function uiLangLabel(lang: UiLanguage): string {
  if (lang === 'fr') return 'French';
  if (lang === 'darija') {
    return 'Moroccan Darija (Latin transliteration, e.g. daba, mzyan, khasek, bzaf)';
  }
  if (lang === 'pt') return 'simple Brazilian Portuguese';
  return 'English';
}

function clampScore(v: unknown, fallback = 50): number {
  const num = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function clamp5(v: unknown, fallback = 2.5): number {
  const num = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.round(Math.max(0, Math.min(5, num)) * 10) / 10;
}

/**
 * Strips optional Markdown ```json fences and parses structured JSON safely.
 */
export function parseGeminiJson<T>(rawText: string): T | null {
  if (!rawText || typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!unfenced) return null;
  try {
    return JSON.parse(unfenced) as T;
  } catch {
    return null;
  }
}

/**
 * Builds valid alternating-role multi-turn `contents` for Gemini chat/roleplay calls.
 */
export function buildMultiTurnContents(
  history: Array<{ role: 'user' | 'assistant' | 'npc' | 'model'; text: string }>,
  latestUserText?: string
): GeminiContentTurn[] {
  const turns: GeminiContentTurn[] = [];

  const pushTurn = (role: 'user' | 'model', text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const prev = turns[turns.length - 1];
    if (prev && prev.role === role) {
      prev.parts.push({ text: cleaned });
    } else {
      turns.push({ role, parts: [{ text: cleaned }] });
    }
  };

  for (const item of history) {
    if (!item || typeof item.text !== 'string') continue;
    const mappedRole: 'user' | 'model' = item.role === 'user' ? 'user' : 'model';
    pushTurn(mappedRole, item.text.slice(0, 600));
  }

  if (latestUserText && latestUserText.trim().length > 0) {
    const trimmedLatest = latestUserText.trim().slice(0, 1000);
    const lastTurn = turns[turns.length - 1];
    const lastText = lastTurn?.parts[lastTurn.parts.length - 1]?.text;
    if (!(lastTurn?.role === 'user' && lastText === trimmedLatest)) {
      pushTurn('user', trimmedLatest);
    }
  }

  // Gemini generateContent expects conversations to start with a user turn when possible
  if (turns.length > 0 && turns[0].role === 'model') {
    turns.unshift({
      role: 'user',
      parts: [{ text: 'Olá! Vamos começar a conversa em português do Brasil.' }],
    });
  }

  return turns;
}

/**
 * Shared client helper calling our Vercel serverless proxy at /api/gemini.
 */
export async function callGeminiProxy(
  payload: GeminiProxyRequest,
  options?: { timeoutMs?: number }
): Promise<GeminiProxyResponse> {
  const timeoutMs = options?.timeoutMs ?? 12000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: payload.model || DEFAULT_GEMINI_MODEL,
        contents: payload.contents,
        config: payload.config,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      text?: string;
      candidates?: unknown[];
      error?: string;
    };

    if (!response.ok) {
      throw new Error(data.error || `Gemini proxy error (${response.status})`);
    }

    return {
      text: typeof data.text === 'string' ? data.text : '',
      candidates: Array.isArray(data.candidates) ? data.candidates : [],
    };
  } finally {
    clearTimeout(timer);
  }
}

// 1. AI Tutor Multi-Turn Conversation (ConverseTab)
export async function requestConverseTurn(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  scenarioTitle: string;
  personaName: string;
  uiLang: UiLanguage;
  learnerName: string;
}): Promise<{
  replyPt: string;
  replyPhonetic: string;
  replyTranslation: string;
  replyDarijaAr: string;
  replyDarijaLat: string;
  coaching: TutorCoachingNote;
  source: 'ai';
} | null> {
  const systemInstruction = `You are ${params.personaName.slice(0, 60)}, a warm, encouraging Brazilian Portuguese native speaker living in Brazil roleplaying "${params.scenarioTitle.slice(0, 120)}" with ${params.learnerName.slice(0, 40)}, a Moroccan Darija & French speaker preparing for everyday Brazilian fluency and the MEC naturalization exam.
1. Reply naturally in everyday spoken Brazilian Portuguese (pt-BR, 1-3 short sentences, keep the conversation moving with a friendly follow-up question). NEVER use Portugal Portuguese or outdated "tu/vós" — use natural Brazilian "você" and "a gente".
2. Provide an easy phonetic pronunciation guide for your reply, a translation in ${uiLangLabel(params.uiLang)}, and authentic Moroccan Darija (both Arabic script and Latin 3arbiya — NEVER Modern Standard Arabic or Middle Eastern dialect).
3. Gently evaluate the learner's latest message:
   - If it sounds natural in Brazil, set coaching.isNatural = true, coaching.naturalPt = learner's message, and coaching.explanation = short encouraging note in ${uiLangLabel(params.uiLang)}.
   - If there's a grammar slip, French false friend, or a more natural Brazilian phrasing, set coaching.isNatural = false, coaching.naturalPt = the natural Brazilian version, and coaching.explanation = 1 crisp, friendly sentence in ${uiLangLabel(params.uiLang)}.`;

  const contents = buildMultiTurnContents(params.history.slice(-10), params.message);

  const res = await callGeminiProxy({
    contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          replyPt: { type: 'string' },
          replyPhonetic: { type: 'string' },
          replyTranslation: { type: 'string' },
          replyDarijaAr: { type: 'string' },
          replyDarijaLat: { type: 'string' },
          coaching: {
            type: 'object',
            properties: {
              isNatural: { type: 'boolean' },
              naturalPt: { type: 'string' },
              explanation: { type: 'string' },
              phonetic: { type: 'string' },
              darijaAr: { type: 'string' },
              darijaLat: { type: 'string' },
            },
            required: ['isNatural', 'naturalPt', 'explanation'],
          },
        },
        required: [
          'replyPt',
          'replyPhonetic',
          'replyTranslation',
          'replyDarijaAr',
          'replyDarijaLat',
          'coaching',
        ],
      },
    },
  });

  const parsed = parseGeminiJson<{
    replyPt?: string;
    replyPhonetic?: string;
    replyTranslation?: string;
    replyDarijaAr?: string;
    replyDarijaLat?: string;
    coaching?: TutorCoachingNote;
  }>(res.text);

  if (!parsed?.replyPt || !parsed.coaching) return null;

  return {
    replyPt: parsed.replyPt.trim(),
    replyPhonetic: (parsed.replyPhonetic || '').trim(),
    replyTranslation: (parsed.replyTranslation || '').trim(),
    replyDarijaAr: (parsed.replyDarijaAr || '').trim(),
    replyDarijaLat: (parsed.replyDarijaLat || '').trim(),
    coaching: {
      isNatural: Boolean(parsed.coaching.isNatural),
      naturalPt: (parsed.coaching.naturalPt || params.message).trim(),
      explanation: (parsed.coaching.explanation || '').trim(),
      phonetic: parsed.coaching.phonetic?.trim(),
      darijaAr: parsed.coaching.darijaAr?.trim(),
      darijaLat: parsed.coaching.darijaLat?.trim(),
    },
    source: 'ai',
  };
}

// 2. CEFR / MEC Level Check Evaluation (ConverseTab)
export async function requestLevelEvaluation(params: {
  samples: Array<{ prompt: string; response: string }>;
  mode: 'conversation' | 'guided-test';
  uiLang: UiLanguage;
}): Promise<LevelEvaluationRecord | null> {
  const modulesList = Object.entries(VALID_MODULES)
    .map(([id, title]) => `${id}: ${title}`)
    .join('\n');

  const systemInstruction = `You are a certified Brazilian Portuguese examiner for the MEC Portuguese for Immigrants naturalization exam (Portaria MJSP nº 623/2020, target A2–B1).
Analyze the Moroccan learner's Portuguese responses honestly and encouragingly.
Write strengths, weakness descriptions, and correction explanations in ${uiLangLabel(params.uiLang)}.
Choose level strictly from: Pre-A1, A1, A1+, A2, A2+, B1.
Map each weakness (top 3) to one exact moduleId from this curriculum list:
${modulesList}
Give realistic 0–100 scores for grammar, vocabulary, naturalness, clarity, and overall mecReadinessPercent.
Include up to 5 concrete phrase corrections in authentic Brazilian Portuguese with Moroccan Darija (Arabic + Latin) equivalents.`;

  const transcript = params.samples
    .slice(0, 20)
    .map((s, idx) => `Turn ${idx + 1}\nPrompt: ${s.prompt.slice(0, 300)}\nLearner: ${s.response.slice(0, 600)}`)
    .join('\n\n');

  const res = await callGeminiProxy(
    {
      contents: `Evaluation mode: ${params.mode}\n\nLearner Portuguese samples:\n${transcript}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            level: { type: 'string' },
            levelLabel: { type: 'string' },
            mecReadinessPercent: { type: 'number' },
            skills: {
              type: 'object',
              properties: {
                grammar: { type: 'number' },
                vocabulary: { type: 'number' },
                naturalness: { type: 'number' },
                clarity: { type: 'number' },
              },
              required: ['grammar', 'vocabulary', 'naturalness', 'clarity'],
            },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  issue: { type: 'string' },
                  moduleId: { type: 'string' },
                  moduleTitle: { type: 'string' },
                },
                required: ['issue', 'moduleId', 'moduleTitle'],
              },
            },
            corrections: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string' },
                  naturalPt: { type: 'string' },
                  explanation: { type: 'string' },
                  phonetic: { type: 'string' },
                  darijaAr: { type: 'string' },
                  darijaLat: { type: 'string' },
                },
                required: ['original', 'naturalPt', 'explanation'],
              },
            },
          },
          required: [
            'level',
            'levelLabel',
            'mecReadinessPercent',
            'skills',
            'strengths',
            'weaknesses',
            'corrections',
          ],
        },
      },
    },
    { timeoutMs: 14000 }
  );

  const parsed = parseGeminiJson<{
    level?: string;
    levelLabel?: string;
    mecReadinessPercent?: number;
    skills?: { grammar?: number; vocabulary?: number; naturalness?: number; clarity?: number };
    strengths?: unknown[];
    weaknesses?: Array<{ issue?: string; moduleId?: string; moduleTitle?: string }>;
    corrections?: LevelEvaluationRecord['corrections'];
  }>(res.text);

  if (!parsed?.level) return null;

  const safeLevel: LevelCode = VALID_LEVELS.has(parsed.level as LevelCode)
    ? (parsed.level as LevelCode)
    : 'A1+';

  const safeWeaknesses = Array.isArray(parsed.weaknesses)
    ? parsed.weaknesses.slice(0, 3).map((w) => {
        const modId = w?.moduleId && VALID_MODULES[w.moduleId] ? w.moduleId : 'mod-02';
        return {
          issue: String(w?.issue || 'Review core Brazilian sentence patterns.').slice(0, 220),
          moduleId: modId,
          moduleTitle: VALID_MODULES[modId],
        };
      })
    : [];

  return {
    id: `eval-${Date.now()}`,
    completedAt: new Date().toISOString(),
    mode: params.mode,
    level: safeLevel,
    levelLabel: String(parsed.levelLabel || 'Brazilian Portuguese Learner').slice(0, 80),
    mecReadinessPercent: clampScore(parsed.mecReadinessPercent, 55),
    skills: {
      grammar: clampScore(parsed.skills?.grammar, 55),
      vocabulary: clampScore(parsed.skills?.vocabulary, 55),
      naturalness: clampScore(parsed.skills?.naturalness, 55),
      clarity: clampScore(parsed.skills?.clarity, 55),
    },
    strengths: Array.isArray(parsed.strengths)
      ? parsed.strengths.slice(0, 3).map((s) => String(s).slice(0, 200))
      : [],
    weaknesses: safeWeaknesses,
    corrections: Array.isArray(parsed.corrections) ? parsed.corrections.slice(0, 5) : [],
  };
}

// 3. Floating "How do I say...?" Quick Helper (QuickHelperButton)
export async function requestQuickHelper(params: {
  query: string;
  uiLang: UiLanguage;
}): Promise<QuickHelperResult | null> {
  const systemInstruction = `You are a Brazilian Portuguese everyday communication expert helping a Moroccan Darija & French speaker living in Brazil.
The user will ask how to say something in English, French, Moroccan Darija (Arabic or 3arbiya Latin), or broken Portuguese.
Return:
- naturalPt: the most natural everyday spoken Brazilian Portuguese version (using você/a gente, natural Brazilian idioms).
- formalPt: the polite/formal version for Polícia Federal, doctors, banks, or work.
- phonetic: simple easy-to-read pronunciation guide for naturalPt.
- darijaAr: authentic Moroccan Darija meaning in Arabic script.
- darijaLat: authentic Moroccan Darija meaning in Latin 3arbiya.
- explanation: 1 concise helpful cultural/usage tip in ${uiLangLabel(params.uiLang)}.
- frenchBridge: optional short French cognate or False Friend warning (or empty string).`;

  const res = await callGeminiProxy({
    contents: `How do I say this in Brazil?\n"""\n${params.query.trim().slice(0, 400)}\n"""`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          naturalPt: { type: 'string' },
          formalPt: { type: 'string' },
          phonetic: { type: 'string' },
          darijaAr: { type: 'string' },
          darijaLat: { type: 'string' },
          explanation: { type: 'string' },
          frenchBridge: { type: 'string' },
        },
        required: ['naturalPt', 'formalPt', 'phonetic', 'darijaAr', 'darijaLat', 'explanation'],
      },
    },
  });

  const parsed = parseGeminiJson<Omit<QuickHelperResult, 'source'>>(res.text);
  if (!parsed?.naturalPt) return null;

  return {
    naturalPt: parsed.naturalPt.trim(),
    formalPt: (parsed.formalPt || parsed.naturalPt).trim(),
    phonetic: (parsed.phonetic || '').trim(),
    darijaAr: (parsed.darijaAr || '').trim(),
    darijaLat: (parsed.darijaLat || '').trim(),
    explanation: (parsed.explanation || '').trim(),
    frenchBridge: (parsed.frenchBridge || '').trim(),
    source: 'ai',
  };
}

// 4. Real-Life Brazil Roleplay Simulator Multi-Turn (RoleplaySimulator)
export async function requestRoleplaySimTurn(params: {
  missionTitle: string;
  npcName: string;
  npcRole: string;
  difficulty: 'beginner' | 'natural';
  uiLang: UiLanguage;
  learnerName: string;
  message: string;
  goals: Array<{ id: string; label: string }>;
  completedGoalIds: string[];
  history: Array<{ role: 'user' | 'npc'; text: string }>;
}): Promise<{
  replyPt: string;
  replyPhonetic: string;
  replyTranslation: string;
  replyDarijaAr: string;
  replyDarijaLat: string;
  achievedGoalIds: string[];
  coaching: RoleplayCoachingFeedback;
} | null> {
  const validGoalIds = new Set(params.goals.map((g) => g.id));
  const goalsListing = params.goals
    .map((g) => `- ${g.id} [${params.completedGoalIds.includes(g.id) ? 'DONE' : 'TODO'}]: ${g.label}`)
    .join('\n');

  const systemInstruction = `You are ${params.npcName.slice(0, 50)} (${params.npcRole.slice(0, 60)}) in a realistic Brazilian Portuguese roleplay mission: "${params.missionTitle.slice(0, 100)}".
The learner (${params.learnerName.slice(0, 40)}) is a Moroccan Darija & French speaker living in Brazil.
Pace mode: ${
    params.difficulty === 'beginner'
      ? 'BEGINNER — use simple, clear, short Brazilian Portuguese sentences (1-2 sentences).'
      : 'NATURAL SPEED — speak like an authentic everyday Brazilian using natural "você", "a gente", "tá", "beleza" (1-3 sentences).'
  }

Mission mini-goals:
${goalsListing}

Rules:
1. Reply in-character in authentic Brazilian Portuguese (pt-BR). Gently guide the learner toward the remaining [TODO] goals, or warmly wrap up if all 3 goals are now achieved.
2. Provide replyPhonetic (simple pronunciation guide), replyTranslation in ${uiLangLabel(params.uiLang)}, replyDarijaAr (authentic Moroccan Darija Arabic script — NEVER MSA), and replyDarijaLat (Moroccan Darija Latin 3arbiya).
3. In achievedGoalIds, list EVERY goal id from the mission list that the learner has accomplished (include previously DONE ids plus any newly accomplished ones from the latest message).
4. In coaching, evaluate the learner's latest message:
   - naturalPt: how a native Brazilian would naturally say what the learner meant.
   - quickTip: 1 crisp, friendly sentence in ${uiLangLabel(params.uiLang)} explaining any grammar/vocabulary fix (or praising natural phrasing).
   - hasMistake: true ONLY if there is a real grammar, conjugation, or vocabulary/false-friend error worth reviewing in Weak Spots; false if the message is already natural/correct.`;

  const contents = buildMultiTurnContents(params.history.slice(-8), params.message);

  const res = await callGeminiProxy({
    contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          replyPt: { type: 'string' },
          replyPhonetic: { type: 'string' },
          replyTranslation: { type: 'string' },
          replyDarijaAr: { type: 'string' },
          replyDarijaLat: { type: 'string' },
          achievedGoalIds: { type: 'array', items: { type: 'string' } },
          coaching: {
            type: 'object',
            properties: {
              hasMistake: { type: 'boolean' },
              naturalPt: { type: 'string' },
              quickTip: { type: 'string' },
              darijaAr: { type: 'string' },
              darijaLat: { type: 'string' },
            },
            required: ['hasMistake', 'naturalPt', 'quickTip'],
          },
        },
        required: [
          'replyPt',
          'replyPhonetic',
          'replyTranslation',
          'replyDarijaAr',
          'replyDarijaLat',
          'achievedGoalIds',
          'coaching',
        ],
      },
    },
  });

  const parsed = parseGeminiJson<{
    replyPt?: string;
    replyPhonetic?: string;
    replyTranslation?: string;
    replyDarijaAr?: string;
    replyDarijaLat?: string;
    achievedGoalIds?: unknown[];
    coaching?: Partial<RoleplayCoachingFeedback>;
  }>(res.text);

  if (!parsed?.replyPt) return null;

  const filteredAchieved = Array.isArray(parsed.achievedGoalIds)
    ? Array.from(
        new Set([
          ...params.completedGoalIds,
          ...parsed.achievedGoalIds.filter(
            (id): id is string => typeof id === 'string' && validGoalIds.has(id)
          ),
        ])
      )
    : params.completedGoalIds;

  return {
    replyPt: parsed.replyPt.trim(),
    replyPhonetic: (parsed.replyPhonetic || '').trim(),
    replyTranslation: (parsed.replyTranslation || '').trim(),
    replyDarijaAr: (parsed.replyDarijaAr || '').trim(),
    replyDarijaLat: (parsed.replyDarijaLat || '').trim(),
    achievedGoalIds: filteredAchieved,
    coaching: {
      hasMistake: Boolean(parsed.coaching?.hasMistake),
      naturalPt: String(parsed.coaching?.naturalPt || params.message).trim(),
      quickTip: String(parsed.coaching?.quickTip || '').trim(),
      darijaAr: parsed.coaching?.darijaAr ? String(parsed.coaching.darijaAr).trim() : undefined,
      darijaLat: parsed.coaching?.darijaLat ? String(parsed.coaching.darijaLat).trim() : undefined,
    },
  };
}

// 5. Oral Interview Evaluation (OralInterviewPrep)
export async function requestOralInterviewEvaluation(params: {
  answers: Array<{ topic: string; questionPt: string; answerPt: string }>;
  uiLang: UiLanguage;
  learnerName: string;
}): Promise<OralInterviewEvaluation | null> {
  const systemInstruction = `You are a certified Celpe-Bras and Brazilian Polícia Federal (Portaria MJSP nº 623/2020) oral examiner evaluating ${params.learnerName.slice(0, 40)}, a Moroccan Darija & French speaker living in Brazil.
Grade the 5 oral interview responses honestly and constructively on the 0–5 Celpe-Bras scale:
- comprehension (0–5): how directly and thoroughly the candidate understood and addressed each question.
- fluency (0–5): smoothness, sentence length, natural Brazilian connectors, and flow.
- grammar (0–5): verb conjugations, prepositions/contractions (no/na/pelo), gender/number agreement.
- vocabulary (0–5): range of authentic Brazilian Portuguese words and avoiding French false friends.

Choose band strictly from: "Básico", "Intermediário", "Intermediário Superior", "Avançado".
Provide EXACTLY 3 concrete strengthsFixes items written in ${uiLangLabel(params.uiLang)} (do NOT mix Arabic script and Latin words on the same line; if Darija, write clean Latin 3arbiya).
Extract up to 3 recurring missed grammar/vocabulary structures in weakSpots so the learner can drill them in "My Weak Spots":
- promptPt: short Portuguese prompt or incorrect phrase to fix
- expectedPt: natural Brazilian Portuguese target phrase
- explanation: 1 concise sentence in ${uiLangLabel(params.uiLang)}
- darijaAr: authentic Moroccan Darija Arabic script
- darijaLat: authentic Moroccan Darija Latin 3arbiya`;

  const transcript = params.answers
    .map(
      (a, i) =>
        `Question ${i + 1} (${a.topic.slice(0, 80)}): ${a.questionPt.slice(0, 300)}\nCandidate answer: ${a.answerPt.trim().slice(0, 900) || '(no answer)'}`
    )
    .join('\n\n');

  const res = await callGeminiProxy(
    {
      contents: `Evaluate this 5-question Brazilian Portuguese oral interview:\n\n${transcript}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            scores: {
              type: 'object',
              properties: {
                comprehension: { type: 'number' },
                fluency: { type: 'number' },
                grammar: { type: 'number' },
                vocabulary: { type: 'number' },
              },
              required: ['comprehension', 'fluency', 'grammar', 'vocabulary'],
            },
            band: { type: 'string' },
            strengthsFixes: { type: 'array', items: { type: 'string' } },
            weakSpots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  promptPt: { type: 'string' },
                  expectedPt: { type: 'string' },
                  explanation: { type: 'string' },
                  darijaAr: { type: 'string' },
                  darijaLat: { type: 'string' },
                },
                required: ['promptPt', 'expectedPt', 'explanation'],
              },
            },
          },
          required: ['scores', 'band', 'strengthsFixes', 'weakSpots'],
        },
      },
    },
    { timeoutMs: 14000 }
  );

  const parsed = parseGeminiJson<{
    scores?: { comprehension?: number; fluency?: number; grammar?: number; vocabulary?: number };
    band?: string;
    strengthsFixes?: unknown[];
    weakSpots?: Array<{
      promptPt?: string;
      expectedPt?: string;
      explanation?: string;
      darijaAr?: string;
      darijaLat?: string;
    }>;
  }>(res.text);

  if (!parsed?.scores) return null;

  const comprehension = clamp5(parsed.scores.comprehension, 2.5);
  const fluency = clamp5(parsed.scores.fluency, 2.5);
  const grammar = clamp5(parsed.scores.grammar, 2.5);
  const vocabulary = clamp5(parsed.scores.vocabulary, 2.5);
  const averageScore = Math.round(((comprehension + fluency + grammar + vocabulary) / 4) * 10) / 10;
  const computedBand: CelpeBrasBand =
    averageScore >= 4.25
      ? 'Avançado'
      : averageScore >= 3.25
      ? 'Intermediário Superior'
      : averageScore >= 2.1
      ? 'Intermediário'
      : 'Básico';
  const band: CelpeBrasBand =
    parsed.band && VALID_CELPE_BANDS.has(parsed.band as CelpeBrasBand)
      ? (parsed.band as CelpeBrasBand)
      : computedBand;

  return {
    id: `oral-${Date.now()}`,
    completedAt: new Date().toISOString(),
    scores: { comprehension, fluency, grammar, vocabulary },
    averageScore,
    band,
    strengthsFixes: Array.isArray(parsed.strengthsFixes)
      ? parsed.strengthsFixes.slice(0, 3).map((s) => String(s).slice(0, 240))
      : [],
    weakSpots: Array.isArray(parsed.weakSpots)
      ? parsed.weakSpots
          .filter((w) => w && typeof w.promptPt === 'string' && typeof w.expectedPt === 'string')
          .slice(0, 3)
          .map((w) => ({
            promptPt: String(w.promptPt).slice(0, 140),
            expectedPt: String(w.expectedPt).slice(0, 160),
            explanation: w.explanation ? String(w.explanation).slice(0, 180) : undefined,
            darijaAr: w.darijaAr ? String(w.darijaAr).slice(0, 140) : undefined,
            darijaLat: w.darijaLat ? String(w.darijaLat).slice(0, 140) : undefined,
          }))
      : [],
    source: 'ai',
  };
}

// 6. Celpe-Bras Mini Listening/Reading -> Writing Task Grader (CelpeBrasTasksPrep)
export async function requestMiniTaskGrade(params: {
  taskId: string;
  taskKind: 'listening' | 'reading';
  register: 'formal' | 'semi-formal';
  sourceTextPt: string;
  taskPromptPt: string;
  userText: string;
  uiLang: UiLanguage;
}): Promise<MiniTaskEvaluation | null> {
  const kindLabel =
    params.taskKind === 'listening' ? 'Listening-to-Writing' : 'Reading-to-Writing';
  const systemInstruction = `You are a certified Celpe-Bras writing evaluator grading a ${kindLabel} integrated task (${params.register} register) written by a Moroccan Darija & French speaker living in Brazil.
Evaluate the learner's 4–6 sentence Portuguese reply against the source message and prompt:
- taskCompletionScore (0–5): did they address every requested point clearly and accurately?
- toneScore (0–5): is the register, greeting, politeness, and Brazilian Portuguese phrasing appropriate?
- correctedPt: rewrite the learner's text into clean, natural Brazilian Portuguese (preserving their intent).
- keyImprovements: up to 4 concise { original, improved } pairs showing the most helpful corrections made.
- explanation: 2–3 encouraging, concrete sentences in ${uiLangLabel(params.uiLang)} explaining what worked and what to improve (if Darija, write clean Latin 3arbiya without mixing Arabic script inline).
- weakSpots: up to 3 recurring grammar/vocabulary errors to save into "My Weak Spots" (promptPt, expectedPt, explanation in ${uiLangLabel(params.uiLang)}, darijaAr, darijaLat).`;

  const contents = `Source message (pt-BR):\n${params.sourceTextPt.slice(0, 1200)}\n\nTask prompt:\n${params.taskPromptPt.slice(0, 500)}\n\nLearner's Portuguese reply:\n"""\n${params.userText.trim().slice(0, 2500)}\n"""`;

  const res = await callGeminiProxy(
    {
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            taskCompletionScore: { type: 'number' },
            toneScore: { type: 'number' },
            correctedPt: { type: 'string' },
            keyImprovements: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string' },
                  improved: { type: 'string' },
                },
                required: ['original', 'improved'],
              },
            },
            explanation: { type: 'string' },
            weakSpots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  promptPt: { type: 'string' },
                  expectedPt: { type: 'string' },
                  explanation: { type: 'string' },
                  darijaAr: { type: 'string' },
                  darijaLat: { type: 'string' },
                },
                required: ['promptPt', 'expectedPt', 'explanation'],
              },
            },
          },
          required: [
            'taskCompletionScore',
            'toneScore',
            'correctedPt',
            'keyImprovements',
            'explanation',
            'weakSpots',
          ],
        },
      },
    },
    { timeoutMs: 14000 }
  );

  const parsed = parseGeminiJson<{
    taskCompletionScore?: number;
    toneScore?: number;
    correctedPt?: string;
    keyImprovements?: Array<{ original?: string; improved?: string }>;
    explanation?: string;
    weakSpots?: Array<{
      promptPt?: string;
      expectedPt?: string;
      explanation?: string;
      darijaAr?: string;
      darijaLat?: string;
    }>;
  }>(res.text);

  if (typeof parsed?.taskCompletionScore !== 'number') return null;

  const taskCompletionScore = clamp5(parsed.taskCompletionScore, 3.0);
  const toneScore = clamp5(parsed.toneScore, 3.0);
  const overallScore = Math.round(((taskCompletionScore + toneScore) / 2) * 10) / 10;

  return {
    taskId: params.taskId,
    completedAt: new Date().toISOString(),
    taskCompletionScore,
    toneScore,
    overallScore,
    correctedPt: String(parsed.correctedPt || params.userText).trim(),
    keyImprovements: Array.isArray(parsed.keyImprovements)
      ? parsed.keyImprovements
          .filter((k) => k && typeof k.original === 'string' && typeof k.improved === 'string')
          .slice(0, 5)
          .map((k) => ({
            original: String(k.original).slice(0, 120),
            improved: String(k.improved).slice(0, 140),
          }))
      : [],
    explanation: String(parsed.explanation || '').trim().slice(0, 500),
    weakSpots: Array.isArray(parsed.weakSpots)
      ? parsed.weakSpots
          .filter((w) => w && typeof w.promptPt === 'string' && typeof w.expectedPt === 'string')
          .slice(0, 3)
          .map((w) => ({
            promptPt: String(w.promptPt).slice(0, 140),
            expectedPt: String(w.expectedPt).slice(0, 160),
            explanation: w.explanation ? String(w.explanation).slice(0, 180) : undefined,
            darijaAr: w.darijaAr ? String(w.darijaAr).slice(0, 140) : undefined,
            darijaLat: w.darijaLat ? String(w.darijaLat).slice(0, 140) : undefined,
          }))
      : [],
    source: 'ai',
  };
}

// 7. MEC Mock Exam Writing Correction (ExamTab)
export async function requestMecWritingCorrection(params: {
  text: string;
  promptTitle: string;
  promptInstructions: string;
}): Promise<AiWritingFeedback> {
  const systemInstruction = `Você é um professor brasileiro de Português como Língua de Acolhimento (PLAc) preparando candidatos marroquinos falantes de Darija marroquina e francês para o exame presencial do MEC (Portaria MJSP nº 623/2020).
Avalie o texto escrito pelo aluno em português do Brasil (nível A2–B1).
Explique os erros e melhorias em Darija marroquina AUTÊNTICA (usando palavras como دابا، مزيان، خاصك، علاش، بزاف، واخا — NUNCA árabe clássico ou dialeto do Oriente Médio), fornecendo tanto escrita árabe quanto transliteração latina.
Destaque falsos cognatos com o francês se aparecerem.
Dê uma nota justa de 0 a 10 seguindo critérios oficiais do MEC: adequação ao tema, clareza/coesão, vocabulário e gramática.`;

  const contents = `Tema da redação: ${params.promptTitle.slice(0, 200)}
Instruções: ${params.promptInstructions.slice(0, 400)}

Texto do aluno:
"""
${params.text.trim().slice(0, 3000)}
"""`;

  const res = await callGeminiProxy(
    {
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            scoreOutOf10: {
              type: 'number',
              description: 'Nota de 0 a 10 para o texto segundo critérios do exame MEC.',
            },
            correctedText: {
              type: 'string',
              description: 'Versão corrigida e natural em português do Brasil.',
            },
            summaryDarijaAr: {
              type: 'string',
              description: 'Resumo curto da avaliação em Darija marroquina (escrita árabe).',
            },
            summaryDarijaLat: {
              type: 'string',
              description: 'Resumo curto da avaliação em Darija marroquina (transliteração latina).',
            },
            corrections: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string' },
                  corrected: { type: 'string' },
                  explanationDarijaAr: { type: 'string' },
                  explanationDarijaLat: { type: 'string' },
                },
                required: ['original', 'corrected', 'explanationDarijaAr', 'explanationDarijaLat'],
              },
            },
            frenchWarning: {
              type: 'string',
              description: 'Opcional: aviso sobre falsos cognatos ou interferência do francês, ou string vazia.',
            },
          },
          required: [
            'scoreOutOf10',
            'correctedText',
            'summaryDarijaAr',
            'summaryDarijaLat',
            'corrections',
          ],
        },
      },
    },
    { timeoutMs: 14000 }
  );

  const parsed = parseGeminiJson<AiWritingFeedback>(res.text);
  if (!parsed || typeof parsed.scoreOutOf10 !== 'number') {
    throw new Error('Invalid correction payload from AI service.');
  }

  return {
    scoreOutOf10: Math.max(0, Math.min(10, Math.round(parsed.scoreOutOf10 * 10) / 10)),
    correctedText: String(parsed.correctedText || params.text).trim(),
    summaryDarijaAr: String(parsed.summaryDarijaAr || '').trim(),
    summaryDarijaLat: String(parsed.summaryDarijaLat || '').trim(),
    corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
    frenchWarning: parsed.frenchWarning ? String(parsed.frenchWarning).trim() : '',
  };
}
