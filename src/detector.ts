/**
 * SKEW - AI Detector & Human Probability Engine
 * 
 * Multi-layer AI detection engine inspired by state-of-the-art detector algorithms (GPTZero, Sapling, Binoculars, HumanizeAI):
 * 1. Perplexity & Syntactic Entropy Modeling
 * 2. Sentence Length Variance & Burstiness (Coefficient of Variation)
 * 3. Deep Lexical Repetition & Type-Token Ratio (TTR)
 * 4. Cliché Density & AI Signature Markers (from massive lexicon)
 * 5. Structural Uniformity Penalty (robotic paragraph & sentence pacing)
 * 6. Sentence-by-Sentence AI Probability Heatmap
 */

import { ALL_AUDIT_CLICHES } from './lexicon';
import { computeMATTR, splitProtectedSentences } from './metrics';
import { KOBAK_EN_WORDS, KOBAK_IT_WORDS } from './heuristicV2';

export interface SentenceAnalysis {
  text: string;
  wordCount: number;
  aiProbability: number; // 0 - 100%
  classification: 'human' | 'mixed' | 'ai';
  reasons: string[];
}

export interface DetectorBenchmarks {
  gptZero: {
    score: number; // 0-100% human
    verdict: string;
    burstiness: number;
    perplexity: number;
  };
  copyleaks: {
    score: number; // 0-100% human
    humanScore?: number; // Backward compatibility
    verdict: string;
  };
  turnitin: {
    score: number; // 0-100% human
    aiPercentage: number;
    verdict: string;
  };
  turnitinEstimate?: {
    aiPercentage: number;
    score: number;
  };
  sapling: {
    score: number; // 0-100% human
    verdict: string;
  };
  saplingEstimate?: {
    humanScore: number;
  };
  zeroShot: {
    score: number; // 0-100% human
    verdict: string;
  };
  ensembleAverage: number; // Mean of all 5 detectors
}

export interface NeuralDetectorResult {
  available: boolean;
  provider: 'huggingface';
  model: string;
  humanScore?: number;
  aiScore?: number;
  verdict?: string;
  error?: string;
}

export interface DetailedDetectorResult {
  humanScore: number; // 0 - 100% (High = definitely human, Low = AI generated)
  aiScore: number;    // 0 - 100% (Complement of humanScore)
  verdict: 'LARGELY HUMAN' | 'POSSIBLY HUMAN' | 'UNCERTAIN / MIXED' | 'LIKELY AI' | 'DEFINITELY AI';
  burstinessScore: number; // 0 - 100 (Sentence pacing variance)
  perplexityScore: number; // 0 - 100 (Syntactic unpredictability & entropy)
  lexicalDiversity: number; // 0 - 100 (Type-Token Ratio)
  sentenceVariance: number;
  avgSentenceLength: number;
  clichesDetected: string[];
  sentences: SentenceAnalysis[];
  issues: string[];
  benchmarks: DetectorBenchmarks;
  neuralDetector?: NeuralDetectorResult;
  breakdown: {
    burstinessWeight: number;
    lexicalWeight: number;
    perplexityWeight: number;
    clichePenalty: number;
    uniformityPenalty: number;
  };
}

