/**
 * SKEW Dev Edition - Official Copyleaks Writer Detector REST API v2 Client
 *
 * Uses documented Copyleaks endpoints only:
 *   - Auth:  POST https://id.copyleaks.com/v3/account/login/api
 *   - Check: POST https://api.copyleaks.com/v2/writer-detector/{scanId}/check
 *
 * Strictly for local/dev workflows gated behind SKEW_DEV=1.
 * Never store API keys in source code; pass via .dev.vars or per-session dev UI input.
 */

export interface CopyleaksScanOptions {
  text: string;
  email: string;
  apiKey: string;
  sandbox?: boolean;
  sensitivity?: 1 | 2 | 3;
}

export interface CopyleaksSpan {
  start: number;
  length: number;
  probability: number;
  excerpt: string;
}

export interface CopyleaksScanResult {
  scanId: string;
  modelVersion: string;
  sandbox: boolean;
  sensitivity: 1 | 2 | 3;
  elapsedMs: number;
  totalWords: number;
  aiWords: number;
  humanWords: number;
  aiPercentage: number;
  humanPercentage: number;
  aiSpans: CopyleaksSpan[];
  aiPhrases: string[];
}

interface CachedToken {
  token: string;
  expiresAtMs: number;
  email: string;
}

let cachedAuth: CachedToken | null = null;

