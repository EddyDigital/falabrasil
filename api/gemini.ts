import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const MODEL_NAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function sendJson(res: any, statusCode: number, payload: Record<string, unknown>) {
  if (typeof res?.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  if (typeof res?.status === 'function') {
    return res.status(statusCode).json(payload);
  }
  if (typeof res?.end === 'function') {
    res.statusCode = statusCode;
    res.end(JSON.stringify(payload));
  }
}

function parseRequestBody(rawBody: unknown): Record<string, unknown> | null {
  if (!rawBody) return null;
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  if (typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return rawBody as Record<string, unknown>;
  }
  return null;
}

function hasValidContents(contents: unknown): boolean {
  if (typeof contents === 'string') {
    return contents.trim().length > 0;
  }
  if (Array.isArray(contents)) {
    return contents.length > 0;
  }
  if (contents && typeof contents === 'object') {
    return Object.keys(contents as Record<string, unknown>).length > 0;
  }
  return false;
}

export default async function handler(req: any, res: any) {
  if (req?.method !== 'POST') {
    if (typeof res?.setHeader === 'function') {
      res.setHeader('Allow', 'POST');
    }
    return sendJson(res, 405, {
      error: 'Method not allowed. Use POST.',
    });
  }

  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return sendJson(res, 500, {
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  const body = parseRequestBody(req?.body);
  if (!body) {
    return sendJson(res, 400, {
      error: 'Request body must be a valid JSON object.',
    });
  }

  const { model, contents, config } = body;

  if (!hasValidContents(contents)) {
    return sendJson(res, 400, {
      error: 'Missing or empty "contents" field in request body.',
    });
  }

  let resolvedModel = DEFAULT_MODEL;
  if (model !== undefined && model !== null && model !== '') {
    if (typeof model !== 'string' || !MODEL_NAME_PATTERN.test(model.trim()) || model.trim().length > 80) {
      return sendJson(res, 400, {
        error: 'Invalid "model" parameter.',
      });
    }
    resolvedModel = model.trim();
  }

  if (config !== undefined && (typeof config !== 'object' || config === null || Array.isArray(config))) {
    return sendJson(res, 400, {
      error: 'Invalid "config" parameter; expected an object.',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    let response;
    try {
      response = await ai.models.generateContent({
        model: resolvedModel,
        contents: contents as any,
        config: config as any,
      });
    } catch (primaryErr: any) {
      if (primaryErr?.status === 404 && resolvedModel !== FALLBACK_MODEL) {
        response = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: contents as any,
          config: config as any,
        });
      } else {
        throw primaryErr;
      }
    }

    return sendJson(res, 200, {
      text: response.text ?? '',
      candidates: response.candidates ?? [],
    });
  } catch (err: any) {
    const status =
      typeof err?.status === 'number' && err.status >= 400 && err.status < 600
        ? err.status
        : 502;
    const rawMessage = typeof err?.message === 'string' ? err.message : '';
    const safeMessage =
      rawMessage && !rawMessage.includes(apiKey)
        ? rawMessage.slice(0, 240)
        : 'Failed to generate content from Gemini API.';

    return sendJson(res, status, {
      error: safeMessage,
    });
  }
}
