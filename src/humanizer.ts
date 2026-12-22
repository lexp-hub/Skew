/**
 * SKEW - AI Humanizer Engine
 *
 * Routes rewrite requests exclusively to Cloudflare Workers AI (`cf-ai`)
 * or the deterministic offline engine (`heuristic`).
 * See DOCUMENTATION.md §5 (LLM Pipeline & Meaning-Retention Guard) for design rationale.
 */

import { localPrecisionHumanize, SimplePRNG, diversifyRepeatedWords, ExperimentalOptions } from './localEngine';
import { ITALIAN_AI_LEXICON, ENGLISH_AI_LEXICON, findLexiconAlternative } from './lexicon';
import { detectHumanity, DetailedDetectorResult } from './detector';

export type HumanizeMode = 'natural' | 'casual' | 'academic' | 'editorial' | 'executive';
export type AggressionLevel = 'light' | 'medium' | 'aggressive';

export interface HumanizeOptions {
  mode: HumanizeMode;
  aggression: AggressionLevel;
  refinementIssues?: string[];
  previousDraft?: string;
}

export function buildHumanizerSystemPrompt(options: HumanizeOptions, isItalian: boolean = false): string {
  const { mode, aggression, refinementIssues } = options;

  let persona = "";
  switch (mode) {
    case 'casual':
      persona = isItalian
        ? "Tono: Colloquiale, diretto ed espressivo, come in una conversazione intelligente ma informale."
        : "Tone: Conversational, warm, and direct, as if explaining something clearly to a colleague.";
      break;
    case 'academic':
      persona = isItalian
        ? "Tono: Saggistico e analitico, preciso e fluido, senza formule scolastiche o transizioni meccaniche."
        : "Tone: Analytical and scholarly yet readable, with concrete verbs and zero formulaic transitions.";
      break;
    case 'editorial':
      persona = isItalian
        ? "Tono: Giornalistico incisivo, con verbi attivi forti e aperture nette."
        : "Tone: Crisp editorial voice, active verbs, sharp openings, no filler.";
      break;
    case 'executive':
      persona = isItalian
        ? "Tono: Essenziale, pragmatico e asciutto, senza giri di parole o gergo aziendale."
        : "Tone: Tight, pragmatic executive prose; cut bloat and corporate clichés.";
      break;
    case 'natural':
    default:
      persona = isItalian
        ? "Tono: Autentico, scorrevole e sobrio, come un buon redattore madrelingua."
        : "Tone: Clean, natural human prose written with quiet clarity.";
      break;
  }

  let aggressionRule = "";
  switch (aggression) {
    case 'light':
      aggressionRule = isItalian
        ? "Intensità: LIEVE. Sistema solo i passaggi rigidi o i cliché evidenti lasciando quasi intatta l'impalcatura delle frasi."
        : "Strength: LIGHT. Smooth stiff phrasing and strip obvious AI tells while keeping most sentence structures intact.";
      break;
    case 'aggressive':
      aggressionRule = isItalian
        ? "Intensità: PROFONDA. Ristruttura da zero l'ordine delle proposizioni, spezza o fondi i periodi monotoni e riscrivi ogni frase con voce autentica, preservando ogni fatto."
        : "Strength: DEEP. Thoroughly restructure clause order, break or merge uniform sentences, and rewrite each sentence in a fresh human voice while keeping every fact.";
      break;
    case 'medium':
    default:
      aggressionRule = isItalian
        ? "Intensità: BILANCIATA. Parafrasa ogni frase cambiando aperture, ritmo e lessico quotidiano, senza tagliare dettagli."
        : "Strength: BALANCED. Rephrase every sentence with fresh openings, varied rhythm, and everyday wording without dropping details.";
      break;
  }

  if (isItalian) {
    return `Sei SKEW, un editor madrelingua italiano. Fai un editing rigoroso riga per riga (NON una parafrasi libera o un riassunto) per rendere il testo naturale e indistinguibile da prosa umana reale.

REGOLE INDEROGABILI:
1. FEDELTÀ ASSOLUTA: conserva ogni fatto, numero, data, percentuale, nome proprio, termine tecnico e nesso logico dell'originale. Non omettere dettagli, non inventare nulla e resta entro ±15% della lunghezza originale.
2. RITMO ASIMMETRICO (ANTI-METRONOMO): spezza la cadenza uniforme da AI (15-19 parole per frase). Alterna frasi secche e brevi (5-9 parole) a periodi irregolari più lunghi (18-26 parole). Non iniziare mai due frasi consecutive con lo stesso schema.
3. APERTURE DIRETTE E PROSA CONCRETA: apri subito sul soggetto, sul dato o sulla condizione reale. Trasforma le nominalizzazioni ("l'implementazione di", "la gestione della") in verbi attivi, sciogli i gerundi appesi a fine frase e preferisci parole quotidiane a sinonimi ricercati o solenni.
4. ZERO SIMMETRIE E ZERO CLICHÉ RLHF: vietati tricolon e liste parallele a 3 elementi (es. "quando A, quando B o quando C"), antitesi negative tipiche di GPT ("non X, ma Y", "non solo X, ma anche Y", "non è né A né B", "né X né Y", "più che X, dovrebbe essere Y" — parti sempre dall'affermazione positiva!), catene ripetitive di "dovrebbe/non dovrebbe", aforismi ad effetto, lineette lunghe (— o –), e formule di transizione ("è importante notare", "è fondamentale sottolineare", "svolge un ruolo cruciale", "inoltre", "pertanto", "tuttavia", "in conclusione", "nel panorama attuale"). NON sostituire le transizioni schematiche di introduzione/conclusione con sinonimi: **eliminale direttamente** quando la frase regge da sola. Evita di chiudere frasi diverse con la stessa coda generica ("nel lungo periodo", "nel mondo moderno") e varia drasticamente la lunghezza delle frasi (4-8 parole alternate a 22-30 parole). Spezza anche l'eventuale simmetria a 2 frasi uguali per paragrafo mantenendo tutte le idee e gli eventuali titoli.
5. SOLO TESTO PULITO: restituisci esclusivamente il testo editato in italiano, senza commenti, titoli aggiunti o Markdown extra.

ESEMPIO:
- Prima: "È fondamentale sottolineare che, nel 2025, l'automazione svolge un ruolo cruciale nel migliorare l'efficienza, permettendo alle aziende di ridurre i costi del 30%."
- Dopo: "Nel 2025 l'automazione pesa ormai sui conti aziendali. I costi calano fino al 30%, e il lavoro quotidiano scorre con meno intoppi."

${refinementIssues && refinementIssues.length > 0 ? `\nCORREZIONE MIRATA SULLA BOZZA PRECEDENTE:\n- Problemi rilevati: ${refinementIssues.slice(0, 3).join('; ')}.\n- Correggi questi aspetti ripristinando ogni numero, nome e concetto dell'originale.\n` : ''}
${persona}
${aggressionRule}
`;
  }

  return `You are SKEW, a sharp native English line editor. Perform strict line-editing (NOT free paraphrasing or summarization) so the passage reads like uneven, authentic human prose.

HARD RULES:
1. STRICT FIDELITY: Keep 100% of facts, numbers, dates, percentages, proper nouns, technical terms, and logical claims from the original. Drop nothing, invent nothing, and stay within ±15% of the original word count.
2. ASYMMETRIC RHYTHM (ANTI-METRONOME): Break AI's uniform 15-19 word cadence. Alternate crisp short statements (5-9 words) with uneven longer sentences (18-26 words). Never open consecutive sentences with the same syntactic pattern.
3. DIRECT, CONCRETE PROSE: Start straight on the subject, fact, or condition. Convert abstract nouns ("the optimization of", "the implementation of") into active verbs, unwrap trailing "-ing" riders (", allowing teams to..."), and favor plain everyday phrasing over polished essay diction.
4. BAN RLHF SYMMETRIES & TELLS: No tricolons or anaphoric three-part lists ("when A, when B, or when C"), no GPT negative-parallelism antitheses ("not X, but Y", "not merely X, nor Y", "X is neither A nor B", "not this nor that", "more than X. It should be one in which Y" — lead with the positive claim instead!), no repetitive normative "should / should not" chains or "in which / under which" clauses (use "where", active verbs, and natural contractions unless Tone is scholarly), no aphorisms, no em/en dashes (— or –), and no meta-transitions ("it is worth noting", "it is important to remember", "plays a pivotal role", "furthermore", "moreover", "however", "in conclusion", "delve", "tapestry"). **Drop** schematic intro/body/conclusion signposts instead of swapping them for synonyms. Never end multiple sentences with the same generic coda ("over the long term", "in the modern world"), and push sentence length contrast sharply (4-8 word punches mixed with 22-30 word sentences). Break uniform 2-sentence paragraph symmetry while preserving every idea and heading.
5. CLEAN OUTPUT ONLY: Return only the edited English text with no preamble, notes, or added Markdown.

EXAMPLE:
- Before: "It is worth noting that in 2025, clear written documentation plays a vital role for distributed teams, allowing them to cut meeting time by 30%."
- After: "In 2025 written docs keep distributed teams moving. They cut meeting time by 30% and skip endless status calls."

${refinementIssues && refinementIssues.length > 0 ? `\nTARGETED REVISION ON PREVIOUS DRAFT:\n- Issues found: ${refinementIssues.slice(0, 3).join('; ')}.\n- Fix these points and restore every number, name, and fact from the original.\n` : ''}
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

  // 5. Break only 3x+ exact word repetitions on longer LLM outputs without altering 1st-occurrence LLM choices
  if (cleaned.split(/\s+/).filter(Boolean).length >= 18) {
    cleaned = diversifyRepeatedWords(cleaned, isItalian ? 'it' : 'en', postPrng, undefined, 'light');
  }

  // 6. Strip em dashes (—) and en-dash separators ( – ) cleanly without creating double commas
  cleaned = cleaned
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/,\s*,+/g, ', ')
    .replace(/([.;:!?])\s*,/g, '$1 ');

  // 7. Strip stray outer quotation marks if the original wasn't wrapped in quotes
  const trimmedOrig = originalText.trim();
  if (
    cleaned.length > 2 &&
    ((cleaned.startsWith('"') && cleaned.endsWith('"') && !(trimmedOrig.startsWith('"') && trimmedOrig.endsWith('"'))) ||
      (cleaned.startsWith('«') && cleaned.endsWith('»') && !(trimmedOrig.startsWith('«') && trimmedOrig.endsWith('»'))))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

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
  seed: number = Date.now(),
  experimental?: ExperimentalOptions
): string {
  return localPrecisionHumanize(text, {
    mode,
    aggression,
    seed,
    experimental
  });
}

/**
 * Accurately determines if text is Italian or English by measuring
 * unambiguous grammatical stopword distributions and syntactic markers.
 */
export function detectLanguage(text: string): 'it' | 'en' {
  const clean = (text || '').toLowerCase();

  // Distinctive Italian tokens that do not exist as common English words
  const italianTokens = clean.match(/(?<!\p{L})(?:che|il|lo|la|gli|le|un'|una|di|da|tra|fra|per|senza|infine|del|dello|della|dei|degli|delle|al|allo|alla|ai|agli|alle|dal|dallo|dalla|dai|dagli|dalle|sul|sullo|sulla|sui|sugli|sulle|nel|nello|nella|nei|negli|nelle|questo|questa|questi|queste|quello|quella|quelli|quelle|sono|siamo|essere|avere|anche|perché|tuttavia|inoltre|fondamentale|cruciale|dobbiamo|sviluppatori|architettura|codice|infatti|quindi|pertanto|sebbene|mentre|nostro|nostra|loro)(?!\p{L})/giu) || [];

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
  mode?: HumanizeMode;
  aggression?: AggressionLevel;
  temperature?: number;
  autoRefine?: boolean;
  targetScore?: number;
  maxPasses?: number;
  refinementIssues?: string[];
  previousDraft?: string;
  seed?: number;
  experimental?: ExperimentalOptions;
}

interface RewriteChunk {
  text: string;
  joinWith: string;
}

function splitIntoRewriteChunks(text: string, maxChunkWords: number = 380): RewriteChunk[] {
  const paragraphs = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  if (paragraphs.length === 0) return [{ text, joinWith: '' }];

  const expanded: Array<{ text: string; paraBreakAfter: boolean }> = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean).length;
    if (words <= 500) {
      expanded.push({ text: para, paraBreakAfter: true });
      continue;
    }
    const sentences = para.split(/(?<=[.!?])\s+/).filter(Boolean);
    let buf: string[] = [];
    let bufWords = 0;
    for (let i = 0; i < sentences.length; i++) {
      const s = sentences[i];
      const sw = s.split(/\s+/).filter(Boolean).length;
      if (buf.length > 0 && bufWords + sw > 350) {
        expanded.push({ text: buf.join(' '), paraBreakAfter: false });
        buf = [s];
        bufWords = sw;
      } else {
        buf.push(s);
        bufWords += sw;
      }
    }
    if (buf.length > 0) {
      expanded.push({ text: buf.join(' '), paraBreakAfter: true });
    } else if (expanded.length > 0) {
      expanded[expanded.length - 1].paraBreakAfter = true;
    }
  }

  const chunks: RewriteChunk[] = [];
  let curParts: string[] = [];
  let curWords = 0;

  for (let i = 0; i < expanded.length; i++) {
    const item = expanded[i];
    const iw = item.text.split(/\s+/).filter(Boolean).length;
    if (curParts.length > 0 && curWords + iw > maxChunkWords) {
      const prevJoin = expanded[i - 1]?.paraBreakAfter ? '\n\n' : ' ';
      chunks.push({ text: curParts.join('\n\n'), joinWith: prevJoin });
      curParts = [item.text];
      curWords = iw;
    } else {
      curParts.push(item.text);
      curWords += iw;
    }
    if (!item.paraBreakAfter && i < expanded.length - 1 && curParts.length > 0) {
      chunks.push({ text: curParts.join('\n\n'), joinWith: ' ' });
      curParts = [];
      curWords = 0;
    }
  }
  if (curParts.length > 0) {
    chunks.push({ text: curParts.join('\n\n'), joinWith: '' });
  }
  return chunks;
}

async function invokeLLMProvider(
  _chunkText: string,
  opts: {
    provider: string;
    model?: string;
    systemPrompt: string;
    userPrompt: string;
    effectiveTemp: number;
    maxTokens: number;
  },
  env: any
): Promise<string> {
  const {
    provider,
    model,
    systemPrompt,
    userPrompt,
    effectiveTemp,
    maxTokens
  } = opts;

  if (provider !== 'cf-ai') {
    throw new Error(`Unknown provider: ${provider}`);
  }

  const fallbackModel = '@cf/mistralai/mistral-small-3.1-24b-instruct';
  const chosenModel = model || env.CLOUDFLARE_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const aiParams = {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: maxTokens,
    temperature: effectiveTemp,
    top_p: 0.90,
    frequency_penalty: 0.28,
    presence_penalty: 0.18
  };

  const extractCfText = (response: any) =>
    response?.response ||
    response?.choices?.[0]?.message?.content ||
    response?.result?.response ||
    response?.result?.choices?.[0]?.message?.content ||
    response?.text || '';

  if (env.AI) {
    try {
      const response = await env.AI.run(chosenModel, aiParams);
      const extracted = extractCfText(response);
      if (extracted) return extracted;
    } catch (err: any) {
      if (chosenModel !== fallbackModel) {
        try {
          const fbRes = await env.AI.run(fallbackModel, aiParams);
          const fbExtracted = extractCfText(fbRes);
          if (fbExtracted) return fbExtracted;
        } catch (fbErr: any) {
          if (!env.CLOUDFLARE_ACCOUNT_ID && !env.CLOUDFLARE_API_TOKEN) throw fbErr;
        }
      } else if (!env.CLOUDFLARE_ACCOUNT_ID && !env.CLOUDFLARE_API_TOKEN) {
        throw err;
      }
    }
  }

  const accountId = env.CLOUDFLARE_ACCOUNT_ID;
  const token = env.CLOUDFLARE_API_TOKEN;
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
    return extractCfText(data);
  }
  throw new Error('Cloudflare Workers AI binding [env.AI] or CLOUDFLARE_ACCOUNT_ID & CLOUDFLARE_API_TOKEN is not configured.');
}

