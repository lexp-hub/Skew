/**
 * SKEW - AI Humanizer Engine
 *
 * Routes rewrite requests across Cloudflare Workers AI, Ollama (local), external cloud APIs,
 * and the deterministic offline engine (`heuristic`).
 * See DOCUMENTATION.md §5 (LLM Pipeline & Meaning-Retention Guard) for design rationale.
 */

import { localPrecisionHumanize, SimplePRNG, rewriteSyntacticPatterns, diversifyRepeatedWords } from './localEngine';
import { getPromptContrastiveExamples, ITALIAN_AI_LEXICON, ENGLISH_AI_LEXICON, findLexiconAlternative } from './lexicon';
import { detectHumanity, DetailedDetectorResult } from './detector';

export type HumanizeMode = 'natural' | 'casual' | 'academic' | 'editorial' | 'executive';
export type AggressionLevel = 'light' | 'medium' | 'aggressive';

export interface HumanizeOptions {
  mode: HumanizeMode;
  aggression: AggressionLevel;
  refinementIssues?: string[];
}

export function buildHumanizerSystemPrompt(options: HumanizeOptions, isItalian: boolean = false): string {
  const { mode, aggression, refinementIssues } = options;

  let persona = "";
  switch (mode) {
    case 'casual':
      persona = isItalian
        ? "Tono: Colloquiale, naturale, diretto ed espressivo. Usa formule spontanee come nel parlato colto."
        : "Tone: Conversational, warm, direct, and engaging. Use natural flow as if explaining to a trusted peer.";
      break;
    case 'academic':
      persona = isItalian
        ? "Tono: Saggistico, analitico, rigoroso e organico. Elimina formule scolastiche e transizioni rigide."
        : "Tone: Scholarly and analytical, yet organic. Never use robotic formula transitions.";
      break;
    case 'editorial':
      persona = isItalian
        ? "Tono: Giornalistico d'autore, incisivo, con verbi attivi forti e aperture di grande impatto."
        : "Tone: Punchy, journalistic, observant, engaging. Strong active verbs, eliminate passive voice.";
      break;
    case 'executive':
      persona = isItalian
        ? "Tono: Diretto, pragmatico, essenziale, senza fronzoli o buzzword aziendali."
        : "Tone: Direct, clear, pragmatic executive communication. Cut all fluff and corporate buzzwords.";
      break;
    case 'natural':
    default:
      persona = isItalian
        ? "Tono: Autentico, fluido, elegante e scorrevole. Il testo deve sembrare scritto da un autore umano esperto."
        : "Tone: Authentic, fluent, cohesive, and balanced human writing.";
      break;
  }

  let aggressionRule = "";
  switch (aggression) {
    case 'light':
      aggressionRule = isItalian
        ? "Aggressività: LIEVE. Preserva la struttura logica del testo eliminando solo i cliché da IA e le formule stereotipate."
        : "Aggressiveness: LIGHT. Retain structure, smooth transitions, and eliminate formulaic AI markers.";
      break;
    case 'aggressive':
      aggressionRule = isItalian
        ? "Aggressività: RISCRITTURA PROFONDA. Rielabora i periodi in modo profondo con verbi attivi e ritmo dinamico, preservando il significato."
        : "Aggressiveness: DEEP REWRITE. Thoroughly restructure paragraphs and cadence while preserving core facts.";
      break;
    case 'medium':
    default:
      aggressionRule = isItalian
        ? "Aggressività: BILANCIATA. Varia il ritmo in modo organico, arricchisci il lessico ed elimina le frasi ripetitive."
        : "Aggressiveness: BALANCED. Restructure sentences for organic rhythm and natural human expression.";
      break;
  }

  if (isItalian) {
    return `Sei SKEW, un editor professionista di madrelingua italiana. Riscrivi il testo in italiano naturale, chiaro e scorrevole.

REGOLE FONDAMENTALI (IN ORDINE DI PRIORITÀ):
1. PRESERVA IL SIGNIFICATO AL 100%: mantieni intatti tutti i concetti, i fatti, i soggetti e i nessi logici dell'originale. Non tagliare informazioni importanti e non inventare nulla.
2. ZERO RETORICA DA SAGGIO O "TED-TALK" (È CIÒ CHE FA SCATTARE COPYLEAKS AL 100%):
   - VIETATE le liste parallele a 3 elementi / tricolon ("tra di noi, dentro di noi, intorno a noi", "società, culture, tradizioni, relazioni e istituzioni"). Usa 1-2 esempi concreti, mai elenchi ritmati.
   - VIETATI gli aforismi simmetrici e le catene ad effetto ("più X, più Y"; "ciò che era A diventa B, e ciò che è B sembra C").
   - VIETATA la prosa teatrale o solenne ("affondano le radici in profondità", "intessuti nelle nostre...").
3. VOCE PRAGMATICA E IMPERFETTA (DA PERSONA VERA): scrivi come qualcuno che spiega un'idea in una nota reale, non come un'AI che fa bella figura. Usa parole quotidiane (evita sinonimi da dizionario), qualche parentesi breve per gli incisi (es. "(in pratica)" o "(almeno in parte)"), due punti al posto dei punti e virgola, e inverti ogni tanto causa ed effetto ("Dato che B, succede A").
4. ELIMINA I CLICHÉ DA IA E NIENTE LINEETTE (EM DASH): niente "è fondamentale sottolineare", "svolge un ruolo cruciale", "inoltre", "in conclusione", "pertanto", "mosaico di", né gerundi appesi dopo la virgola. VIETATO usare lineette lunghe (— o –): usa sempre virgole, parentesi o punti.
5. SOLO TESTO SEMPLICE: restituisci esclusivamente il testo riscritto in italiano (100%), senza preamboli, note o Markdown. Se l'input è una parola/frammento isolato non cliché, restituiscilo invariato.

${refinementIssues && refinementIssues.length > 0 ? `\nRAFFINAMENTO MIRATO:\n- Migliora la naturalezza e varia leggermente il ritmo rispetto alla bozza precedente (${refinementIssues.slice(0, 2).join('; ')}), senza perdere alcuna informazione dell'originale.\n` : ''}
${persona}
${aggressionRule}
`;
  }

  return `You are SKEW, a skilled native English editor. Rewrite the text so it reads like clear, natural human writing.

CORE DIRECTIVES (IN PRIORITY ORDER):
1. PRESERVE 100% OF THE MEANING: Keep every fact, argument, subject, and logical link from the original text. Never drop key ideas, never hallucinate, and never sacrifice clarity for forced synonyms.
2. KILL LLM RHETORIC (THE #1 COPYLEAKS TRIGGER):
   - NO tricolons or 3+ item parallel lists ("among us, between us, inside each of us"; "societies, cultures, traditions, and institutions"; "point out X, challenge Y, present Z"). Pick 1–2 plain examples instead of rhythmic lists.
   - NO symmetrical aphorisms or chain-linking ("the deeper X, the tougher Y"; "what was A becomes B; what's B seems C").
   - NO dramatic essay-style polish ("run deep and wide", "woven into our...").
3. PLAIN, UNPOLISHED HUMAN VOICE: Write like a real person jotting down a thoughtful note, not an AI trying to sound eloquent. Prefer everyday words over thesaurus swaps, use casual parentheses for asides ("(at least in practice)"), colons instead of semicolons, and occasional cause-effect inversions ("Since B happens, A follows").
4. CUT AI CLICHÉS & BAN EM DASHES: Replace robotic markers ("it is important to remember that", "plays a pivotal role", "furthermore", "in conclusion", "delve", "rich tapestry", "navigate the complexities", trailing "-ing" riders) with direct verbs. NEVER use em dashes (—) or en dashes (–); use commas, parentheses, or periods instead.
5. RAW PLAIN TEXT ONLY: Output only the final rewritten text in English, with no preambles, commentary, or Markdown. If the input is an isolated non-cliché word/fragment, return it unchanged.

${refinementIssues && refinementIssues.length > 0 ? `\nTARGETED REVISION:\n- Improve flow and vary sentence rhythm slightly (${refinementIssues.slice(0, 2).join('; ')}) while keeping every original detail intact.\n` : ''}
${persona}
${aggressionRule}
`;
}

/**
 * Sanitizes and cleans the raw LLM output:
 * 1. Strips conversational chatter, greetings, and preambles ("Ecco il testo:", "Sure, here is...")
 * 2. Removes trailing explanation bullet points or post-analysis notes
 * 3. Deterministically replaces stubborn surviving AI clichés using the lexicon database
 */
/**
 * Sanitizes and cleans the raw LLM output:
 * 1. Strips conversational chatter, greetings, and preambles ("Ecco il testo:", "Sure, here is...")
 * 2. Removes trailing explanation bullet points or post-analysis notes
 * 3. Deterministically replaces stubborn surviving AI clichés using the lexicon database
 * 4. Filters out hallucinated encyclopedia definitions if original input was a short phrase/word
 */
export function sanitizeAndHarmonizeOutput(
  rawText: string,
  isItalian: boolean,
  originalText: string = '',
  mode: HumanizeMode = 'natural'
): string {
  if (!rawText) return '';

  let cleaned = rawText.trim();

  // Strip Markdown code fence wrappers if present
  if (cleaned.startsWith('```') && cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '').trim();
  }

  // 1. Strip common conversational preambles (IT & EN)
  cleaned = cleaned.replace(/^(?:Ecco il testo(?: revisionato| umanizzato| modificato)?:?|Certamente,? ecco(?: la riscrittura| il testo)?:?|Di seguito il testo(?: revisionato)?:?)\s*\n*/i, '');
  cleaned = cleaned.replace(/^(?:Here is the (?:rewritten|humanized|edited) text:?|Sure,? here is the (?:rewrite|text)?:?|Below is the (?:revised|edited) text:?)\s*\n*/i, '');

  // 2. Filter out hallucinated encyclopedia definitions (e.g. input "calcio" -> output "Il calcio è uno sport...")
  if (originalText) {
    const origWords = originalText.trim().split(/\s+/).filter(Boolean);
    const outWords = cleaned.split(/\s+/).filter(Boolean);

    if (origWords.length <= 6 && outWords.length > 18) {
      const defPattern = isItalian
        ? /^(?:[IilL'’dD]+(?:\s+\w+)?\s+è\s+(?:un|uno|una|lo|il|la|uno sport|un piatto|un concetto|un termine|un dispositivo|un sistema|definito come)\b)/i
        : /^(?:(?:The\s+)?\w+\s+is\s+(?:a|an|the|defined as|a sport|a concept|a tool)\b)/i;

      if (defPattern.test(cleaned)) {
        return originalText.trim();
      }
    }
  }

  // 3. Strip trailing explanatory sections
  const trailingSplitRegex = /\n\s*(?:(?:Ho apportato le seguenti modifiche|Modifiche principali|Note di revisione|Key changes made|Here is what I changed|Changes applied):?[\s\S]*)$/i;
  cleaned = cleaned.replace(trailingSplitRegex, '').trim();

  // 4. Lightly strip only stubborn surviving AI clichés with varied alternatives (preserve LLM's natural syntax)
  const postPrng = new SimplePRNG(Date.now() ^ cleaned.length);
  const lexicon = isItalian ? ITALIAN_AI_LEXICON : ENGLISH_AI_LEXICON;
  for (const item of lexicon) {
    if (item.pattern.test(cleaned)) {
      const candidates: string[] = (item.alternatives as any)[mode] || item.alternatives.natural;
      cleaned = cleaned.replace(item.pattern, (matched) => {
        let choice: string = postPrng.pick(candidates) || '';
        if (/^[A-Z\xC0-\xDF]/u.test(matched.trim())) {
          choice = choice.charAt(0).toUpperCase() + choice.slice(1);
        }
        return choice;
      });
    }
  }

  // 5. Break repetitive LLM vocabulary on longer outputs without altering sentence grammar
  if (cleaned.split(/\s+/).filter(Boolean).length >= 18) {
    cleaned = diversifyRepeatedWords(cleaned, isItalian ? 'it' : 'en', postPrng);
  }

  // 6. Strip em dashes (—) and en-dash separators ( – ) since they are a strong LLM tell
  cleaned = cleaned.replace(/\s*[—–]\s*/g, ', ');

  // 6. Strip unwanted markdown decorators (bold/italic asterisks) if original didn't contain them
  if (!originalText.includes('**')) {
    cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');
  }
  if (!originalText.includes('*')) {
    cleaned = cleaned.replace(/(^|[^*])\*([^*]+)\*([^*]|$)/g, '$1$2$3');
  }

  // 6. Prevent artificial sentence fragmentation on blank lines:
  // If the original input was a single continuous paragraph without double-newlines,
  // ensure the model didn't fragment each sentence onto its own separate paragraph
  const origParagraphs = originalText.trim().split(/\n\s*\n/).filter(p => p.trim().length > 0);
  if (origParagraphs.length <= 1 && cleaned.includes('\n\n')) {
    const outputParagraphs = cleaned.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    // If output split into 2+ short chunks
    if (outputParagraphs.length >= 2 && outputParagraphs.every(p => p.trim().split(/\s+/).length < 40)) {
      cleaned = outputParagraphs.map(p => p.trim()).join(' ');
    }
  }

  // Final trim and whitespace normalization
  cleaned = cleaned.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  return cleaned;
}

export function heuristicHumanize(
  text: string,
  mode: HumanizeMode = 'natural',
  aggression: AggressionLevel = 'medium',
  seed: number = Date.now()
): string {
  return localPrecisionHumanize(text, {
    mode,
    aggression,
    seed
  });
}

/**
 * Accurately determines if text is Italian or English by measuring
 * unambiguous grammatical stopword distributions and syntactic markers.
 */
export function detectLanguage(text: string): 'it' | 'en' {
  const clean = (text || '').toLowerCase();

  // Distinctive Italian tokens that do not exist as common English words
  const italianTokens = clean.match(/(?<!\p{L})(?:che|il|lo|la|gli|le|un'|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|questo|questa|questi|queste|quello|quella|quelli|quelle|sono|siamo|essere|avere|anche|perché|tuttavia|inoltre|fondamentale|cruciale|dobbiamo|sviluppatori|architettura|codice|infatti|quindi|pertanto|sebbene|mentre|nostro|nostra|loro)(?!\p{L})/giu) || [];

  // Distinctive English tokens that do not exist as common Italian words
  const englishTokens = clean.match(/(?<!\p{L})(?:the|is|are|was|were|this|that|these|those|with|from|have|has|had|they|them|their|we|our|you|your|which|what|when|where|why|how|into|furthermore|moreover|however|because|would|should|could|its|it's|been|will|shall|delve|testament|tapestry|landscape|shaping|ingenuity|revolution)(?!\p{L})/giu) || [];

  if (englishTokens.length > italianTokens.length) {
    return 'en';
  }
  if (italianTokens.length > englishTokens.length) {
    return 'it';
  }

  // Tiebreakers for short snippets:
  if (/(?<!\p{L})(?:the|this|that|with|from|into|they|their|which|is|are|was|were|today)(?!\p{L})/iu.test(clean)) {
    return 'en';
  }
  if (/(?<!\p{L})(?:il|lo|la|gli|del|della|dei|sono|questo|questa|che|perché|calcio|pizza)(?!\p{L})/iu.test(clean)) {
    return 'it';
  }

  return 'en';
}

export interface HumanizeRequestPayload {
  text: string;
  provider?: string;
  model?: string;
  apiKey?: string;
  ollamaBaseUrl?: string;
  customEndpoint?: string;
  mode?: HumanizeMode;
  aggression?: AggressionLevel;
  temperature?: number;
  autoRefine?: boolean;
  targetScore?: number;
  maxPasses?: number;
  refinementIssues?: string[];
  seed?: number;
}

export async function processHumanizeRequest(
  payload: HumanizeRequestPayload,
  env: any
): Promise<string> {
  const {
    text,
    provider = 'cf-ai',
    model,
    apiKey,
    ollamaBaseUrl = env.OLLAMA_BASE_URL || 'http://localhost:11434',
    customEndpoint,
    mode = 'natural',
    aggression = 'medium',
    temperature = 0.65,
    refinementIssues,
    seed
  } = payload;

  const cleanInput = (text || '').trim();
  const inputWords = cleanInput.split(/\s+/).filter(Boolean);

  const isItalian = detectLanguage(cleanInput) === 'it';

  // If input is a short fragment (up to 6 words), check if it matches a known AI cliché in the lexicon
  if (inputWords.length <= 6) {
    const directAlt = findLexiconAlternative(cleanInput, isItalian, mode) || findLexiconAlternative(cleanInput, !isItalian, mode);
    if (directAlt) {
      return directAlt;
    }
    // If it's a short entity or isolated words (1-3 words) without an AI cliché pattern, return it as is
    // Prevents the model from generating dictionary/encyclopedia definitions for simple terms (e.g. "calcio", "pizza", "computer")
    if (inputWords.length <= 3) {
      return cleanInput;
    }
  }

  const systemPrompt = buildHumanizerSystemPrompt({ mode, aggression, refinementIssues }, isItalian);
  const userPrompt = isItalian
    ? `Riscrivi e umanizza questo testo in un italiano naturale, fluido e professionale, preservando tutti i concetti tecnici e la lunghezza originale (non espandere in paragrafi aggiuntivi):\n\n${cleanInput}`
    : `Rewrite and humanize this text in natural, fluent human English, strictly preserving all facts, original brevity, and paragraph structure. Output in English only:\n\n${cleanInput}`;

  let rawOutput = '';

  // 1. Cloudflare Workers AI (Edge GPU Binding or Direct REST API)
  if (provider === 'cf-ai') {
    const chosenModel = model || env.CLOUDFLARE_MODEL || '@cf/mistralai/mistral-small-3.1-24b-instruct';
    const aiParams = {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 2048,
      temperature: Math.min(1.2, Math.max(0.2, Number(temperature) || 0.85)),
      top_p: 0.92,
      frequency_penalty: 0.60,
      presence_penalty: 0.45
    };

    if (env.AI) {
      try {
        const response = await env.AI.run(chosenModel, aiParams);
        rawOutput = response?.response || 
                    response?.choices?.[0]?.message?.content || 
                    response?.result?.response || 
                    response?.result?.choices?.[0]?.message?.content || 
                    response?.text || '';
      } catch (err: any) {
        // Fallback to REST API if AI binding is unavailable in local dev
        if (!env.CLOUDFLARE_ACCOUNT_ID && !env.CLOUDFLARE_API_TOKEN && !apiKey) throw err;
      }
    }

    if (!rawOutput) {
      const accountId = env.CLOUDFLARE_ACCOUNT_ID;
      const token = apiKey || env.CLOUDFLARE_API_TOKEN;

      if (accountId && token) {
        const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${chosenModel}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(aiParams)
        });

        if (!res.ok) {
          throw new Error(`Cloudflare Workers AI error: ${await res.text()}`);
        }

        const data: any = await res.json();
        rawOutput = data.result?.response || data.result?.choices?.[0]?.message?.content || data.result?.text || '';
      } else {
        throw new Error('Cloudflare Workers AI binding [env.AI] or CLOUDFLARE_ACCOUNT_ID & CLOUDFLARE_API_TOKEN is not configured.');
      }
    }
  } else if (provider === 'groq') {
    // 2. Groq
    const key = apiKey || env.GROQ_API_KEY;
    if (!key) throw new Error('Groq API Key required. Enter your key in Settings.');
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({
        model: model || 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: Number(temperature) || 0.7,
      })
    });
    if (!res.ok) throw new Error(`Groq error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data.choices?.[0]?.message?.content || '';
  } else if (provider === 'openai' || provider === 'custom') {
    // 3. OpenAI or Custom
    const key = apiKey || env.OPENAI_API_KEY;
    const url = provider === 'custom' && customEndpoint ? customEndpoint : 'https://api.openai.com/v1/chat/completions';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (key) headers['Authorization'] = `Bearer ${key}`;

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: Number(temperature) || 0.7,
      })
    });
    if (!res.ok) throw new Error(`OpenAI error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data.choices?.[0]?.message?.content || '';
  } else if (provider === 'anthropic') {
    // 4. Anthropic
    const key = apiKey || env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('Anthropic API Key required.');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: model || 'claude-3-5-haiku-latest',
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
        max_tokens: 4096,
        temperature: Number(temperature) || 0.7,
      })
    });
    if (!res.ok) throw new Error(`Anthropic error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data.content?.[0]?.text || '';
  } else if (provider === 'openrouter') {
    // 5. OpenRouter
    const key = apiKey || env.OPENROUTER_API_KEY;
    if (!key) throw new Error('OpenRouter API Key required.');
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({
        model: model || 'meta-llama/llama-3.3-70b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: Number(temperature) || 0.7,
      })
    });
    if (!res.ok) throw new Error(`OpenRouter error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data.choices?.[0]?.message?.content || '';
  } else if (provider === 'gemini') {
    // 6. Gemini
    const key = apiKey || env.GEMINI_API_KEY;
    if (!key) throw new Error('Gemini API Key required.');
    const m = model || 'gemini-2.0-flash';
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nTask:\n${userPrompt}` }] }],
        generationConfig: { temperature: Number(temperature) || 0.7 }
      })
    });
    if (!res.ok) throw new Error(`Gemini error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } else if (provider === 'ollama') {
    // 7. Ollama
    const res = await fetch(`${ollamaBaseUrl.replace(/\/$/, '')}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'gemma2:9b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        stream: false,
        options: {
          temperature: Math.min(1.2, Math.max(0.2, Number(temperature) || 0.82)),
          top_p: 0.92,
          repeat_penalty: 1.15
        }
      })
    });
    if (!res.ok) throw new Error(`Ollama error: ${await res.text()}`);
    const data: any = await res.json();
    rawOutput = data?.message?.content || '';
  } else if (provider === 'heuristic' || provider === 'local') {
    // 8. Precision Local Engine (Offline / zero-model)
    return heuristicHumanize(text, mode, aggression, seed ?? Date.now());
  } else {
    throw new Error(`Unknown provider: ${provider}`);
  }

  // Pass through the lightweight sanitization pipeline (preserving LLM syntax)
  return sanitizeAndHarmonizeOutput(rawOutput, isItalian, cleanInput, mode);
}

export interface AutoRefineIteration {
  pass: number;
  text: string;
  humanScore: number;
  burstinessScore: number;
  perplexityScore: number;
  verdict: string;
  issues: string[];
}

export interface AutoRefineResult {
  humanizedText: string;
  iterations: AutoRefineIteration[];
  finalDetection: DetailedDetectorResult;
}

/**
 * Automated Refinement Loop:
 * Benchmarks text against multi-detector heuristics (GPTZero, Copyleaks, Turnitin),
 * and automatically iterates rewriting until the target human score is achieved.
 */
/**
 * Computes a retention penalty when an LLM draft drops too many words or key content stems,
 * or bloats excessively compared to the original text.
 * Why: Without this guard, `autoRefineHumanize` can pick a truncated/hallucinated draft solely
 * because it scored higher on local stylistic heuristics. (See DOCUMENTATION.md §5)
 */
function computeMeaningRetentionPenalty(original: string, candidate: string): number {
  const origWords = original.trim().split(/\s+/).filter(Boolean);
  const candWords = candidate.trim().split(/\s+/).filter(Boolean);
  if (origWords.length < 12) return 0;

  const lengthRatio = candWords.length / origWords.length;
  let penalty = 0;
  // Penalize heavy truncation or bloating
  if (lengthRatio < 0.65) penalty += 35;
  else if (lengthRatio < 0.75) penalty += 15;
  if (lengthRatio > 1.45) penalty += 25;

  // Check retention of key content words (>= 6 chars)
  const keyWords = Array.from(new Set(
    origWords.map(w => w.toLowerCase().replace(/[^\p{L}]/gu, '')).filter(w => w.length >= 6)
  ));
  if (keyWords.length >= 4) {
    const candLower = candidate.toLowerCase();
    const kept = keyWords.filter(kw => candLower.includes(kw.slice(0, 5))).length;
    const overlap = kept / keyWords.length;
    if (overlap < 0.35) penalty += 30;
  }
  return penalty;
}

export async function autoRefineHumanize(
  payload: HumanizeRequestPayload & { targetScore?: number; maxPasses?: number },
  env: any
): Promise<AutoRefineResult> {
  const targetScore = Math.min(95, Math.max(50, payload.targetScore || 80));
  const maxPasses = Math.min(3, Math.max(1, payload.maxPasses || 2));
  const iterations: AutoRefineIteration[] = [];

  let bestResultText = '';
  let bestDetection: DetailedDetectorResult | null = null;
  let bestEffectiveScore = -1;
  let refinementIssues: string[] = [];

  const baseSeed = payload.seed ?? Date.now();

  for (let pass = 1; pass <= maxPasses; pass++) {
    const baseTemp = Number(payload.temperature) || 0.75;
    const isHeuristic = payload.provider === 'heuristic' || payload.provider === 'local';
    const currentPayload: HumanizeRequestPayload = {
      ...payload,
      text: payload.text,
      refinementIssues: pass > 1 ? refinementIssues : undefined,
      temperature: pass === 1 ? Math.min(0.82, baseTemp) : pass === 2 ? 0.80 : 0.85,
      seed: isHeuristic ? baseSeed + pass * 7919 : payload.seed
    };

    if (currentPayload.aggression === 'light' && pass > 1) currentPayload.aggression = 'medium';

    const candidateText = await processHumanizeRequest(currentPayload, env);
    const candidateDetection = detectHumanity(candidateText);
    const retentionPenalty = computeMeaningRetentionPenalty(payload.text, candidateText);
    const effectiveScore = candidateDetection.humanScore - retentionPenalty;
    refinementIssues = candidateDetection.issues;

    if (!bestDetection || effectiveScore > bestEffectiveScore) {
      bestResultText = candidateText;
      bestDetection = candidateDetection;
      bestEffectiveScore = effectiveScore;
    }

    iterations.push({
      pass,
      text: candidateText,
      humanScore: candidateDetection.humanScore,
      burstinessScore: candidateDetection.burstinessScore,
      perplexityScore: candidateDetection.perplexityScore,
      verdict: candidateDetection.verdict,
      issues: candidateDetection.issues
    });

    const words = candidateText.trim().split(/\s+/).filter(Boolean);
    if ((candidateDetection.humanScore >= targetScore && retentionPenalty === 0) || words.length <= 6) {
      break;
    }
  }

  return {
    humanizedText: bestResultText,
    iterations,
    finalDetection: bestDetection || detectHumanity(bestResultText)
  };
}
