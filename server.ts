import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import geminiProxyHandler from './api/gemini';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_UI_LANGS = new Set(['en', 'fr', 'darija', 'pt']);
const ALLOWED_LEVELS = new Set(['Pre-A1', 'A1', 'A1+', 'A2', 'A2+', 'B1']);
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

function sanitizeUiLang(val: unknown): 'en' | 'fr' | 'darija' | 'pt' {
  return typeof val === 'string' && ALLOWED_UI_LANGS.has(val)
    ? (val as 'en' | 'fr' | 'darija' | 'pt')
    : 'en';
}

function uiLangLabel(lang: 'en' | 'fr' | 'darija' | 'pt'): string {
  if (lang === 'fr') return 'French';
  if (lang === 'darija') return 'Moroccan Darija (Latin transliteration, e.g. daba, mzyan, khasek, bzaf)';
  if (lang === 'pt') return 'simple Brazilian Portuguese';
  return 'English';
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function clampScore(v: unknown, fallback = 50): number {
  const num = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function hasValidApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

let aiBackoffUntil = 0;

function isAiBackedOff(): boolean {
  return Date.now() < aiBackoffUntil;
}

function withTimeout<T>(factory: () => Promise<T>, ms = 6500): Promise<T> {
  if (isAiBackedOff()) {
    return Promise.reject(new Error('AI_OFFLINE_BACKOFF'));
  }
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      aiBackoffUntil = Date.now() + 60_000;
      reject(new Error('AI_TIMEOUT'));
    }, ms);
    factory().then(
      (val) => {
        clearTimeout(timer);
        aiBackoffUntil = 0;
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiTutorAvailable: Boolean(hasValidApiKey()),
    });
  });

  // Mount the exact same Vercel serverless handler locally so /api/gemini works identically in dev & production
  app.all('/api/gemini', (req, res) => {
    void geminiProxyHandler(req, res);
  });

  app.post('/api/correct-writing', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'O corretor com IA não está configurado neste ambiente. Você pode continuar usando a rubrica offline e o modelo de resposta normalmente.',
      });
      return;
    }

    const { text, promptTitle, promptInstructions } = req.body as {
      text?: string;
      promptTitle?: string;
      promptInstructions?: string;
    };

    if (!text || typeof text !== 'string' || text.trim().length < 10) {
      res.status(400).json({
        error: 'Escreva pelo menos 10 caracteres em português para receber correção.',
      });
      return;
    }

    try {
      const ai = createGeminiClient(apiKey);

      const systemInstruction = `Você é um professor brasileiro de Português como Língua de Acolhimento (PLAc) preparando candidatos marroquinos falantes de Darija marroquina e francês para o exame presencial do MEC (Portaria MJSP nº 623/2020).
Avalie o texto escrito pelo aluno em português do Brasil (nível A2–B1).
Explique os erros e melhorias em Darija marroquina AUTÊNTICA (usando palavras como دابا، مزيان، خاصك، علاش، بزاف، واخا — NUNCA árabe clássico ou dialeto do Oriente Médio), fornecendo tanto escrita árabe quanto transliteração latina.
Destaque falsos cognatos com o francês se aparecerem.
Dê uma nota justa de 0 a 10 seguindo critérios oficiais do MEC: adequação ao tema, clareza/coesão, vocabulário e gramática.`;

      const userPrompt = `Tema da redação: ${String(promptTitle || 'Prática livre em Português do Brasil').slice(0, 200)}
Instruções: ${String(promptInstructions || 'Escreva um texto claro e natural em português brasileiro.').slice(0, 400)}

Texto do aluno:
"""
${text.trim().slice(0, 3000)}
"""`;

      const response = await withTimeout(
        () => ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scoreOutOf10: {
                type: Type.NUMBER,
                description: 'Nota de 0 a 10 para o texto segundo critérios do exame MEC.',
              },
              correctedText: {
                type: Type.STRING,
                description: 'Versão corrigida e natural em português do Brasil.',
              },
              summaryDarijaAr: {
                type: Type.STRING,
                description: 'Resumo curto da avaliação em Darija marroquina (escrita árabe).',
              },
              summaryDarijaLat: {
                type: Type.STRING,
                description: 'Resumo curto da avaliação em Darija marroquina (transliteração latina).',
              },
              corrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    corrected: { type: Type.STRING },
                    explanationDarijaAr: { type: Type.STRING },
                    explanationDarijaLat: { type: Type.STRING },
                  },
                },
              },
              frenchWarning: {
                type: Type.STRING,
                description: 'Opcional: aviso sobre falsos cognatos ou interferência do francês, ou string vazia.',
              },
            },
          },
        },
        }),
        9000
      );

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch {
      res.status(502).json({
        error: 'Não foi possível concluir a correção automática agora. Use a rubrica de autoavaliação offline abaixo.',
      });
    }
  });

  app.post('/api/converse', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'AI tutor not configured.' });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      scenarioTitle?: unknown;
      personaName?: unknown;
      uiLang?: unknown;
      learnerName?: unknown;
    };

    if (typeof body.message !== 'string' || body.message.trim().length === 0 || body.message.trim().length > 1000) {
      res.status(400).json({ error: 'Message must be a non-empty string up to 1000 characters.' });
      return;
    }

    const uiLang = sanitizeUiLang(body.uiLang);
    const scenarioTitle = typeof body.scenarioTitle === 'string' ? body.scenarioTitle.slice(0, 120) : 'Free Conversation';
    const personaName = typeof body.personaName === 'string' ? body.personaName.slice(0, 60) : 'Camila';
    const learnerName = typeof body.learnerName === 'string' ? body.learnerName.slice(0, 40) : 'Learner';
    const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const safeHistory = rawHistory
      .filter(
        (m): m is { role: string; text: string } =>
          Boolean(m && typeof m === 'object' && typeof (m as { text?: unknown }).text === 'string')
      )
      .map((m) => `${m.role === 'user' ? learnerName : personaName}: ${m.text.slice(0, 300)}`)
      .join('\n');

    try {
      const ai = createGeminiClient(apiKey);
      const systemInstruction = `You are ${personaName}, a warm, encouraging Brazilian Portuguese native speaker living in Brazil roleplaying "${scenarioTitle}" with ${learnerName}, a Moroccan Darija & French speaker preparing for everyday Brazilian fluency and the MEC naturalization exam.
1. Reply naturally in everyday spoken Brazilian Portuguese (pt-BR, 1-3 short sentences, keep the conversation moving with a friendly follow-up question). NEVER use Portugal Portuguese or outdated "tu/vós" — use natural Brazilian "você" and "a gente".
2. Provide an easy phonetic pronunciation guide for your reply, a translation in ${uiLangLabel(uiLang)}, and authentic Moroccan Darija (both Arabic script and Latin 3arbiya — NEVER Modern Standard Arabic or Middle Eastern dialect).
3. Gently evaluate the learner's latest message:
   - If it sounds natural in Brazil, set coaching.isNatural = true, coaching.naturalPt = learner's message, and coaching.explanation = short encouraging note in ${uiLangLabel(uiLang)}.
   - If there's a grammar slip, French false friend, or a more natural Brazilian phrasing, set coaching.isNatural = false, coaching.naturalPt = the natural Brazilian version, and coaching.explanation = 1 crisp, friendly sentence in ${uiLangLabel(uiLang)}.`;

      const userPrompt = `Conversation so far:\n${safeHistory || '(Start of conversation)'}\n\nLatest learner message:\n"""\n${body.message.trim()}\n"""`;

      const response = await withTimeout(
        () => ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                replyPt: { type: Type.STRING },
                replyPhonetic: { type: Type.STRING },
                replyTranslation: { type: Type.STRING },
                replyDarijaAr: { type: Type.STRING },
                replyDarijaLat: { type: Type.STRING },
                coaching: {
                  type: Type.OBJECT,
                  properties: {
                    isNatural: { type: Type.BOOLEAN },
                    naturalPt: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    phonetic: { type: Type.STRING },
                    darijaAr: { type: Type.STRING },
                    darijaLat: { type: Type.STRING },
                  },
                  required: ['isNatural', 'naturalPt', 'explanation'],
                },
              },
              required: ['replyPt', 'replyPhonetic', 'replyTranslation', 'replyDarijaAr', 'replyDarijaLat', 'coaching'],
            },
          },
        }),
        8000
      );

      const parsed = JSON.parse((response.text ?? '').trim());
      res.json({ ...parsed, source: 'ai' });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live tutor unavailable; using offline coach.' });
    }
  });

  app.post('/api/evaluate-level', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'AI evaluator not configured.' });
      return;
    }

    const body = req.body as {
      samples?: unknown;
      mode?: unknown;
      uiLang?: unknown;
    };

    if (!Array.isArray(body.samples) || body.samples.length === 0 || body.samples.length > 20) {
      res.status(400).json({ error: 'Provide between 1 and 20 response samples.' });
      return;
    }

    const safeSamples = body.samples
      .filter(
        (s): s is { prompt: string; response: string } =>
          Boolean(
            s &&
              typeof s === 'object' &&
              typeof (s as { response?: unknown }).response === 'string' &&
              (s as { response: string }).response.trim().length > 0
          )
      )
      .map((s) => ({
        prompt: String((s as { prompt?: unknown }).prompt || '').slice(0, 300),
        response: s.response.trim().slice(0, 600),
      }));

    if (safeSamples.length === 0) {
      res.status(400).json({ error: 'At least one non-empty learner response is required.' });
      return;
    }

    const uiLang = sanitizeUiLang(body.uiLang);
    const mode = body.mode === 'guided-test' ? 'guided-test' : 'conversation';

    try {
      const ai = createGeminiClient(apiKey);
      const modulesList = Object.entries(VALID_MODULES)
        .map(([id, title]) => `${id}: ${title}`)
        .join('\n');

      const systemInstruction = `You are a certified Brazilian Portuguese examiner for the MEC Portuguese for Immigrants naturalization exam (Portaria MJSP nº 623/2020, target A2–B1).
Analyze the Moroccan learner's Portuguese responses honestly and encouragingly.
Write strengths, weakness descriptions, and correction explanations in ${uiLangLabel(uiLang)}.
Choose level strictly from: Pre-A1, A1, A1+, A2, A2+, B1.
Map each weakness (top 3) to one exact moduleId from this curriculum list:
${modulesList}
Give realistic 0–100 scores for grammar, vocabulary, naturalness, clarity, and overall mecReadinessPercent.
Include up to 5 concrete phrase corrections in authentic Brazilian Portuguese with Moroccan Darija (Arabic + Latin) equivalents.`;

      const transcript = safeSamples
        .map((s, idx) => `Turn ${idx + 1}\nPrompt: ${s.prompt}\nLearner: ${s.response}`)
        .join('\n\n');

      const response = await withTimeout(
        () => ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Evaluation mode: ${mode}\n\nLearner Portuguese samples:\n${transcript}`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.STRING },
                levelLabel: { type: Type.STRING },
                mecReadinessPercent: { type: Type.NUMBER },
                skills: {
                  type: Type.OBJECT,
                  properties: {
                    grammar: { type: Type.NUMBER },
                    vocabulary: { type: Type.NUMBER },
                    naturalness: { type: Type.NUMBER },
                    clarity: { type: Type.NUMBER },
                  },
                  required: ['grammar', 'vocabulary', 'naturalness', 'clarity'],
                },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      issue: { type: Type.STRING },
                      moduleId: { type: Type.STRING },
                      moduleTitle: { type: Type.STRING },
                    },
                    required: ['issue', 'moduleId', 'moduleTitle'],
                  },
                },
                corrections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      naturalPt: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      phonetic: { type: Type.STRING },
                      darijaAr: { type: Type.STRING },
                      darijaLat: { type: Type.STRING },
                    },
                    required: ['original', 'naturalPt', 'explanation'],
                  },
                },
              },
              required: ['level', 'levelLabel', 'mecReadinessPercent', 'skills', 'strengths', 'weaknesses', 'corrections'],
            },
          },
        }),
        9000
      );

      const parsed = JSON.parse((response.text ?? '').trim());
      const safeLevel = ALLOWED_LEVELS.has(parsed.level) ? parsed.level : 'A1+';
      const safeWeaknesses = Array.isArray(parsed.weaknesses)
        ? parsed.weaknesses.slice(0, 3).map((w: { issue?: string; moduleId?: string; moduleTitle?: string }) => {
            const modId = w.moduleId && VALID_MODULES[w.moduleId] ? w.moduleId : 'mod-02';
            return {
              issue: String(w.issue || 'Review core Brazilian sentence patterns.').slice(0, 220),
              moduleId: modId,
              moduleTitle: VALID_MODULES[modId],
            };
          })
        : [];

      res.json({
        id: `eval-${Date.now()}`,
        completedAt: new Date().toISOString(),
        mode,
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
          ? parsed.strengths.slice(0, 3).map((s: unknown) => String(s).slice(0, 200))
          : [],
        weaknesses: safeWeaknesses,
        corrections: Array.isArray(parsed.corrections) ? parsed.corrections.slice(0, 5) : [],
        source: 'ai',
      });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live evaluator unavailable; using offline assessment.' });
    }
  });

  app.post('/api/quick-helper', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'Quick helper AI not configured.' });
      return;
    }

    const body = req.body as { query?: unknown; uiLang?: unknown };
    if (typeof body.query !== 'string' || body.query.trim().length < 2 || body.query.trim().length > 400) {
      res.status(400).json({ error: 'Query must be between 2 and 400 characters.' });
      return;
    }

    const safeQuery = body.query.trim();
    const uiLang = sanitizeUiLang(body.uiLang);

    try {
      const ai = createGeminiClient(apiKey);
      const systemInstruction = `You are a Brazilian Portuguese everyday communication expert helping a Moroccan Darija & French speaker living in Brazil.
The user will ask how to say something in English, French, Moroccan Darija (Arabic or 3arbiya Latin), or broken Portuguese.
Return:
- naturalPt: the most natural everyday spoken Brazilian Portuguese version (using você/a gente, natural Brazilian idioms).
- formalPt: the polite/formal version for Polícia Federal, doctors, banks, or work.
- phonetic: simple easy-to-read pronunciation guide for naturalPt.
- darijaAr: authentic Moroccan Darija meaning in Arabic script.
- darijaLat: authentic Moroccan Darija meaning in Latin 3arbiya.
- explanation: 1 concise helpful cultural/usage tip in ${uiLangLabel(uiLang)}.
- frenchBridge: optional short French cognate or False Friend warning (or empty string).`;

      const response = await withTimeout(
        () => ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `How do I say this in Brazil?\n"""\n${safeQuery}\n"""`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                naturalPt: { type: Type.STRING },
                formalPt: { type: Type.STRING },
                phonetic: { type: Type.STRING },
                darijaAr: { type: Type.STRING },
                darijaLat: { type: Type.STRING },
                explanation: { type: Type.STRING },
                frenchBridge: { type: Type.STRING },
              },
              required: ['naturalPt', 'formalPt', 'phonetic', 'darijaAr', 'darijaLat', 'explanation'],
            },
          },
        }),
        8000
      );

      const parsed = JSON.parse((response.text ?? '').trim());
      res.json({ ...parsed, source: 'ai' });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live helper unavailable; using offline matcher.' });
    }
  });

  app.post('/api/roleplay-sim', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'Roleplay simulator AI not configured.' });
      return;
    }

    const body = req.body as {
      missionId?: unknown;
      missionTitle?: unknown;
      npcName?: unknown;
      npcRole?: unknown;
      difficulty?: unknown;
      uiLang?: unknown;
      learnerName?: unknown;
      message?: unknown;
      goals?: unknown;
      completedGoalIds?: unknown;
      history?: unknown;
    };

    if (typeof body.message !== 'string' || body.message.trim().length === 0 || body.message.trim().length > 800) {
      res.status(400).json({ error: 'Message must be a non-empty string up to 800 characters.' });
      return;
    }

    const uiLang = sanitizeUiLang(body.uiLang);
    const difficulty = body.difficulty === 'beginner' ? 'beginner' : 'natural';
    const missionTitle = typeof body.missionTitle === 'string' ? body.missionTitle.slice(0, 100) : 'Real-Life Brazil';
    const npcName = typeof body.npcName === 'string' ? body.npcName.slice(0, 50) : 'Marcos';
    const npcRole = typeof body.npcRole === 'string' ? body.npcRole.slice(0, 60) : 'Local Brazilian';
    const learnerName = typeof body.learnerName === 'string' ? body.learnerName.slice(0, 40) : 'Learner';

    const safeGoals = Array.isArray(body.goals)
      ? body.goals
          .filter(
            (g): g is { id: string; label: string } =>
              Boolean(
                g &&
                  typeof g === 'object' &&
                  typeof (g as { id?: unknown }).id === 'string' &&
                  typeof (g as { label?: unknown }).label === 'string'
              )
          )
          .slice(0, 5)
          .map((g) => ({ id: g.id.slice(0, 30), label: g.label.slice(0, 160) }))
      : [];

    const validGoalIds = new Set(safeGoals.map((g) => g.id));
    const alreadyDone = Array.isArray(body.completedGoalIds)
      ? body.completedGoalIds.filter((id): id is string => typeof id === 'string' && validGoalIds.has(id))
      : [];

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (m): m is { role: string; text: string } =>
              Boolean(m && typeof m === 'object' && typeof (m as { text?: unknown }).text === 'string')
          )
          .map((m) => `${m.role === 'user' ? learnerName : npcName}: ${m.text.slice(0, 260)}`)
          .join('\n')
      : '';

    try {
      const ai = createGeminiClient(apiKey);
      const goalsListing = safeGoals
        .map((g) => `- ${g.id} [${alreadyDone.includes(g.id) ? 'DONE' : 'TODO'}]: ${g.label}`)
        .join('\n');

      const systemInstruction = `You are ${npcName} (${npcRole}) in a realistic Brazilian Portuguese roleplay mission: "${missionTitle}".
The learner (${learnerName}) is a Moroccan Darija & French speaker living in Brazil.
Pace mode: ${difficulty === 'beginner' ? 'BEGINNER — use simple, clear, short Brazilian Portuguese sentences (1-2 sentences).' : 'NATURAL SPEED — speak like an authentic everyday Brazilian using natural "você", "a gente", "tá", "beleza" (1-3 sentences).'}

Mission mini-goals:
${goalsListing}

Rules:
1. Reply in-character in authentic Brazilian Portuguese (pt-BR). Gently guide the learner toward the remaining [TODO] goals, or warmly wrap up if all 3 goals are now achieved.
2. Provide replyPhonetic (simple pronunciation guide), replyTranslation in ${uiLangLabel(uiLang)}, replyDarijaAr (authentic Moroccan Darija Arabic script — NEVER MSA), and replyDarijaLat (Moroccan Darija Latin 3arbiya).
3. In achievedGoalIds, list EVERY goal id from the mission list that the learner has accomplished (include previously DONE ids plus any newly accomplished ones from the latest message).
4. In coaching, evaluate the learner's latest message:
   - naturalPt: how a native Brazilian would naturally say what the learner meant.
   - quickTip: 1 crisp, friendly sentence in ${uiLangLabel(uiLang)} explaining any grammar/vocabulary fix (or praising natural phrasing).
   - hasMistake: true ONLY if there is a real grammar, conjugation, or vocabulary/false-friend error worth reviewing in Weak Spots; false if the message is already natural/correct.`;

      const userPrompt = `Conversation so far:\n${safeHistory || '(Start of mission)'}\n\nLatest learner message:\n"""\n${body.message.trim()}\n"""`;

      const interaction = await withTimeout(
        () =>
          ai.interactions.create({
            model: 'gemini-helium',
            input: userPrompt,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  replyPt: { type: 'string' },
                  replyPhonetic: { type: 'string' },
                  replyTranslation: { type: 'string' },
                  replyDarijaAr: { type: 'string' },
                  replyDarijaLat: { type: 'string' },
                  achievedGoalIds: {
                    type: 'array',
                    items: { type: 'string' },
                  },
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
          }),
        8500
      );

      const rawText = (interaction.output_text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        replyPt?: string;
        replyPhonetic?: string;
        replyTranslation?: string;
        replyDarijaAr?: string;
        replyDarijaLat?: string;
        achievedGoalIds?: unknown[];
        coaching?: {
          hasMistake?: boolean;
          naturalPt?: string;
          quickTip?: string;
          darijaAr?: string;
          darijaLat?: string;
        };
      };

      const filteredAchieved = Array.isArray(parsed.achievedGoalIds)
        ? Array.from(
            new Set([
              ...alreadyDone,
              ...parsed.achievedGoalIds.filter(
                (id): id is string => typeof id === 'string' && validGoalIds.has(id)
              ),
            ])
          )
        : alreadyDone;

      res.json({
        replyPt: String(parsed.replyPt || '').trim(),
        replyPhonetic: String(parsed.replyPhonetic || '').trim(),
        replyTranslation: String(parsed.replyTranslation || '').trim(),
        replyDarijaAr: String(parsed.replyDarijaAr || '').trim(),
        replyDarijaLat: String(parsed.replyDarijaLat || '').trim(),
        achievedGoalIds: filteredAchieved,
        coaching: {
          hasMistake: Boolean(parsed.coaching?.hasMistake),
          naturalPt: String(parsed.coaching?.naturalPt || body.message.trim()).trim(),
          quickTip: String(parsed.coaching?.quickTip || '').trim(),
          darijaAr: parsed.coaching?.darijaAr ? String(parsed.coaching.darijaAr).trim() : undefined,
          darijaLat: parsed.coaching?.darijaLat ? String(parsed.coaching.darijaLat).trim() : undefined,
        },
        source: 'ai',
      });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live roleplay simulator unavailable; using offline engine.' });
    }
  });

  app.post('/api/exam-oral-eval', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'Oral exam AI evaluator not configured.' });
      return;
    }

    const body = req.body as {
      answers?: unknown;
      uiLang?: unknown;
      learnerName?: unknown;
    };

    if (!Array.isArray(body.answers) || body.answers.length === 0 || body.answers.length > 6) {
      res.status(400).json({ error: 'Provide 1 to 6 interview answers.' });
      return;
    }

    const safeAnswers = body.answers
      .filter(
        (a): a is { topic: string; questionPt: string; answerPt: string } =>
          Boolean(
            a &&
              typeof a === 'object' &&
              typeof (a as { questionPt?: unknown }).questionPt === 'string' &&
              typeof (a as { answerPt?: unknown }).answerPt === 'string'
          )
      )
      .map((a) => ({
        topic: String((a as { topic?: unknown }).topic || '').slice(0, 80),
        questionPt: a.questionPt.slice(0, 300),
        answerPt: a.answerPt.trim().slice(0, 900),
      }));

    if (safeAnswers.every((a) => a.answerPt.length < 3)) {
      res.status(400).json({ error: 'At least one non-empty answer is required.' });
      return;
    }

    const uiLang = sanitizeUiLang(body.uiLang);
    const learnerName = typeof body.learnerName === 'string' ? body.learnerName.slice(0, 40) : 'Learner';

    const clamp5 = (val: unknown, fb = 2.5) => {
      const n = typeof val === 'number' && Number.isFinite(val) ? val : fb;
      return Math.round(Math.max(0, Math.min(5, n)) * 10) / 10;
    };

    const validBands = new Set([
      'Básico',
      'Intermediário',
      'Intermediário Superior',
      'Avançado',
    ]);

    try {
      const ai = createGeminiClient(apiKey);
      const systemInstruction = `You are a certified Celpe-Bras and Brazilian Polícia Federal (Portaria MJSP nº 623/2020) oral examiner evaluating ${learnerName}, a Moroccan Darija & French speaker living in Brazil.
Grade the 5 oral interview responses honestly and constructively on the 0–5 Celpe-Bras scale:
- comprehension (0–5): how directly and thoroughly the candidate understood and addressed each question.
- fluency (0–5): smoothness, sentence length, natural Brazilian connectors, and flow.
- grammar (0–5): verb conjugations, prepositions/contractions (no/na/pelo), gender/number agreement.
- vocabulary (0–5): range of authentic Brazilian Portuguese words and avoiding French false friends.

Choose band strictly from: "Básico", "Intermediário", "Intermediário Superior", "Avançado".
Provide EXACTLY 3 concrete strengthsFixes items written in ${uiLangLabel(uiLang)} (do NOT mix Arabic script and Latin words on the same line; if Darija, write clean Latin 3arbiya).
Extract up to 3 recurring missed grammar/vocabulary structures in weakSpots so the learner can drill them in "My Weak Spots":
- promptPt: short Portuguese prompt or incorrect phrase to fix
- expectedPt: natural Brazilian Portuguese target phrase
- explanation: 1 concise sentence in ${uiLangLabel(uiLang)}
- darijaAr: authentic Moroccan Darija Arabic script
- darijaLat: authentic Moroccan Darija Latin 3arbiya`;

      const transcript = safeAnswers
        .map(
          (a, i) =>
            `Question ${i + 1} (${a.topic}): ${a.questionPt}\nCandidate answer: ${a.answerPt || '(no answer)'}`
        )
        .join('\n\n');

      const interaction = await withTimeout(
        () =>
          ai.interactions.create({
            model: 'gemini-helium',
            input: `Evaluate this 5-question Brazilian Portuguese oral interview:\n\n${transcript}`,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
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
                  strengthsFixes: {
                    type: 'array',
                    items: { type: 'string' },
                  },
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
          }),
        9500
      );

      const parsed = JSON.parse((interaction.output_text ?? '').trim()) as {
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
      };

      const comprehension = clamp5(parsed.scores?.comprehension, 2.5);
      const fluency = clamp5(parsed.scores?.fluency, 2.5);
      const grammar = clamp5(parsed.scores?.grammar, 2.5);
      const vocabulary = clamp5(parsed.scores?.vocabulary, 2.5);
      const averageScore = Math.round(((comprehension + fluency + grammar + vocabulary) / 4) * 10) / 10;
      const computedBand =
        averageScore >= 4.25
          ? 'Avançado'
          : averageScore >= 3.25
          ? 'Intermediário Superior'
          : averageScore >= 2.1
          ? 'Intermediário'
          : 'Básico';
      const band = parsed.band && validBands.has(parsed.band) ? parsed.band : computedBand;

      const strengthsFixes = Array.isArray(parsed.strengthsFixes)
        ? parsed.strengthsFixes.slice(0, 3).map((s) => String(s).slice(0, 240))
        : [];
      const weakSpots = Array.isArray(parsed.weakSpots)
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
        : [];

      res.json({
        id: `oral-${Date.now()}`,
        completedAt: new Date().toISOString(),
        scores: { comprehension, fluency, grammar, vocabulary },
        averageScore,
        band,
        strengthsFixes,
        weakSpots,
        source: 'ai',
      });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live oral evaluator unavailable; using offline rubric.' });
    }
  });

  app.post('/api/exam-task-grade', async (req, res) => {
    const apiKey = hasValidApiKey();
    if (!apiKey) {
      res.status(200).json({ offlineFallback: true, error: 'Writing task AI grader not configured.' });
      return;
    }

    const body = req.body as {
      taskId?: unknown;
      taskKind?: unknown;
      register?: unknown;
      sourceTextPt?: unknown;
      taskPromptPt?: unknown;
      userText?: unknown;
      uiLang?: unknown;
    };

    if (typeof body.userText !== 'string' || body.userText.trim().length < 20 || body.userText.trim().length > 2500) {
      res.status(400).json({ error: 'Response must be between 20 and 2500 characters.' });
      return;
    }

    const uiLang = sanitizeUiLang(body.uiLang);
    const taskId = typeof body.taskId === 'string' ? body.taskId.slice(0, 40) : 'task';
    const taskKind = body.taskKind === 'listening' ? 'Listening-to-Writing' : 'Reading-to-Writing';
    const register = body.register === 'formal' ? 'formal' : 'semi-formal';
    const sourceTextPt = typeof body.sourceTextPt === 'string' ? body.sourceTextPt.slice(0, 1200) : '';
    const taskPromptPt = typeof body.taskPromptPt === 'string' ? body.taskPromptPt.slice(0, 500) : '';
    const userText = body.userText.trim();

    const clamp5 = (val: unknown, fb = 2.5) => {
      const n = typeof val === 'number' && Number.isFinite(val) ? val : fb;
      return Math.round(Math.max(0, Math.min(5, n)) * 10) / 10;
    };

    try {
      const ai = createGeminiClient(apiKey);
      const systemInstruction = `You are a certified Celpe-Bras writing evaluator grading a ${taskKind} integrated task (${register} register) written by a Moroccan Darija & French speaker living in Brazil.
Evaluate the learner's 4–6 sentence Portuguese reply against the source message and prompt:
- taskCompletionScore (0–5): did they address every requested point clearly and accurately?
- toneScore (0–5): is the register, greeting, politeness, and Brazilian Portuguese phrasing appropriate?
- correctedPt: rewrite the learner's text into clean, natural Brazilian Portuguese (preserving their intent).
- keyImprovements: up to 4 concise { original, improved } pairs showing the most helpful corrections made.
- explanation: 2–3 encouraging, concrete sentences in ${uiLangLabel(uiLang)} explaining what worked and what to improve (if Darija, write clean Latin 3arbiya without mixing Arabic script inline).
- weakSpots: up to 3 recurring grammar/vocabulary errors to save into "My Weak Spots" (promptPt, expectedPt, explanation in ${uiLangLabel(uiLang)}, darijaAr, darijaLat).`;

      const inputPrompt = `Source message (pt-BR):\n${sourceTextPt}\n\nTask prompt:\n${taskPromptPt}\n\nLearner's Portuguese reply:\n"""\n${userText}\n"""`;

      const interaction = await withTimeout(
        () =>
          ai.interactions.create({
            model: 'gemini-helium',
            input: inputPrompt,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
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
          }),
        9500
      );

      const parsed = JSON.parse((interaction.output_text ?? '').trim()) as {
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
      };

      const taskCompletionScore = clamp5(parsed.taskCompletionScore, 3.0);
      const toneScore = clamp5(parsed.toneScore, 3.0);
      const overallScore = Math.round(((taskCompletionScore + toneScore) / 2) * 10) / 10;

      res.json({
        taskId,
        completedAt: new Date().toISOString(),
        taskCompletionScore,
        toneScore,
        overallScore,
        correctedPt: String(parsed.correctedPt || userText).trim(),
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
      });
    } catch {
      res.status(200).json({ offlineFallback: true, error: 'Live task grader unavailable; using offline evaluator.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    // Prevent Vite's client script from opening an unreachable HMR WebSocket in
    // middlewareMode (Cloud Run only proxies port 3000, not port 24678) while
    // keeping CSS injection (updateStyle/removeStyle) and createHotContext intact.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const search = url.slice(pathname.length).replace(/#.*$/, '');
  const hash = url.slice(pathname.length + search.length);
  return pathname + (search ? search + '&' : '?') + queryToInject + hash;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: false,
          ws: false,
          watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
        },
        appType: 'spa',
      })
    );

    vitePromise.catch((err) => {
      console.error('Vite middleware initialization failed:', err);
    });

    app.use((req, res, next) => {
      vitePromise
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FalaBrasil server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FalaBrasil server:', err);
  process.exit(1);
});