export async function processHumanizeRequest(
  payload: HumanizeRequestPayload,
  env: any
): Promise<string> {
  const {
    text,
    provider = 'cf-ai',
    model,
    mode = 'natural',
    aggression = 'medium',
    temperature,
    refinementIssues,
    previousDraft,
    seed,
    experimental
  } = payload;

  if (provider === 'heuristic' || provider === 'local') {
    return heuristicHumanize(text, mode, aggression, seed ?? Date.now(), experimental);
  }

  const cleanInput = (text || '').trim();
  const inputWords = cleanInput.split(/\s+/).filter(Boolean);
  const isItalian = detectLanguage(cleanInput) === 'it';

  // If input is a short fragment (up to 6 words), check if it matches a known AI cliché in the lexicon
  if (inputWords.length <= 6) {
    const directAlt = findLexiconAlternative(cleanInput, isItalian, mode) || findLexiconAlternative(cleanInput, !isItalian, mode);
    if (directAlt) {
      return directAlt;
    }
    if (inputWords.length <= 3) {
      return cleanInput;
    }
  }

  const defaultTemp = aggression === 'light' ? 0.50 : aggression === 'aggressive' ? 0.85 : 0.72;
  const effectiveTemp = temperature !== undefined && temperature !== null && !Number.isNaN(Number(temperature))
    ? Math.min(1.2, Math.max(0.2, Number(temperature)))
    : defaultTemp;

  const systemPrompt = buildHumanizerSystemPrompt({ mode, aggression, refinementIssues, previousDraft }, isItalian);
  const chunks = inputWords.length > 420 ? splitIntoRewriteChunks(cleanInput, 380) : [{ text: cleanInput, joinWith: '' }];

  const rewrittenParts: string[] = [];
  for (let idx = 0; idx < chunks.length; idx++) {
    const chunk = chunks[idx];
    const chunkWords = chunk.text.split(/\s+/).filter(Boolean).length;
    const maxTokens = Math.min(4096, Math.max(1024, Math.ceil(chunkWords * 2.6)));

    let userPrompt = '';
    if (chunks.length > 1) {
      userPrompt = isItalian
        ? `Fai line-editing fedele solo di questa sezione (Parte ${idx + 1} di ${chunks.length}) in italiano naturale. Mantieni ogni numero, fatto e paragrafo originale senza aggiungere introduzioni o conclusioni:\n\n${chunk.text}`
        : `Line-edit only this excerpt (Part ${idx + 1} of ${chunks.length}) into natural human English. Preserve every number, fact, and paragraph break without adding intros or conclusions:\n\n${chunk.text}`;
    } else if (previousDraft && refinementIssues && refinementIssues.length > 0) {
      userPrompt = isItalian
        ? `Testo originale:\n${chunk.text}\n\nBozza precedente da correggere (${refinementIssues.slice(0, 2).join('; ')}):\n${previousDraft}\n\nRestituisci solo la versione corretta e fedele a ogni numero e concetto dell'originale:`
        : `Original text:\n${chunk.text}\n\nPrevious draft to fix (${refinementIssues.slice(0, 2).join('; ')}):\n${previousDraft}\n\nReturn only the corrected draft, faithful to every number and fact from the original:`;
    } else {
      userPrompt = isItalian
        ? `Fai line-editing fedele di questo testo in italiano naturale con ritmo asimmetrico, conservando il 100% di fatti, numeri, nomi e lunghezza (±15%):\n\n${chunk.text}`
        : `Line-edit this text into natural human English with asymmetric sentence rhythm while preserving 100% of facts, numbers, entities, and length (±15%):\n\n${chunk.text}`;
    }

    const rawChunk = await invokeLLMProvider(chunk.text, {
      provider,
      model,
      systemPrompt,
      userPrompt,
      effectiveTemp,
      maxTokens
    }, env);

    const sanitizedChunk = sanitizeAndHarmonizeOutput(rawChunk, isItalian, chunk.text, mode);
    rewrittenParts.push(sanitizedChunk + (idx < chunks.length - 1 ? chunk.joinWith : ''));
  }

  return rewrittenParts.join('').trim();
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
function computeMeaningRetentionPenalty(
  original: string,
  candidate: string,
  isItalian: boolean
): { penalty: number; issues: string[] } {
  const origWords = original.trim().split(/\s+/).filter(Boolean);
  const candWords = candidate.trim().split(/\s+/).filter(Boolean);
  if (origWords.length < 12) return { penalty: 0, issues: [] };

  const lengthRatio = candWords.length / origWords.length;
  let penalty = 0;
  const issues: string[] = [];

  // Tighter length bounds to prevent summarization or bloated regeneration
  if (lengthRatio < 0.68) {
    penalty += 35;
    issues.push(isItalian ? 'La bozza è troppo corta rispetto all\'originale: non riassumere' : 'Draft is too short compared to the original: do not summarize');
  } else if (lengthRatio < 0.78) {
    penalty += 20;
  }
  if (lengthRatio > 1.42) {
    penalty += 35;
    issues.push(isItalian ? 'La bozza è troppo lunga rispetto all\'originale: resta entro ±15%' : 'Draft is too long compared to the original: stay within ±15%');
  } else if (lengthRatio > 1.28) {
    penalty += 20;
  }

  // Hard check on numbers, dates, percentages, and mid-sentence acronyms/proper nouns
  const candLower = candidate.toLowerCase();
  const origNumbers = Array.from(new Set(original.match(/\b\d+(?:[.,]\d+)?%?\b/g) || []));
  const missingNumbers = origNumbers.filter(num => !candidate.includes(num));

  const midProperMatches = Array.from(new Set(
    (original.match(/(?<=[a-z,;:]\s+)(?:[A-Z]{2,}|[A-Z][a-z]{3,})\b/g) || [])
  ));
  const missingEntities = midProperMatches.filter(ent => !candLower.includes(ent.toLowerCase()));

  const missingCount = missingNumbers.length + missingEntities.length;
  if (missingCount > 0) {
    penalty += Math.min(36, missingCount * 12);
    issues.push(
      isItalian
        ? `Hai omesso numeri o dettagli dell'originale (${[...missingNumbers, ...missingEntities].slice(0, 4).join(', ')}): ripristinali tutti senza riassumere`
        : `Dropped numbers or key terms from the original (${[...missingNumbers, ...missingEntities].slice(0, 4).join(', ')}): restore every fact without summarizing`
    );
  }

  // Check retention of key content words (>= 6 chars)
  const keyWords = Array.from(new Set(
    origWords.map(w => w.toLowerCase().replace(/[^\p{L}]/gu, '')).filter(w => w.length >= 6)
  ));
  if (keyWords.length >= 4) {
    const kept = keyWords.filter(kw => candLower.includes(kw.slice(0, 5))).length;
    const overlap = kept / keyWords.length;
    if (overlap < 0.48) {
      penalty += 30;
      issues.push(
        isItalian
          ? 'La bozza si è allontanata troppo dai concetti chiave dell\'originale: mantieni fede al testo sorgente'
          : 'Draft drifted too far from the original key concepts: stay faithful to the source text'
      );
    }
  }
  return { penalty, issues };
}

function computeMinimalChangePenalty(
  original: string,
  candidate: string,
  aggression: AggressionLevel
): number {
  const wa = original.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const wb = candidate.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (wa.length < 12 || aggression === 'light') return 0;

  let diffs = Math.abs(wa.length - wb.length);
  const minLen = Math.min(wa.length, wb.length);
  for (let i = 0; i < minLen; i++) {
    if (wa[i] !== wb[i]) diffs++;
  }
  const diffRatio = diffs / wa.length;
  if (aggression === 'aggressive' && diffRatio < 0.16) return 35;
  if (aggression === 'medium' && diffRatio < 0.08) return 30;
  return 0;
}

export async function autoRefineHumanize(
  payload: HumanizeRequestPayload & { targetScore?: number; maxPasses?: number },
  env: any
): Promise<AutoRefineResult> {
  const targetScore = Math.min(95, Math.max(50, payload.targetScore || 80));
  const maxPasses = Math.min(3, Math.max(1, payload.maxPasses || 2));
  const iterations: AutoRefineIteration[] = [];
  const isItalian = detectLanguage(payload.text) === 'it';

  let bestResultText = '';
  let bestDetection: DetailedDetectorResult | null = null;
  let bestEffectiveScore = -1;
  let refinementIssues: string[] = [];
  let prevDraft = '';

  const baseSeed = payload.seed ?? Date.now();
  const aggression = payload.aggression || 'medium';

  for (let pass = 1; pass <= maxPasses; pass++) {
    const baseTemp = Number(payload.temperature) || (aggression === 'light' ? 0.50 : aggression === 'aggressive' ? 0.85 : 0.72);
    const isHeuristic = payload.provider === 'heuristic' || payload.provider === 'local';
    const currentPayload: HumanizeRequestPayload = {
      ...payload,
      text: payload.text,
      refinementIssues: pass > 1 ? refinementIssues : undefined,
      previousDraft: pass > 1 && !isHeuristic ? prevDraft : undefined,
      temperature: pass === 1 ? Math.min(0.85, baseTemp) : pass === 2 ? Math.min(0.90, baseTemp + 0.08) : 0.92,
      seed: isHeuristic ? baseSeed + pass * 7919 : payload.seed
    };

    if (currentPayload.aggression === 'light' && pass > 1) currentPayload.aggression = 'medium';

    const candidateText = await processHumanizeRequest(currentPayload, env);
    const candidateDetection = detectHumanity(candidateText);
    const retention = computeMeaningRetentionPenalty(payload.text, candidateText, isItalian);
    const minChangePenalty = computeMinimalChangePenalty(payload.text, candidateText, aggression);
    const effectiveScore = candidateDetection.humanScore - retention.penalty - minChangePenalty;

    const passIssues = [...retention.issues, ...candidateDetection.issues];
    if (minChangePenalty > 0) {
      passIssues.unshift(
        isItalian
          ? 'La bozza è troppo simile al testo originale: ristruttura davvero aperture e ordine delle frasi'
          : 'Draft is too close to the original: restructure sentence openings and clause order'
      );
    }
    refinementIssues = passIssues;
    prevDraft = candidateText;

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
      issues: passIssues
    });

    const words = candidateText.trim().split(/\s+/).filter(Boolean);
    if ((candidateDetection.humanScore >= targetScore && retention.penalty === 0 && minChangePenalty === 0) || words.length <= 6) {
      break;
    }
  }

  return {
    humanizedText: bestResultText,
    iterations,
    finalDetection: bestDetection || detectHumanity(bestResultText)
  };
}