function countWords(s: string): number {
  const m = (s || '').trim().match(/\S+/g);
  return m ? m.length : 0;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

async function getAccessToken(email: string, apiKey: string): Promise<string> {
  const now = Date.now();
  const normEmail = email.trim().toLowerCase();
  if (
    cachedAuth &&
    cachedAuth.email === normEmail &&
    cachedAuth.expiresAtMs - 5 * 60 * 1000 > now
  ) {
    return cachedAuth.token;
  }

  let res: Response;
  try {
    res = await fetch('https://id.copyleaks.com/v3/account/login/api', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.trim(), key: apiKey.trim() }),
    });
  } catch (err: any) {
    throw new Error(`Network error contacting Copyleaks auth API: ${err?.message || err}`);
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error('Copyleaks authentication failed (HTTP ' + res.status + '): check COPYLEAKS_EMAIL and COPYLEAKS_API_KEY.');
  }
  if (res.status === 429) {
    throw new Error('Copyleaks auth API rate-limited (HTTP 429). Wait a moment before retrying.');
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Copyleaks login failed (HTTP ${res.status})${detail ? `: ${detail.slice(0, 180)}` : ''}`);
  }

  const data = (await res.json()) as { access_token?: string; '.expires'?: string };
  if (!data?.access_token) {
    throw new Error('Copyleaks login response did not include an access_token.');
  }

  const parsedExp = data['.expires'] ? Date.parse(data['.expires']) : NaN;
  const expiresAtMs = Number.isFinite(parsedExp) ? parsedExp : now + 24 * 60 * 60 * 1000;

  cachedAuth = {
    token: data.access_token,
    expiresAtMs,
    email: normEmail,
  };
  return cachedAuth.token;
}

/**
 * Pure parser for Copyleaks Writer Detector v2 response payloads.
 * Exported separately so it can be unit-tested offline without live credentials.
 */
export function parseCopyleaksResponse(
  text: string,
  raw: any,
  meta: { scanId: string; sandbox: boolean; elapsedMs: number; sensitivity?: 1 | 2 | 3 }
): CopyleaksScanResult {
  const safeText = text || '';
  const len = safeText.length;
  const totalWords = countWords(safeText);

  const aiSpans: CopyleaksSpan[] = [];
  const coveredAi = new Uint8Array(len);
  const coveredHuman = new Uint8Array(len);

  const results: any[] = Array.isArray(raw?.results) ? raw.results : [];
  for (const r of results) {
    const classification = Number(r?.classification);
    const probability = typeof r?.probability === 'number' ? r.probability : 0;
    const starts: number[] = Array.isArray(r?.text?.chars?.starts) ? r.text.chars.starts : [];
    const lengths: number[] = Array.isArray(r?.text?.chars?.lengths) ? r.text.chars.lengths : [];
    const count = Math.min(starts.length, lengths.length);

    for (let i = 0; i < count; i++) {
      const s = Math.max(0, Math.min(len, Number(starts[i]) || 0));
      const l = Math.max(0, Math.min(len - s, Number(lengths[i]) || 0));
      if (l <= 0) continue;

      if (classification === 2) {
        for (let k = s; k < s + l; k++) coveredAi[k] = 1;
        aiSpans.push({
          start: s,
          length: l,
          probability,
          excerpt: safeText.slice(s, s + l),
        });
      } else if (classification === 1) {
        for (let k = s; k < s + l; k++) coveredHuman[k] = 1;
      }
    }
  }

  // Merge overlapping AI spans sorted by start position
  aiSpans.sort((a, b) => a.start - b.start);

  // Count AI vs Human words cleanly using char-coverage flags (AI takes precedence on overlap)
  let aiWords = 0;
  let humanWords = 0;
  let classifiedWords = 0;
  const wordRe = /\S+/g;
  let wm: RegExpExecArray | null;
  while ((wm = wordRe.exec(safeText)) !== null) {
    const ws = wm.index;
    const we = ws + wm[0].length;
    let hasAi = false;
    let hasHuman = false;
    for (let k = ws; k < we; k++) {
      if (coveredAi[k]) {
        hasAi = true;
        break;
      }
      if (coveredHuman[k]) hasHuman = true;
    }
    if (hasAi) {
      aiWords++;
      classifiedWords++;
    } else if (hasHuman) {
      humanWords++;
      classifiedWords++;
    }
  }

  // Fallback to character proportion only if results used empty spans or summary-only schema
  let aiPercentage = 0;
  let humanPercentage = 100;
  if (totalWords > 0 && classifiedWords > 0) {
    aiPercentage = round1((aiWords / totalWords) * 100);
    humanPercentage = round1(Math.max(0, 100 - aiPercentage));
    if (classifiedWords < totalWords && humanWords === 0) {
      humanWords = totalWords - aiWords;
    }
  } else if (typeof raw?.summary?.ai === 'number') {
    aiPercentage = round1(raw.summary.ai * 100);
    humanPercentage = round1(Math.max(0, 100 - aiPercentage));
    aiWords = Math.round((totalWords * aiPercentage) / 100);
    humanWords = Math.max(0, totalWords - aiWords);
  } else if (aiSpans.length > 0 && len > 0) {
    let aiChars = 0;
    for (let k = 0; k < len; k++) aiChars += coveredAi[k];
    aiPercentage = round1((aiChars / len) * 100);
    humanPercentage = round1(Math.max(0, 100 - aiPercentage));
    aiWords = Math.round((totalWords * aiPercentage) / 100);
    humanWords = Math.max(0, totalWords - aiWords);
  }

  // Extract flagged AI phrases from matches[] when explain=true
  const phraseSet = new Set<string>();
  const matches: any[] = Array.isArray(raw?.matches) ? raw.matches : [];
  for (const m of matches) {
    const starts: number[] = Array.isArray(m?.text?.chars?.starts) ? m.text.chars.starts : [];
    const lengths: number[] = Array.isArray(m?.text?.chars?.lengths) ? m.text.chars.lengths : [];
    const count = Math.min(starts.length, lengths.length);
    for (let i = 0; i < count; i++) {
      const s = Math.max(0, Math.min(len, Number(starts[i]) || 0));
      const l = Math.max(0, Math.min(len - s, Number(lengths[i]) || 0));
      if (l <= 0) continue;
      const snippet = safeText.slice(s, s + l).replace(/\s+/g, ' ').trim();
      if (snippet) phraseSet.add(snippet);
    }
  }

  return {
    scanId: meta.scanId,
    modelVersion: typeof raw?.modelVersion === 'string' ? raw.modelVersion : 'unknown',
    sandbox: meta.sandbox,
    sensitivity: meta.sensitivity ?? 2,
    elapsedMs: meta.elapsedMs,
    totalWords,
    aiWords,
    humanWords,
    aiPercentage,
    humanPercentage,
    aiSpans,
    aiPhrases: Array.from(phraseSet).slice(0, 60),
  };
}

export async function scanWithCopyleaks(options: CopyleaksScanOptions): Promise<CopyleaksScanResult> {
  const text = (options.text || '').trim();
  if (!text) {
    throw new Error('Text cannot be empty for Copyleaks scan.');
  }
  if (!options.email?.trim() || !options.apiKey?.trim()) {
    throw new Error('Missing Copyleaks credentials (COPYLEAKS_EMAIL and COPYLEAKS_API_KEY).');
  }

  const sandbox = Boolean(options.sandbox);
  const sensitivity: 1 | 2 | 3 = options.sensitivity === 1 || options.sensitivity === 3 ? options.sensitivity : 2;
  const startedAt = Date.now();
  const scanId = `skew-dev-${startedAt}-${Math.random().toString(36).slice(2, 8)}`;

  const token = await getAccessToken(options.email, options.apiKey);

  let res: Response;
  try {
    res = await fetch(`https://api.copyleaks.com/v2/writer-detector/${encodeURIComponent(scanId)}/check`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        sandbox,
        explain: true,
        sensitivity,
      }),
    });
  } catch (err: any) {
    throw new Error(`Network error contacting Copyleaks Writer Detector API: ${err?.message || err}`);
  }

  if (res.status === 401 || res.status === 403) {
    cachedAuth = null;
    throw new Error(`Copyleaks rejected the scan request (HTTP ${res.status}): verify API key permissions.`);
  }
  if (res.status === 402) {
    throw new Error('Insufficient Copyleaks API credits (HTTP 402). Enable Sandbox mode for free mock tests or top up credits at api.copyleaks.com.');
  }
  if (res.status === 429) {
    throw new Error('Copyleaks scan API rate-limited (HTTP 429). Wait a moment before retrying.');
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Copyleaks scan failed (HTTP ${res.status})${detail ? `: ${detail.slice(0, 220)}` : ''}`);
  }

  const raw = await res.json();
  return parseCopyleaksResponse(text, raw, {
    scanId,
    sandbox,
    sensitivity,
    elapsedMs: Date.now() - startedAt,
  });
}