export function detectHumanity(text: string): DetailedDetectorResult {
  const clean = (text || '').trim();
  if (!clean) {
    return {
      humanScore: 50,
      aiScore: 50,
      verdict: 'UNCERTAIN / MIXED',
      burstinessScore: 50,
      perplexityScore: 50,
      lexicalDiversity: 50,
      sentenceVariance: 0,
      avgSentenceLength: 0,
      clichesDetected: [],
      sentences: [],
      issues: ['No text provided for analysis.'],
      benchmarks: {
        gptZero: { score: 50, verdict: 'UNCERTAIN / MIXED', burstiness: 50, perplexity: 50 },
        copyleaks: { score: 50, humanScore: 50, verdict: 'UNCERTAIN / MIXED' },
        turnitin: { score: 50, aiPercentage: 50, verdict: 'UNCERTAIN / MIXED' },
        turnitinEstimate: { score: 50, aiPercentage: 50 },
        sapling: { score: 50, verdict: 'UNCERTAIN / MIXED' },
        saplingEstimate: { humanScore: 50 },
        zeroShot: { score: 50, verdict: 'UNCERTAIN / MIXED' },
        ensembleAverage: 50
      },
      breakdown: { burstinessWeight: 15, lexicalWeight: 15, perplexityWeight: 15, clichePenalty: 0, uniformityPenalty: 0 }
    };
  }

  const normalized = clean.replace(/[\u2018\u2019]/g, "'");
  const rawSentences = splitProtectedSentences(normalized);

  const sentenceCount = Math.max(1, rawSentences.length);

  const words = normalized
    .toLowerCase()
    .replace(/[^\w\s\u00C0-\u017F'-]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const wordCount = words.length;

  const sentenceLengths = rawSentences.map(s => {
    const sWords = s.split(/\s+/).filter(Boolean);
    return Math.max(1, sWords.length);
  });

  const avgSentenceLength = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceCount;

  // 1. Calculate Burstiness & Sentence Variance (GPTZero-style CV)
  let variance = 0;
  if (sentenceCount > 1) {
    variance = sentenceLengths.reduce((sum, len) => sum + Math.pow(len - avgSentenceLength, 2), 0) / sentenceCount;
  }
  const stdDev = Math.sqrt(variance);
  const cv = avgSentenceLength > 0 ? (stdDev / avgSentenceLength) : 0;
  // Scaled burstiness score (0-100)
  const burstinessScore = Math.min(100, Math.max(5, Math.round(cv * 125)));

  // 2. Length-Independent Lexical Diversity (MATTR & Windowed Hapax Legomena)
  const ttr = computeMATTR(words, 100);
  const lexicalDiversity = Math.min(100, Math.round(ttr * 100));

  // Windowed Hapax Legomena ratio (prevents monotonic decay on long documents)
  const computeChunkHapax = (chunk: string[]): number => {
    if (chunk.length === 0) return 0;
    const freqMap = new Map<string, number>();
    for (const w of chunk) {
      freqMap.set(w, (freqMap.get(w) || 0) + 1);
    }
    let hapax = 0;
    for (const c of freqMap.values()) {
      if (c === 1) hapax++;
    }
    return freqMap.size > 0 ? hapax / freqMap.size : 0;
  };

  let hapaxRatio = 0;
  if (wordCount <= 100) {
    hapaxRatio = computeChunkHapax(words);
  } else {
    let chunkSum = 0;
    let chunkCount = 0;
    for (let start = 0; start + 100 <= wordCount; start += 50) {
      chunkSum += computeChunkHapax(words.slice(start, start + 100));
      chunkCount++;
    }
    if (wordCount % 50 !== 0 && wordCount > 100) {
      chunkSum += computeChunkHapax(words.slice(wordCount - 100));
      chunkCount++;
    }
    hapaxRatio = chunkCount > 0 ? chunkSum / chunkCount : computeChunkHapax(words);
  }

  // 3. Perplexity & Unpredictability Modeling (Windowed sentence-starter entropy + lexical surprise)
  const starters = rawSentences.map(s => (s.split(/\s+/)[0] || '').toLowerCase());
  let starterEntropy = 0.8;
  if (sentenceCount > 1) {
    if (sentenceCount <= 12) {
      starterEntropy = new Set(starters).size / sentenceCount;
    } else {
      let winSum = 0;
      const winSize = 10;
      const numWins = sentenceCount - winSize + 1;
      for (let i = 0; i < numWins; i++) {
        winSum += new Set(starters.slice(i, i + winSize)).size / winSize;
      }
      starterEntropy = winSum / numWins;
    }
  }

  const rawPerplexity = (hapaxRatio * 55) + (starterEntropy * 30) + (Math.min(1, ttr) * 15);
  const perplexityScore = Math.min(100, Math.max(10, Math.round(rawPerplexity)));

  // 4. Cliché & Synthetic Signature detection
  const lowerText = normalized.toLowerCase();
  const clichesDetected: string[] = [];
  let totalClicheWeight = 0;

  for (const item of ALL_AUDIT_CLICHES) {
    if (lowerText.includes(item.phrase)) {
      const alreadyCovered = clichesDetected.some(c => c.includes(item.phrase));
      if (!alreadyCovered) {
        clichesDetected.push(item.phrase);
        totalClicheWeight += item.weight;
      }
    }
  }

  // 5. Uniformity & Staccato analysis
  let uniformityPenalty = 0;
  if (sentenceCount >= 3 && stdDev < 2.8) {
    uniformityPenalty += 18; // AI models love keeping sentence lengths rigidly uniform around 18-22 words
  }

  // Check for artificial staccato (telegraphic 1-3 word slogans)
  const hasChoppyStaccato = sentenceLengths.some(l => l <= 3);
  if (hasChoppyStaccato) {
    uniformityPenalty += 10;
  }

  // 6. Per-Sentence Analysis & Heatmap
  const analyzedSentences: SentenceAnalysis[] = rawSentences.map((s, idx) => {
    const sLower = s.toLowerCase();
    const sWords = s.split(/\s+/).filter(Boolean);
    const sLength = sWords.length;
    const reasons: string[] = [];
    let sAiProb = 35; // base prior

    // Check sentence length: AI stays in the boring 15-24 words zone
    if (sLength >= 16 && sLength <= 24) {
      sAiProb += 15;
      reasons.push("Typical AI sentence length (16-24 words)");
    } else if (sLength < 8 || sLength > 28) {
      sAiProb -= 15;
      reasons.push("Human-like sentence variation");
    }

    // Check repeated consecutive sentence starter
    if (idx > 0 && sWords.length > 0) {
      const prevStarter = (rawSentences[idx - 1].split(/\s+/)[0] || '').toLowerCase();
      const curStarter = sWords[0].toLowerCase();
      if (prevStarter && curStarter && prevStarter === curStarter && !/^(?:i|a|e|o)$/.test(curStarter)) {
        sAiProb += 12;
        reasons.push("Repeated consecutive sentence opening");
      }
    }

    // Check heavy abstract nominalization opening or mid-sentence nominalization density (Reinhart et al. PNAS 2025)
    if (
      /^(?:La\s+(?:riduzione|gestione|mancanza|diffusione)|L'(?:adozione|implementazione|ottimizzazione|utilizzo|uso))\s+(?:di|del|della|dell'|dei|degli|delle)\b/i.test(s) ||
      /^The\s+(?:adoption|reduction|implementation|management|optimization|utilization|lack)\s+of\b/i.test(s)
    ) {
      sAiProb += 12;
      reasons.push("Abstract nominalization opening");
    } else if (
      /(?:per\s+la\s+riduzione|per\s+il\s+miglioramento|nella\s+gestione|per\s+l'ottimizzazione|per\s+l'adozione|for\s+the\s+(?:reduction|improvement|optimization|adoption|creation)\s+of|in\s+the\s+management\s+of)/i.test(s)
    ) {
      sAiProb += 10;
      reasons.push("Dense mid-sentence nominalization");
    }

    // Check initial present-participial clause (2-5x LLM overuse, Reinhart et al. PNAS 2025)
    if (
      /^(?:By\s+)?(?:Using|Leveraging|Building on|Combining|Focusing on|Relying on|Working with)\s+[^,.;!?]{3,55},/i.test(s) ||
      /^(?:Utilizzando|Usando|Sfruttando|Combinando|Lavorando con|Analizzando|Adottando|Implementando)\s+[^,.;!?]{3,55},/i.test(s)
    ) {
      sAiProb += 14;
      reasons.push("Initial present-participial clause (PNAS 2025 LLM marker)");
    }

    // Check Kobak et al. (2025) excess-LLM vocabulary markers
    const sTokens = sLower.match(/\p{L}+(?:-\p{L}+)?/gu) || [];
    const kobakHits = Array.from(new Set(sTokens.filter(t => KOBAK_EN_WORDS.has(t) || KOBAK_IT_WORDS.has(t))));
    if (kobakHits.length > 0) {
      sAiProb += Math.min(24, kobakHits.length * 10);
      reasons.push(`Excess LLM vocabulary (Kobak 2025): ${kobakHits.slice(0, 3).join(', ')}`);
    }

    // Check GPT negative-antithesis, "not this nor that", "in/under which" relative clauses, and anaphoric tricolons
    if (
      /\b(?:not\b[^.;!?]{4,55},\s+(?:but|nor)\b|neither\b[^.;!?]{2,55}\bnor\b|non\s+è\s+[^.;!?]{4,55},\s+(?:ma|bensì)\b|\bné\b[^.;!?]{2,55}\bné\b)/i.test(s)
    ) {
      sAiProb += 16;
      reasons.push('GPT negative-parallelism / "not this nor that" antithesis');
    }
    if (
      /(?:over the long term|in the long run|in the modern world|in today's world|in the digital age|in a meaningful way|in an effective manner|across the board|nel lungo periodo|nel mondo moderno|nel mondo di oggi|in modo efficace|in maniera significativa|nel contesto attuale)\.$/i.test(s)
    ) {
      sAiProb += 10;
      reasons.push('Redundant AI closing tail');
    }
    if (idx >= 2) {
      const getStems = (txt: string) => new Set(
        (txt.toLowerCase().match(/\p{L}{6,}/gu) || []).map(w => w.slice(0, 5))
      );
      const st0 = getStems(rawSentences[idx - 2]);
      const st1 = getStems(rawSentences[idx - 1]);
      const st2 = getStems(s);
      let sharedStem = '';
      for (const st of st2) {
        if (st0.has(st) && st1.has(st)) {
          sharedStem = st;
          break;
        }
      }
      if (sharedStem) {
        sAiProb += 12;
        reasons.push(`Repeated concept stem across 3 consecutive sentences ("${sharedStem}...")`);
      }
    }
    if (/\b(?:in|under)\s+which\b/i.test(s)) {
      sAiProb += 10;
      reasons.push("Formal 'in/under which' relative clause overuse");
    }
    if (/\bwhen [^,.;!?]+,\s+when [^,.;!?]+,\s+or when\b/i.test(s)) {
      sAiProb += 16;
      reasons.push("Anaphoric 'when ..., when ..., or when ...' tricolon");
    }
    if (/\bcan\s+(?:allow|encourage|create|contribute)\b/i.test(s)) {
      sAiProb += 10;
      reasons.push("Hedged LLM modal ('can allow/encourage/create/contribute')");
    }
    if (
      (sLower.match(/\bindividuals\b/g) || []).length >= 2 ||
      /\b(?:allow|allows)\s+individuals\b/i.test(s)
    ) {
      sAiProb += 10;
      reasons.push("Overuse of formal 'individuals'");
    }
    if (/\b(?:collective well-being|in the hands of a few|difficult to achieve|alone does not guarantee|resilient and open)\b/i.test(s)) {
      sAiProb += 14;
      reasons.push("High-frequency AI boilerplate phrase");
    }

    // Check cliches inside this specific sentence
    for (const c of clichesDetected) {
      if (sLower.includes(c)) {
        sAiProb += 30;
        reasons.push(`Contains AI signature: "${c}"`);
      }
    }

    // Check trailing participle (-ing rider or Italian gerund)
    if (/(?:,\s*(?:minimizzando|ponendo|garantendo|favorendo|creando|facilitando|permettendo|consentendo|assicurando)\b|,\s*\w+ing\b)/i.test(s)) {
      sAiProb += 25;
      reasons.push("Trailing shallow participle / gerund rider");
    }

    // Check functional connector chains & prescriptive LLM closers
    if (/(?:(?:permettendo|consentendo|garantendo)\s+(?:a|al|alla|ai|agli|alle)?\s*[^,.;]{0,30}\s*di\b|assicurando che|assicura uniformità)/i.test(s)) {
      sAiProb += 25;
      reasons.push("Feature -> generic benefit hook (permettendo/consentendo/assicura)");
    }

    if (/(?:una strategia efficace deve|è essenziale adottare|approccio equilibrato e lungimirante|bilanciare equilibrio e lungimiranza|it is essential to adopt)/i.test(s)) {
      sAiProb += 25;
      reasons.push("Prescriptive LLM closing moral / cliché");
    }

    // Check tech marketing brochure colocations
    if (/(?:fondersi perfettamente|architettura snella|reattività istantanea|pulita e intuitiva|semplice clic|semplice click)/i.test(s)) {
      sAiProb += 30;
      reasons.push("Generic SaaS / tech marketing brochure cliché");
    }

    // Check robotic connectors
    if (/^(?:Inoltre|In conclusione|Pertanto|Furthermore|Moreover|In conclusion),/i.test(s)) {
      sAiProb += 30;
      reasons.push("Formulaic AI paragraph connector");
    }

    const finalSentenceProb = Math.min(99, Math.max(5, sAiProb));
    let classification: 'human' | 'mixed' | 'ai' = 'mixed';
    if (finalSentenceProb <= 35) classification = 'human';
    else if (finalSentenceProb >= 65) classification = 'ai';

    return {
      text: s,
      wordCount: sLength,
      aiProbability: finalSentenceProb,
      classification,
      reasons
    };
  });

  // 7. Multi-Detector Individual Scoring (Models based on published research methodologies)
  const lengthScale = wordCount > 250 ? Math.sqrt(wordCount / 250) : 1;
  const effectiveClicheWeight = totalClicheWeight / lengthScale;
  const clichePenalty = Math.min(60, effectiveClicheWeight * 15);

  // Model A: GPTZero (Perplexity & Burstiness dynamics by Edward Tian)
  const gptZeroScore = Math.min(99, Math.max(5, Math.round((burstinessScore * 0.50) + (perplexityScore * 0.50) - (clichePenalty * 0.35))));
  const gptZeroVerdict = gptZeroScore >= 75 ? 'Likely Human' : gptZeroScore >= 50 ? 'Mixed / Review' : 'Likely AI';

  // Model B: Copyleaks (Lexical repetition, Type-Token Ratio & syntax pattern uniformity)
  const copyleaksScore = Math.min(99, Math.max(5, Math.round((lexicalDiversity * 0.55) + (burstinessScore * 0.25) + (perplexityScore * 0.20) - (clichePenalty * 0.35))));
  const copyleaksVerdict = copyleaksScore >= 65 ? 'Human Content' : copyleaksScore >= 45 ? 'Mixed / Review' : 'AI Content Detected';

  // Model C: Turnitin / Originality (Structural pacing, cliché density & rigid sentence length penalty)
  const turnitinScore = Math.min(99, Math.max(5, Math.round(100 - (clichePenalty * 0.8) - uniformityPenalty - (burstinessScore < 40 ? 15 : 0))));
  const turnitinAi = Math.max(1, 100 - turnitinScore);
  const turnitinVerdict = turnitinScore >= 75 ? 'Low AI Similarity' : turnitinScore >= 50 ? 'Moderate AI' : 'High AI Similarity';

  // Model D: Sapling (Token transition probability & vocabulary entropy)
  const saplingScore = Math.min(99, Math.max(5, Math.round((perplexityScore * 0.55) + (lexicalDiversity * 0.35) + (burstinessScore * 0.10) - (clichePenalty * 0.25))));
  const saplingVerdict = saplingScore >= 70 ? 'Likely Human' : saplingScore >= 45 ? 'Mixed / Review' : 'Likely AI';

  // Model E: Zero-Shot / Binoculars & Wikipedia Standards (26 structural rules, SaaS brochure tropes, gerund riders)
  const zeroShotScore = Math.min(99, Math.max(5, Math.round(100 - (effectiveClicheWeight * 16) - (hasChoppyStaccato ? 12 : 0) - (uniformityPenalty * 0.6))));
  const zeroShotVerdict = zeroShotScore >= 75 ? 'Clean of AI Markers' : zeroShotScore >= 50 ? 'Mixed Markers' : 'Heavy AI Clichés';

  // 8. Global Ensemble Consensus (Media aritmetica di tutti i detector)
  const detectorScores = [gptZeroScore, copyleaksScore, turnitinScore, saplingScore, zeroShotScore];
  const ensembleAverage = Math.round(detectorScores.reduce((sum, val) => sum + val, 0) / detectorScores.length);

  const humanScore = Math.min(99, Math.max(5, ensembleAverage));
  const aiScore = 100 - humanScore;

  let verdict: 'LARGELY HUMAN' | 'POSSIBLY HUMAN' | 'UNCERTAIN / MIXED' | 'LIKELY AI' | 'DEFINITELY AI';
  if (humanScore >= 80) verdict = 'LARGELY HUMAN';
  else if (humanScore >= 60) verdict = 'POSSIBLY HUMAN';
  else if (humanScore >= 40) verdict = 'UNCERTAIN / MIXED';
  else if (humanScore >= 20) verdict = 'LIKELY AI';
  else verdict = 'DEFINITELY AI';

  // 9. Compile Actionable Issues for Auto-Refine Loop
  const issues: string[] = [];
  if (clichesDetected.length > 0) {
    issues.push(`Detected AI clichés: ${clichesDetected.slice(0, 4).join(', ')}`);
  }
  if (burstinessScore < 50) {
    issues.push('Low burstiness: sentence lengths are too uniform, lacking human rhythmic variation');
  }
  if (uniformityPenalty > 0) {
    issues.push('Monotonous sentence cadence: paragraphs lack contrasting short and long clauses');
  }
  if (perplexityScore < 55) {
    issues.push('Low syntactic perplexity: phrasing is overly predictable and formulaic');
  }
  const flaggedSentences = analyzedSentences
    .map((s, idx) => ({ ...s, idx: idx + 1 }))
    .filter(s => s.classification === 'ai');
  if (flaggedSentences.length > 0) {
    issues.push(`${flaggedSentences.length} sentence(s) flagged with strong AI signatures (sentences #${flaggedSentences.map(s => s.idx).join(', ')})`);
  }

  const benchmarks: DetectorBenchmarks = {
    gptZero: {
      score: gptZeroScore,
      verdict: gptZeroVerdict,
      burstiness: burstinessScore,
      perplexity: perplexityScore
    },
    copyleaks: {
      score: copyleaksScore,
      humanScore: copyleaksScore,
      verdict: copyleaksVerdict
    },
    turnitin: {
      score: turnitinScore,
      aiPercentage: turnitinAi,
      verdict: turnitinVerdict
    },
    turnitinEstimate: {
      score: turnitinScore,
      aiPercentage: turnitinAi
    },
    sapling: {
      score: saplingScore,
      verdict: saplingVerdict
    },
    saplingEstimate: {
      humanScore: saplingScore
    },
    zeroShot: {
      score: zeroShotScore,
      verdict: zeroShotVerdict
    },
    ensembleAverage
  };

  return {
    humanScore,
    aiScore,
    verdict,
    burstinessScore,
    perplexityScore,
    lexicalDiversity,
    sentenceVariance: Number(variance.toFixed(1)),
    avgSentenceLength: Number(avgSentenceLength.toFixed(1)),
    clichesDetected,
    sentences: analyzedSentences,
    issues,
    benchmarks,
    breakdown: {
      burstinessWeight: Math.round(burstinessScore * 0.35),
      lexicalWeight: Math.round(lexicalDiversity * 0.25),
      perplexityWeight: Math.round(perplexityScore * 0.30),
      clichePenalty,
      uniformityPenalty
    }
  };
}

/**
 * Queries Hugging Face's free Serverless Router (`router.huggingface.co/hf-inference`) using
 * a dedicated RoBERTa AI detector. Note: `api-inference.huggingface.co` is deprecated (410 Gone).
 * Falls back gracefully to the local pre-check if no `HF_TOKEN` is set or the API is rate-limited.
 * See DOCUMENTATION.md §6 (Hybrid Detector).
 */
export async function detectWithHuggingFace(
  text: string,
  hfToken?: string
): Promise<NeuralDetectorResult> {
  const model = 'fakespot-ai/roberta-base-ai-text-detection-v1';
  const token = (hfToken || '').trim();
  if (!token) {
    return {
      available: false,
      provider: 'huggingface',
      model,
      error: 'No HF_TOKEN configured (using local pre-check only).'
    };
  }

  const snippet = (text || '').trim().slice(0, 1800);
  if (!snippet) {
    return { available: false, provider: 'huggingface', model, error: 'Empty text.' };
  }

  try {
    const res = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ inputs: snippet, options: { wait_for_model: true } })
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        available: false,
        provider: 'huggingface',
        model,
        error: `HF API ${res.status}: ${errText.slice(0, 120)}`
      };
    }

    const data: any = await res.json();
    const rows: Array<{ label: string; score: number }> = Array.isArray(data?.[0]) ? data[0] : (Array.isArray(data) ? data : []);
    if (!rows.length) {
      return { available: false, provider: 'huggingface', model, error: 'Unexpected HF response format.' };
    }

    let humanProb = 0.5;
    for (const item of rows) {
      const lbl = (item.label || '').toLowerCase();
      if (lbl.includes('human') || lbl === 'real' || lbl === 'label_0') {
        humanProb = Number(item.score);
        break;
      }
      if (lbl.includes('ai') || lbl.includes('fake') || lbl === 'label_1') {
        humanProb = 1 - Number(item.score);
      }
    }

    const humanScore = Math.min(99, Math.max(1, Math.round(humanProb * 100)));
    const aiScore = 100 - humanScore;
    const verdict = humanScore >= 75 ? 'LIKELY HUMAN' : humanScore >= 45 ? 'UNCERTAIN / MIXED' : 'LIKELY AI';

    return {
      available: true,
      provider: 'huggingface',
      model,
      humanScore,
      aiScore,
      verdict
    };
  } catch (err: any) {
    return {
      available: false,
      provider: 'huggingface',
      model,
      error: err?.message || 'Hugging Face request failed'
    };
  }
}

export async function detectHumanityHybrid(
  text: string,
  hfToken?: string
): Promise<DetailedDetectorResult> {
  const local = detectHumanity(text);
  const neuralDetector = await detectWithHuggingFace(text, hfToken);
  return { ...local, neuralDetector };
}

