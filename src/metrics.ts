/**
 * SKEW - AI Text & Human Metrics Analyzer
 * Deep detection of AI signatures, clichés, syntactic variance, and burstiness.
 */

import { ALL_AUDIT_CLICHES } from './lexicon';

export interface TextMetrics {
  wordCount: number;
  charCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  burstinessScore: number; // 0 - 100
  lexicalDiversity: number; // 0 - 100
  clichesFound: string[];
  humanScore: number; // 0 - 100
  readingTimeMinutes: number;
}

/**
 * Moving-Average Type-Token Ratio (MATTR) for length-independent lexical diversity.
 * Prevents monotonic TTR collapse on long texts (> 200 words).
 */
export function computeMATTR(words: string[], windowSize: number = 100): number {
  const n = words.length;
  if (n === 0) return 0;
  if (n <= windowSize) {
    return new Set(words).size / n;
  }

  const counts = new Map<string, number>();
  let unique = 0;
  for (let i = 0; i < windowSize; i++) {
    const w = words[i];
    const c = (counts.get(w) || 0) + 1;
    counts.set(w, c);
    if (c === 1) unique++;
  }

  let sumTtr = unique / windowSize;
  const windows = n - windowSize + 1;
  for (let i = windowSize; i < n; i++) {
    const outgoing = words[i - windowSize];
    const outCount = (counts.get(outgoing) || 1) - 1;
    if (outCount <= 0) {
      counts.delete(outgoing);
      unique--;
    } else {
      counts.set(outgoing, outCount);
    }

    const incoming = words[i];
    const inCount = (counts.get(incoming) || 0) + 1;
    counts.set(incoming, inCount);
    if (inCount === 1) unique++;

    sumTtr += unique / windowSize;
  }

  return sumTtr / windows;
}

/**
 * Splits text into sentences while protecting common abbreviations and decimal numbers.
 */
export function splitProtectedSentences(text: string): string[] {
  const clean = (text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  const protectedText = clean
    .replace(/\b(e\.g\.|i\.e\.|etc\.|dott\.|dott\.ssa|prof\.|ing\.|avv\.|sig\.|sig\.ra|vs\.|vol\.|p\.es\.|n\.d\.r\.)/gi, (m) =>
      m.replace(/\./g, '__DOT__')
    )
    .replace(/(\d+)\.(\d+)/g, '$1__DOT__$2');

  return protectedText
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.replace(/__DOT__/g, '.').trim())
    .filter(s => s.length > 0);
}

export function analyzeTextMetrics(text: string): TextMetrics {
  const clean = (text || '').trim();
  if (!clean) {
    return {
      wordCount: 0,
      charCount: 0,
      sentenceCount: 0,
      avgSentenceLength: 0,
      burstinessScore: 0,
      lexicalDiversity: 0,
      clichesFound: [],
      humanScore: 50,
      readingTimeMinutes: 0,
    };
  }

  const normalized = clean.replace(/[\u2018\u2019]/g, "'");
  const words = normalized
    .toLowerCase()
    .replace(/[^\w\s\u00C0-\u017F'-]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const wordCount = words.length;
  const charCount = clean.length;

  const rawSentences = splitProtectedSentences(normalized);
  const sentenceCount = Math.max(1, rawSentences.length);

  const sentenceLengths = rawSentences.map(sentence => {
    const sWords = sentence.split(/\s+/).filter(Boolean);
    return Math.max(1, sWords.length);
  });

  const avgSentenceLength = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceCount;

  // Burstiness (variance of sentence lengths)
  let variance = 0;
  if (sentenceCount > 1) {
    variance = sentenceLengths.reduce((sum, len) => sum + Math.pow(len - avgSentenceLength, 2), 0) / sentenceCount;
  }
  const stdDev = Math.sqrt(variance);
  const cv = avgSentenceLength > 0 ? (stdDev / avgSentenceLength) : 0;
  const burstinessScore = Math.min(100, Math.max(10, Math.round(cv * 120)));

  // Length-independent Lexical Diversity (MATTR)
  const ttr = computeMATTR(words, 100);
  const lexicalDiversity = Math.min(100, Math.round(ttr * 100));

  // Deep Cliché & AI Signature phrase detection from lexicon
  const lowerText = normalized.toLowerCase();
  const clichesFound: string[] = [];
  let totalClichePenalty = 0;

  for (const item of ALL_AUDIT_CLICHES) {
    if (lowerText.includes(item.phrase)) {
      const alreadyCovered = clichesFound.some(existing => existing.includes(item.phrase));
      if (!alreadyCovered) {
        clichesFound.push(item.phrase);
        totalClichePenalty += item.weight * 12;
      }
    }
  }

  const lengthScale = wordCount > 250 ? Math.sqrt(wordCount / 250) : 1;
  const normalizedClichePenalty = totalClichePenalty / lengthScale;

  // Composite Human Probability Score
  let score = (burstinessScore * 0.40) + (lexicalDiversity * 0.35);
  score -= Math.min(60, normalizedClichePenalty);

  // Penalty if all sentences have nearly identical lengths (robotic pacing)
  if (sentenceCount >= 3 && stdDev < 3.0) {
    score -= 15;
  }

  // Bonus for natural pacing: mixture of concise punchy clauses and complex sentences
  const hasShort = sentenceLengths.some(l => l >= 6 && l <= 12);
  const hasLong = sentenceLengths.some(l => l >= 24);
  if (hasShort && hasLong) {
    score += 15;
  }

  // Penalty if artificial 1-2 word staccato telegrams are detected
  const hasChoppyStaccato = sentenceLengths.some(l => l <= 3);
  if (hasChoppyStaccato) {
    score -= 10;
  }

  const finalHumanScore = Math.min(99, Math.max(5, Math.round(score)));
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return {
    wordCount,
    charCount,
    sentenceCount,
    avgSentenceLength: Number(avgSentenceLength.toFixed(1)),
    burstinessScore,
    lexicalDiversity,
    clichesFound,
    humanScore: finalHumanScore,
    readingTimeMinutes,
  };
}
