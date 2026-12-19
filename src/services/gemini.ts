// gemini.ts

export interface ColourMoodPayload {
  colour: string;   // hex, e.g. "#FF8800"
  moods: string[];
}

export interface GeminiRequestOptions {
  apiKey: string;
  prompt: string;                 // configurable user prompt
  systemInstruction?: string;     // configurable system instruction
  data: ColourMoodPayload;
  model?: string;                 // default: gemini-2.5-flash
  temperature?: number;
  maxOutputTokens?: number;
  responseAsJson?: boolean;       // ask Gemini to return JSON
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface GeminiResult<T = string> {
  text: string;
  parsed?: T;                     // set when responseAsJson is true and parsing succeeds
  raw: GeminiResponse;
}

interface GeminiPart { text?: string }
interface GeminiResponse {
  candidates?: {
    content?: { parts?: GeminiPart[]; role?: string };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
  error?: { code: number; message: string; status: string };
}

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export class GeminiError extends Error {
  constructor(message: string, public status?: number, public details?: unknown) {
    super(message);
    this.name = 'GeminiError';
  }
}

function validatePayload({ colour, moods }: ColourMoodPayload) {
  if (!HEX_RE.test(colour)) throw new GeminiError(`Invalid hex colour: ${colour}`);
  if (!Array.isArray(moods) || moods.some(m => typeof m !== 'string')) {
    throw new GeminiError('moods must be a string[]');
  }
}

export async function callGemini<T = unknown>(opts: GeminiRequestOptions): Promise<GeminiResult<T>> {
  const {
    apiKey,
    prompt,
    systemInstruction,
    data,
    model = 'gemini-3.5-flash-lite',
    temperature = 0.7,
    maxOutputTokens = 1024,
    responseAsJson = false,
    timeoutMs = 30_000,
    signal,
  } = opts;

  validatePayload(data);

  const body = {
    ...(systemInstruction && {
      systemInstruction: { parts: [{ text: systemInstruction }] },
    }),
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          { text: `Input data:\n${JSON.stringify(data, null, 2)}` },
        ],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(responseAsJson && { responseMimeType: 'application/json' }),
    },
  };

  // Timeout + optional external abort
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    const res = await fetch(`${BASE_URL}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const json = (await res.json()) as GeminiResponse;

    if (!res.ok || json.error) {
      throw new GeminiError(json.error?.message ?? `HTTP ${res.status}`, res.status, json.error);
    }
    if (json.promptFeedback?.blockReason) {
      throw new GeminiError(`Prompt blocked: ${json.promptFeedback.blockReason}`, res.status, json);
    }

    const text =
      json.candidates?.[0]?.content?.parts?.map(p => p.text ?? '').join('') ?? '';

    if (!text) {
      throw new GeminiError(
        `Empty response (finishReason: ${json.candidates?.[0]?.finishReason ?? 'unknown'})`,
        res.status,
        json,
      );
    }

    let parsed: T | undefined;
    if (responseAsJson) {
      try {
        parsed = JSON.parse(text) as T;
      } catch {
        // leave parsed undefined; caller still gets text
      }
    }

    return { text, parsed, raw: json };
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new GeminiError('Request timed out or was aborted');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}