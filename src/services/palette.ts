// palette.ts
// Calls the colour.ly Azure Function, which owns the Gemini key and prompt.
// The function only accepts { colour, moods }; anything else is rejected server-side.

export interface PaletteRequest {
  colour: string;   // hex, e.g. "#FF8800"
  moods: string[];  // 0–3 moods from the fixed list in step-two
}

export interface Palette {
  description: string;
  suggestions: string[]; // hex colours, e.g. ["#AABBCC", ...]
}

export interface PaletteRequestOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

export class PaletteError extends Error {
  constructor(message: string, public status?: number, public details?: unknown) {
    super(message);
    this.name = 'PaletteError';
  }
}

const API_URL = process.env.EXPO_PUBLIC_PALETTE_API_URL;
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const MAX_MOODS = 3;

function validateRequest({ colour, moods }: PaletteRequest) {
  if (!HEX_RE.test(colour)) throw new PaletteError(`Invalid hex colour: ${colour}`);
  if (!Array.isArray(moods) || moods.length > MAX_MOODS || moods.some(m => typeof m !== 'string')) {
    throw new PaletteError(`moods must be a string[] of at most ${MAX_MOODS}`);
  }
}

function isPalette(value: unknown): value is Palette {
  if (typeof value !== 'object' || value === null) return false;
  const { description, suggestions } = value as Record<string, unknown>;
  return (
    typeof description === 'string' &&
    Array.isArray(suggestions) &&
    suggestions.every(s => typeof s === 'string' && HEX_RE.test(s))
  );
}

export async function getPalette(
  request: PaletteRequest,
  { timeoutMs = 30_000, signal }: PaletteRequestOptions = {},
): Promise<Palette> {
  if (!API_URL) throw new PaletteError('EXPO_PUBLIC_PALETTE_API_URL is not set');

  validateRequest(request);

  // Timeout + optional external abort
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ colour: request.colour, moods: request.moods }),
      signal: controller.signal,
    });

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new PaletteError(`Invalid response (HTTP ${res.status})`, res.status);
    }

    if (!res.ok) {
      const message = (json as { error?: string } | null)?.error ?? `HTTP ${res.status}`;
      throw new PaletteError(message, res.status, json);
    }

    if (!isPalette(json)) {
      throw new PaletteError('Unexpected response shape', res.status, json);
    }

    return json;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new PaletteError('Request timed out or was aborted');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
