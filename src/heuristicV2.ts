/**
 * SKEW - Heuristic v2 Structural Optimizer
 *
 * Pure TypeScript, zero-dependency, acyclic module providing:
 * 1. Collocation & entity shield (§N§ placeholders) to eliminate out-of-context word swaps.
 * 2. Lightweight POS disambiguator & context-gated synonym application.
 * 3. Six grammar-preserving structural rewriting operators (de-nominalization, voice pivot,
 *    topicalization/opening pivot, colon/period split, relative unwrap, combined polish).
 * 4. Sentence-level beam-search optimizer + paragraph burstiness curve sculptor.
 */

import { IT_THESAURUS } from './dictionaries/itDict';
import { EN_THESAURUS } from './dictionaries/enDict';

export type V2Mode = 'natural' | 'casual' | 'academic' | 'editorial' | 'executive';
export type V2Aggression = 'light' | 'medium' | 'aggressive';
export type SimplePOS = 'noun' | 'verb' | 'adj' | 'adv' | 'other';

export interface DocRhythmState {
  prevParaLastLen: number;
  usedStancePivots: Set<string>;
  usedDictChoices: Map<string, string>;
  paraLens: number[];
  shouldCount: number;
}

export function createDocRhythmState(): DocRhythmState {
  return {
    prevParaLastLen: 0,
    usedStancePivots: new Set<string>(),
    usedDictChoices: new Map<string, string>(),
    paraLens: [],
    shouldCount: 0,
  };
}

export interface V2Helpers {
  splitIntoSentences: (text: string) => string[];
  canSafelySplitClause: (p1: string, p2: string, conj: string, lang: 'it' | 'en') => boolean;
  hasAdjacentDuplicate: (text: string, offset: number, matchLen: number, replacement: string) => boolean;
  isItalianPhonotacticMatch: (text: string, offset: number, origWord: string, candidate: string) => boolean;
  fixGrammarAndArticles: (text: string, lang: 'it' | 'en') => string;
  tokenDiffRatio: (a: string, b: string) => number;
}

class LocalPRNG {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 1;
  }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  pick<T>(items: T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
}

// ---------------------------------------------------------------------------
// 1. COLLOCATION & ENTITY SHIELD (§0§, §1§, ...)
// ---------------------------------------------------------------------------

const FROZEN_COLLOCATIONS_IT: string[] = [
  'catene di approvvigionamento', 'catena di approvvigionamento',
  'sistema immunitario', 'sistema nervoso', 'sistema solare', 'sistema operativo',
  'sistema sanitario', 'sistema scolastico', 'sistema economico', 'sistema fiscale',
  'sistema giudiziario', 'pannelli solari', 'pannello solare',
  'centrali a carbone', 'centrale a carbone', 'centrali nucleari', 'centrale nucleare',
  'centrali elettriche', 'centrale elettrica',
  'energie rinnovabili', 'energia rinnovabile', 'energia pulita', 'energia elettrica',
  'gas naturale', 'gas serra', 'riscaldamento climatico', 'cambiamento climatico',
  'transizione energetica', 'trasformazione digitale', 'intelligenza artificiale',
  'apprendimento automatico', 'materie prime', 'terre rare',
  'trasporto pubblico', 'trasporto marittimo', 'aviazione commerciale',
  'linea di montaggio', 'reparto spedizioni', 'fase REM',
  'sonno profondo', 'sonno leggero', 'senso di appartenenza', 'salute mentale',
  'basso reddito', 'lavoro di squadra', 'mercato del lavoro', 'dibattito pubblico',
  'isolamento termico', 'pompaggio idroelettrico', 'batterie al litio',
  'idrogeno verde', 'ammoniaca sintetica', 'biocarburanti avanzati',
  'reti elettriche', 'reti intelligenti', 'sensori ottici',
  'tempo libero', 'vita privata', 'vita quotidiana'
].sort((a, b) => b.length - a.length);

const FROZEN_COLLOCATIONS_EN: string[] = [
  'local government', 'local economy',
  'local markets', 'local market', 'local shops', 'local authorities', 'local news',
  'natural gas', 'natural language', 'natural world', 'natural resources',
  'machine learning', 'artificial intelligence', 'deep learning',
  'neural networks', 'neural network', 'operating system', 'immune system',
  'solar system', 'nervous system', 'solar panels', 'solar panel',
  'power plants', 'power plant', 'climate change', 'greenhouse gas',
  'supply chains', 'supply chain', 'public transport', 'mental health',
  'real estate', 'open source', 'data centers', 'data center',
  'time zones', 'time zone', 'pull requests', 'pull request',
  'Cloudflare Workers', 'United States', 'European Union', 'New York',
  'standard of living', 'purchasing power', 'trade unions', 'self-sufficiency',
  'free market', 'private property', 'public interest', 'private initiative',
  'individual initiative', 'economic power', 'economic freedom', 'individual liberty',
  'voluntary cooperation', 'voluntary association'
].sort((a, b) => b.length - a.length);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const IT_COLLOCATION_RES = FROZEN_COLLOCATIONS_IT.map(
  phrase => new RegExp(`(?<!\\p{L})${escapeRegExp(phrase)}(?!\\p{L})`, 'giu')
);
const EN_COLLOCATION_RES = FROZEN_COLLOCATIONS_EN.map(
  phrase => new RegExp(`(?<!\\p{L})${escapeRegExp(phrase)}(?!\\p{L})`, 'giu')
);

export function protectFrozenCollocations(
  text: string,
  lang: 'it' | 'en'
): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const stash = (match: string): string => {
    const id = tokens.length;
    tokens.push(match);
    return `§${id}§`;
  };

  let masked = text;

  // 1. Protect URLs, inline code, and quoted spans
  masked = masked.replace(/https?:\/\/[^\s<>()]+/g, stash);
  masked = masked.replace(/`[^`\n]+`/g, stash);
  masked = masked.replace(/"[^"\n]{2,120}"|«[^»\n]{2,120}»/g, stash);

  // 2. Protect fixed multi-word collocations (preserving original casing)
  const collocationRes = lang === 'it' ? IT_COLLOCATION_RES : EN_COLLOCATION_RES;
  for (const re of collocationRes) {
    re.lastIndex = 0;
    masked = masked.replace(re, (m) => stash(m));
  }

  // 3. Protect standalone numbers, years, decimals, percentages (avoiding inside §N§ tokens)
  masked = masked.replace(/(?<!§)(?<!\p{L})\d+(?:[.,]\d+)?%?(?!\p{L})(?!§)/gu, stash);

  return { masked, tokens };
}

export function restoreFrozenCollocations(text: string, tokens: string[]): string {
  if (tokens.length === 0) return text;
  let out = text;
  for (let pass = 0; pass < 3; pass++) {
    if (!out.includes('§')) break;
    out = out.replace(/§(\d+)§/g, (full, idxStr) => {
      const idx = Number(idxStr);
      return idx >= 0 && idx < tokens.length ? tokens[idx] : full;
    });
  }
  return out;
}

function getPlaceholders(text: string): string[] {
  return (text.match(/§\d+§/g) || []).sort();
}

// ---------------------------------------------------------------------------
// 2. LIGHTWEIGHT POS DISAMBIGUATOR & CONTEXT-GATED SYNONYMS
// ---------------------------------------------------------------------------

export function inferSimplePOS(
  prevWord: string,
  word: string,
  nextWord: string,
  lang: 'it' | 'en'
): SimplePOS {
  const prev = (prevWord || '').toLowerCase();
  const w = (word || '').toLowerCase();
  const next = (nextWord || '').toLowerCase();

  if (!w || w.startsWith('§')) return 'other';

  if (lang === 'it') {
    if (/(?:mente)$/.test(w) && w.length > 6) return 'adv';
    if (/^(?:il|lo|la|i|gli|le|un|uno|una|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dallo|dalla|dai|dagli|dalle|questo|questa|questi|queste|ogni|molto|molta|molti|molte)$/.test(prev)) {
      if (/(?:ale|ile|ore|ico|ica|ici|iche|oso|osa|ivo|iva|ante|ente)$/.test(w) && /^[a-zàèéìòù]{3,}$/i.test(next) && !/^(?:di|a|in|da|con|su|per|tra|fra|e|o|che|è|sono)$/.test(next)) {
        return 'adj';
      }
      return 'noun';
    }
    if (/(?:are|ere|ire|arsi|ersi|irsi)$/.test(w) && w.length >= 5) return 'verb';
    if (/^(?:non|può|possono|deve|devono|si|ci|che|e|o)$/.test(prev) && /(?:a|e|o|ano|ono|ino|isce|iscono)$/.test(w)) {
      return 'verb';
    }
    if (/(?:zione|sione|mento|ità|ezza|anza|enza)$/.test(w)) return 'noun';
    if (/(?:ale|ile|ico|ica|ici|iche|oso|osa|ivo|iva|abile|ibile)$/.test(w)) return 'adj';
    return 'other';
  }

  // English
  const irregularParticiples = /^(?:understood|seen|known|taken|given|made|built|held|kept|left|found|shown|written|spoken|driven|drawn|grown|chosen|broken|bound|meant|put|set|cut|run|led|paid|said|told|sold|brought|thought|bought|caught|taught|fought|sought|sent|spent|lent|bent|dealt|felt|heard|met|read|won|lost|done|gone|begun|become|come|overcome|undergone|regarded|considered|permitted|treated|presented|confined|suppressed|concentrated|imposed|distributed|restricted|justified|connected|rooted|subordinated|exercised|accumulated)$/;
  if (/(?:ly)$/.test(w) && w.length > 4 && !/^(?:only|early|daily|weekly|likely|friendly|apply|rely|supply|reply)$/.test(w)) {
    return 'adv';
  }
  if (/^(?:and|or)$/.test(prev) && /^(?:from|to|by|in|with|on|against)$/.test(next)) {
    return 'other';
  }
  if (/^(?:to|will|would|can|could|should|must|may|might|do|does|did|don't|doesn't|didn't)$/.test(prev)) {
    return 'verb';
  }
  if (/^(?:the|a|an|this|these|those|my|your|his|her|its|our|their|some|any|many|several|each|every)$/.test(prev)) {
    if (/^[a-z]{3,}$/i.test(next) && !/^(?:of|to|in|on|at|by|for|with|from|and|or|but|that|which|is|are|was|were|has|have|had|can|will)$/.test(next)) {
      if (/(?:al|ic|ive|ous|ful|less|able|ible|ar|ry|nt|y)$/.test(w) || /^(?:clear|local|natural|plain|direct|strong|weak|steady|major|minor|key|new|old)$/.test(w)) {
        return 'adj';
      }
    }
    return 'noun';
  }
  if (/(?:tion|sion|ment|ness|ity|ship|ence|ance)$/.test(w)) return 'noun';
  if (/(?:able|ible|ous|ful|less|ive|ical|ary|ory)$/.test(w)) return 'adj';
  if (/^(?:is|are|was|were|be|been|get|gets|got|very|quite|more|most|less|too|become|becomes|became|remain|remains|stays?|looks?|feels?|seems?)$/.test(prev)) {
    if (/^(?:is|are|was|were|be|been|get|gets|got|become|becomes|became)$/.test(prev) && (w.endsWith('ed') || irregularParticiples.test(w))) {
      return 'other';
    }
    return 'adj';
  }
  return 'other';
}

interface ContextualSynonymRule {
  pos: SimplePOS | 'any';
  alts: string[];
  requireBefore?: RegExp;
  forbidBefore?: RegExp;
  requireAfter?: RegExp;
  forbidAfter?: RegExp;
}

const CONTEXTUAL_IT_SYNONYMS: Record<string, ContextualSynonymRule> = {
  centrale: {
    pos: 'adj',
    forbidBefore: /^(?:la|una|della|nella|alla|dalla|questa|quella)$/i,
    alts: ['principale', 'chiave']
  },
  sistema: {
    pos: 'noun',
    forbidAfter: /^(?:immunitario|nervoso|solare|operativo|sanitario|fiscale|politico|giudiziario|digestivo|cardiovascolare|elettrico)\b/i,
    alts: ['meccanismo', 'assetto', 'impianto']
  },
  ruolo: {
    pos: 'noun',
    requireAfter: /^(?:centrale|chiave|decisivo|importante|fondamentale|cruciale|attivo|preciso|diretto)\b/i,
    alts: ['peso', 'compito']
  },
  modello: {
    pos: 'noun',
    forbidAfter: /^(?:linguistico|matematico|statistico|climatico|economico|fisico|centralizzato)\b/i,
    alts: ['schema', 'assetto']
  },
  // High-confidence context-safe IT words
  approccio: { pos: 'noun', alts: ['metodo', 'criterio'] },
  chiaro: { pos: 'adj', alts: ['netto', 'limpido', 'evidente'] },
  chiara: { pos: 'adj', alts: ['netta', 'limpida', 'evidente'] },
  migliora: { pos: 'any', alts: ['affina', 'potenzia'] },
  riduce: { pos: 'any', alts: ['abbassa', 'limita', 'frena'] },
  consente: { pos: 'any', alts: ['permette'] },
  importante: { pos: 'adj', alts: ['rilevante', 'determinante'] },
  rapido: { pos: 'adj', alts: ['veloce'] },
  rapida: { pos: 'adj', alts: ['veloce'] },
  velocemente: { pos: 'adv', alts: ['in fretta', 'rapidamente'] },
  spesso: { pos: 'adv', alts: ['di frequente', 'non di rado'] },
};

const CONTEXTUAL_EN_SYNONYMS: Record<string, ContextualSynonymRule> = {
  local: {
    pos: 'adj',
    requireAfter: /^(?:heuristics|engine|model|storage|cache|server|runtime|device|processing|execution|mode|rules)\b/i,
    alts: ['on-device', 'offline']
  },
  clear: {
    pos: 'adj',
    requireAfter: /^(?:communication|documentation|rules|goals|guidelines|vision|message|writing|notes|process|plan|signal|results|picture|direction)\b/i,
    alts: ['plain', 'direct', 'straightforward']
  },
  natural: {
    pos: 'adj',
    requireAfter: /^(?:flow|writing|prose|tone|voice|rhythm|style|cadence|phrasing)\b/i,
    alts: ['human', 'organic', 'relaxed']
  },
  system: {
    pos: 'noun',
    forbidBefore: /^(?:immune|nervous|solar|operating|legal|tax|school|health|political)\b/i,
    alts: ['setup', 'structure']
  },
  use: {
    pos: 'verb',
    forbidBefore: /^(?:the|a|an|this|that|in|of|for|no|its|their|our|your|common|daily|wide|heavy|proper|real)$/i,
    alts: ['rely on', 'apply']
  },
  uses: {
    pos: 'verb',
    forbidBefore: /^(?:the|a|an|this|that|in|of|for|no|its|their|our|your|common|daily|wide|heavy|proper|real)$/i,
    alts: ['relies on', 'applies']
  },
  effective: { pos: 'adj', alts: ['practical', 'solid'] },
  consistent: { pos: 'adj', alts: ['steady', 'regular'] },
  reliable: { pos: 'adj', alts: ['dependable', 'solid'] },
  quickly: { pos: 'adv', alts: ['fast', 'rapidly'] },
  often: { pos: 'adv', alts: ['usually', 'frequently'] },
  significant: { pos: 'adj', alts: ['meaningful', 'notable'] },
};

// ---------------------------------------------------------------------------
// 2B. KOBAK ET AL. (2025) EXCESS-LLM VOCABULARY PURGE
// ---------------------------------------------------------------------------

export const KOBAK_EN_REPLACEMENTS: Record<string, string[]> = {
  delve: ['look', 'dig'],
  delves: ['looks', 'digs'],
  delving: ['looking', 'digging'],
  intricate: ['complex', 'knotted'],
  pivotal: ['key', 'central'],
  underscore: ['show', 'stress'],
  underscores: ['shows', 'stresses'],
  underscoring: ['showing', 'stressing'],
  bolster: ['boost', 'back'],
  bolsters: ['boosts', 'backs'],
  bolstering: ['boosting', 'backing'],
  foster: ['build', 'grow'],
  fosters: ['builds', 'grows'],
  fostering: ['building', 'growing'],
  showcase: ['show', 'display'],
  showcases: ['shows', 'displays'],
  showcasing: ['showing', 'displaying'],
  tapestry: ['mix', 'blend'],
  meticulous: ['careful', 'exact'],
  meticulously: ['carefully', 'closely'],
  realm: ['field', 'area'],
  testament: ['proof', 'sign'],
  interplay: ['mix', 'link'],
  multifaceted: ['varied', 'layered'],
  nuanced: ['subtle', 'fine'],
  paramount: ['top', 'vital'],
  comprehensive: ['full', 'broad'],
  leverage: ['use'],
  leverages: ['uses'],
  leveraging: ['using'],
  streamline: ['speed up', 'trim'],
  streamlines: ['speeds up', 'trims'],
  harness: ['use', 'tap'],
  harnessing: ['using', 'tapping'],
  elevate: ['raise', 'lift'],
  embark: ['start', 'begin'],
  seamless: ['smooth', 'clean'],
  seamlessly: ['smoothly', 'cleanly'],
  transformative: ['major', 'deep'],
  vibrant: ['lively', 'active'],
  holistic: ['full', 'whole'],
  synergy: ['teamwork', 'fit'],
  paradigm: ['model', 'frame'],
  'ever-evolving': ['changing', 'shifting'],
  accomplish: ['finish', 'reach'],
};

export const KOBAK_IT_REPLACEMENTS: Record<string, string[]> = {
  cruciale: ['centrale', 'chiave'],
  fondamentale: ['basilare', 'essenziale'],
  olistico: ['completo', 'globale'],
  olistica: ['completa', 'globale'],
  trasformativo: ['profondo', 'netto'],
  trasformativa: ['profonda', 'netta'],
  sinergia: ['cooperazione', 'collaborazione'],
  paradigma: ['schema', 'modello'],
  ecosistema: ['contesto', 'ambiente'],
  implementare: ['adottare', 'applicare'],
  ottimizzare: ['snellire', 'affinare'],
  sottolineare: ['rimarcare', 'notare'],
  evidenziare: ['mostrare', 'indicare'],
  configurarsi: ['presentarsi', 'apparire'],
  intricato: ['complesso', 'fitto'],
  meticoloso: ['attento', 'preciso'],
  sfaccettato: ['vario', 'articolato'],
  imprescindibile: ['vitale', 'essenziale', 'determinante'],
};

export const KOBAK_EN_WORDS = new Set(Object.keys(KOBAK_EN_REPLACEMENTS));
export const KOBAK_IT_WORDS = new Set(Object.keys(KOBAK_IT_REPLACEMENTS));

export function purgeKobakLexicon(
  text: string,
  lang: 'it' | 'en',
  seed: number,
  helpers: V2Helpers
): string {
  const table = lang === 'it' ? KOBAK_IT_REPLACEMENTS : KOBAK_EN_REPLACEMENTS;
  const prng = new LocalPRNG(seed);
  return text.replace(/(?<!§)(?<!-)(?<!\p{L})(\p{L}+(?:-\p{L}+)?)(?!\p{L})(?!-)(?!§)/gu, (word, _g, offset: number) => {
    const key = word.toLowerCase();
    const alts = table[key];
    if (!alts || alts.length === 0) return word;
    const prevChar = offset > 0 ? text[offset - 1] : '';
    if (prevChar === "'" || prevChar === '’') return word;
    const pool = alts.filter(cand => {
      if (lang === 'it' && !helpers.isItalianPhonotacticMatch(text, offset, word, cand)) return false;
      if (helpers.hasAdjacentDuplicate(text, offset, word.length, cand)) return false;
      return true;
    });
    if (pool.length === 0) return word;
    const chosen = prng.pick(pool);
    return /^[A-Z\xC0-\xDF]/u.test(word)
      ? chosen.charAt(0).toUpperCase() + chosen.slice(1)
      : chosen;
  });
}

// ---------------------------------------------------------------------------
// 2C. FULL MYTHES DICTIONARY POS-VERIFIED LOOKUP + EN MORPHOLOGY
// ---------------------------------------------------------------------------

function pickShorterPlainAlt(
  word: string,
  rawPipe: string,
  lastUsed: string | undefined,
  text: string,
  offset: number,
  lang: 'it' | 'en',
  helpers: V2Helpers,
  prng: LocalPRNG
): string | null {
  const alts = rawPipe.split('|').filter(Boolean);
  if (alts.length === 0) return null;
  const safe = alts.filter(cand => {
    if (cand.toLowerCase() === word.toLowerCase()) return false;
    if (cand === lastUsed) return false;
    if (lang === 'it' && !helpers.isItalianPhonotacticMatch(text, offset, word, cand)) return false;
    if (helpers.hasAdjacentDuplicate(text, offset, word.length, cand)) return false;
    return true;
  });
  if (safe.length === 0) return null;
  // Prefer shorter/equal plain words (countering Kobak et al. Latinate verbosity)
  const shorter = safe.filter(c => c.length <= word.length + 1);
  const pool = shorter.length > 0 ? shorter : safe;
  return prng.pick(pool);
}

function inflectEnVerb(base: string, suffix: 's' | 'ed' | 'ing'): string {
  if (suffix === 's') {
    if (/(?:s|sh|ch|x|z|o)$/.test(base)) return base + 'es';
    if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + 'ies';
    return base + 's';
  }
  if (suffix === 'ed') {
    if (base.endsWith('e')) return base + 'd';
    if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + 'ied';
    return base + 'ed';
  }
  // ing
  if (base.endsWith('e') && !base.endsWith('ee')) return base.slice(0, -1) + 'ing';
  return base + 'ing';
}

function lookupEnDict(key: string, pos: SimplePOS): { raw: string; suffix: '' | 's' | 'ed' | 'ing' } | null {
  if (pos === 'adj' && EN_THESAURUS.adj[key]) return { raw: EN_THESAURUS.adj[key], suffix: '' };
  if (pos === 'adv' && EN_THESAURUS.adv[key]) return { raw: EN_THESAURUS.adv[key], suffix: '' };
  if (pos === 'noun') {
    if (EN_THESAURUS.noun[key]) return { raw: EN_THESAURUS.noun[key], suffix: '' };
    if (key.length > 5 && key.endsWith('s') && !key.endsWith('ss')) {
      const sing = key.endsWith('ies') ? key.slice(0, -3) + 'y' : key.endsWith('es') ? key.slice(0, -2) : key.slice(0, -1);
      if (EN_THESAURUS.noun[sing]) return { raw: EN_THESAURUS.noun[sing], suffix: 's' };
    }
  }
  if (pos === 'verb') {
    if (EN_THESAURUS.verb[key]) return { raw: EN_THESAURUS.verb[key], suffix: '' };
    if (key.length > 5 && key.endsWith('ing')) {
      const b1 = key.slice(0, -3);
      const b2 = b1 + 'e';
      if (EN_THESAURUS.verb[b1]) return { raw: EN_THESAURUS.verb[b1], suffix: 'ing' };
      if (EN_THESAURUS.verb[b2]) return { raw: EN_THESAURUS.verb[b2], suffix: 'ing' };
    }
    if (key.length > 5 && key.endsWith('ed')) {
      const b1 = key.slice(0, -2);
      const b2 = key.slice(0, -1);
      const b3 = key.endsWith('ied') ? key.slice(0, -3) + 'y' : '';
      if (EN_THESAURUS.verb[b1]) return { raw: EN_THESAURUS.verb[b1], suffix: 'ed' };
      if (EN_THESAURUS.verb[b2]) return { raw: EN_THESAURUS.verb[b2], suffix: 'ed' };
      if (b3 && EN_THESAURUS.verb[b3]) return { raw: EN_THESAURUS.verb[b3], suffix: 'ed' };
    }
    if (key.length > 4 && key.endsWith('s') && !key.endsWith('ss')) {
      const b1 = key.slice(0, -1);
      const b2 = key.endsWith('ies') ? key.slice(0, -3) + 'y' : key.endsWith('es') ? key.slice(0, -2) : '';
      if (EN_THESAURUS.verb[b1]) return { raw: EN_THESAURUS.verb[b1], suffix: 's' };
      if (b2 && EN_THESAURUS.verb[b2]) return { raw: EN_THESAURUS.verb[b2], suffix: 's' };
    }
  }
  return null;
}

function lookupItDict(key: string, prevWord: string, pos: SimplePOS): string | null {
  const prev = prevWord.toLowerCase();
  if (pos === 'adv') return IT_THESAURUS.av[key] || null;
  if (pos === 'verb' && /(?:are|ere|ire)$/.test(key)) return IT_THESAURUS.vi[key] || null;
  if (pos === 'adj') {
    if (key.endsWith('o') && IT_THESAURUS.ao[key]) return IT_THESAURUS.ao[key];
    if (key.endsWith('a') && IT_THESAURUS.aa[key]) return IT_THESAURUS.aa[key];
    if (key.endsWith('i') && IT_THESAURUS.ai[key]) return IT_THESAURUS.ai[key];
    if (key.endsWith('e')) return IT_THESAURUS.ae[key] || IT_THESAURUS.aep[key] || null;
  }
  if (pos === 'noun') {
    const isMascDet = /^(?:il|lo|un|uno|del|dello|nel|nello|sul|sullo|dal|dallo|questo)$/.test(prev);
    const isFemDet = /^(?:la|una|della|nella|sulla|dalla|questa)$/.test(prev);
    if (isMascDet && IT_THESAURUS.nm[key]) return IT_THESAURUS.nm[key];
    if (isFemDet && IT_THESAURUS.nf[key]) return IT_THESAURUS.nf[key];
  }
  return null;
}

export function applyContextualSynonyms(
  text: string,
  lang: 'it' | 'en',
  aggression: V2Aggression,
  seed: number,
  helpers: V2Helpers,
  rhythm?: DocRhythmState
): string {
  const table = lang === 'it' ? CONTEXTUAL_IT_SYNONYMS : CONTEXTUAL_EN_SYNONYMS;
  const prng = new LocalPRNG(seed);
  const curatedProb = aggression === 'light' ? 0.35 : aggression === 'aggressive' ? 0.92 : 0.72;
  const dictProb = aggression === 'light' ? 0.08 : aggression === 'aggressive' ? 0.30 : 0.18;

  // Always purge statistically over-represented Kobak et al. (2025) LLM words first
  const kobakCleaned = purgeKobakLexicon(text, lang, seed + 11, helpers);

  return kobakCleaned.replace(/(?<!§)(?<!\p{L})(\p{L}{3,})(?!\p{L})(?!§)/gu, (word, _g, offset: number) => {
    if (/^[A-Z]{2,}$/.test(word)) return word;
    const prevChar = offset > 0 ? kobakCleaned[offset - 1] : '';
    if (prevChar === "'" || prevChar === '’') return word;

    const key = word.toLowerCase();
    const beforeSlice = kobakCleaned.slice(Math.max(0, offset - 32), offset);
    const afterSlice = kobakCleaned.slice(offset + word.length, Math.min(kobakCleaned.length, offset + word.length + 32));
    const prevWord = (beforeSlice.match(/([§\p{L}0-9]+)\s*$/u) || [])[1] || '';
    const nextWord = (afterSlice.match(/^\s*([§\p{L}0-9]+)/u) || [])[1] || '';

    // 1. Check curated context-gated rules first
    const rule = table[key];
    if (rule) {
      if (prng.next() > curatedProb) return word;
      if (rule.requireBefore && !rule.requireBefore.test(prevWord)) return word;
      if (rule.forbidBefore && rule.forbidBefore.test(prevWord)) return word;
      if (rule.requireAfter && !rule.requireAfter.test(nextWord)) return word;
      if (rule.forbidAfter && rule.forbidAfter.test(nextWord)) return word;

      if (rule.pos !== 'any') {
        const inferred = inferSimplePOS(prevWord, word, nextWord, lang);
        if (inferred !== 'other' && inferred !== rule.pos) return word;
        if (inferred === 'other' && !rule.requireAfter && !rule.forbidBefore && (key === 'use' || key === 'uses' || key === 'centrale')) {
          return word;
        }
      }

      const candidates = rule.alts.filter(cand => {
        if (lang === 'it' && !helpers.isItalianPhonotacticMatch(kobakCleaned, offset, word, cand)) return false;
        if (helpers.hasAdjacentDuplicate(kobakCleaned, offset, word.length, cand)) return false;
        return true;
      });
      if (candidates.length === 0) return word;

      const chosen = prng.pick(candidates);
      return /^[A-Z\xC0-\xDF]/u.test(word)
        ? chosen.charAt(0).toUpperCase() + chosen.slice(1)
        : chosen;
    }

    // 2. Fall back to full compiled MyThes dictionary ONLY with a definite POS match
    if (word.length < 4 || prng.next() > dictProb) return word;
    const pos = inferSimplePOS(prevWord, word, nextWord, lang);
    if (pos === 'other') return word;

    const lastUsed = rhythm?.usedDictChoices.get(key);
    let chosen: string | null = null;

    if (lang === 'it') {
      const raw = lookupItDict(key, prevWord, pos);
      if (raw) {
        chosen = pickShorterPlainAlt(word, raw, lastUsed, kobakCleaned, offset, 'it', helpers, prng);
      }
    } else {
      const entry = lookupEnDict(key, pos);
      if (entry) {
        const rawBases = entry.suffix
          ? entry.raw.split('|').filter(Boolean).map(b => inflectEnVerb(b, entry.suffix as 's' | 'ed' | 'ing')).join('|')
          : entry.raw;
        chosen = pickShorterPlainAlt(word, rawBases, lastUsed, kobakCleaned, offset, 'en', helpers, prng);
      }
    }

    if (!chosen) return word;
    if (rhythm) rhythm.usedDictChoices.set(key, chosen);
    return /^[A-Z\xC0-\xDF]/u.test(word)
      ? chosen.charAt(0).toUpperCase() + chosen.slice(1)
      : chosen;
  });
}

// ---------------------------------------------------------------------------
// 3. SIX GRAMMAR-PRESERVING STRUCTURAL OPERATORS
// ---------------------------------------------------------------------------

const IT_PREP_TO_ART: Record<string, string> = {
  del: 'il ',
  dello: 'lo ',
  della: 'la ',
  "dell'": "l'",
  dei: 'i ',
  degli: 'gli ',
  delle: 'le ',
  di: '',
};

const IT_SG_VERB_AFTER_DENOM = '(?:permette|consente|aiuta|porta|richiede|esige|riduce|abbassa|migliora|aumenta|rende|favorisce|garantisce|crea|genera|evita|limita|frena|può|deve|resta|risulta|diventa|è)';

function capFirst(s: string): string {
  if (!s) return s;
  if (/^§\d+§/.test(s)) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function lowFirst(s: string): string {
  if (!s) return s;
  if (/^(?:[A-Z]{2,}\b|§\d+§)/.test(s)) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function applyDenominalization(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    const map: Array<[RegExp, string]> = [
      [new RegExp(`^La\\s+riduzione\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Ridurre'],
      [new RegExp(`^L'adozione\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Adottare'],
      [new RegExp(`^La\\s+gestione\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Gestire'],
      [new RegExp(`^L'(?:utilizzo|uso)\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Usare'],
      [new RegExp(`^L'ottimizzazione\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Ottimizzare'],
      [new RegExp(`^L'implementazione\\s+(del|dello|della|dell'|dei|degli|delle|di)\\s+([^,.;!?]{3,42}?)\\s+(${IT_SG_VERB_AFTER_DENOM}\\b.*)$`, 'iu'), 'Introdurre'],
    ];
    for (const [re, inf] of map) {
      const m = sent.match(re);
      if (m) {
        const art = IT_PREP_TO_ART[m[1].toLowerCase()] ?? '';
        variants.push(`${inf} ${art}${m[2].trim()} ${m[3].trim()}`);
      }
    }
    const lack = sent.match(/^La\s+mancanza\s+di\s+([^,.;!?]{3,38}?)\s+rende\s+difficile\s+(.*)$/iu);
    if (lack) {
      variants.push(`Senza ${lack[1].trim()} diventa difficile ${lack[2].trim()}`);
    }
    const lackCan = sent.match(/^La\s+mancanza\s+di\s+([^,.;!?]{3,38}?)\s+può\s+(.*)$/iu);
    if (lackCan) {
      variants.push(`Quando manca ${lackCan[1].trim()}, può ${lackCan[2].trim()}`);
    }
  } else {
    const enMap: Array<[RegExp, string]> = [
      [/^The\s+adoption\s+of\s+([^,.;!?]{3,42}?)\s+(allows|enables|helps|lets|makes|requires|needs|reduces|cuts|improves|boosts|is|can|will|leads|creates|brings)\b(.*)$/i, 'Adopting'],
      [/^The\s+reduction\s+of\s+([^,.;!?]{3,42}?)\s+(allows|enables|helps|lets|makes|requires|needs|improves|boosts|is|can|will|leads|creates|brings)\b(.*)$/i, 'Cutting'],
      [/^The\s+implementation\s+of\s+([^,.;!?]{3,42}?)\s+(allows|enables|helps|lets|makes|requires|needs|reduces|cuts|improves|boosts|is|can|will|leads|creates|brings)\b(.*)$/i, 'Rolling out'],
      [/^The\s+management\s+of\s+([^,.;!?]{3,42}?)\s+(allows|enables|helps|lets|makes|requires|needs|reduces|cuts|improves|boosts|is|can|will|leads|creates|brings)\b(.*)$/i, 'Managing'],
      [/^The\s+optimization\s+of\s+([^,.;!?]{3,42}?)\s+(allows|enables|helps|lets|makes|requires|needs|reduces|cuts|improves|boosts|is|can|will|leads|creates|brings)\b(.*)$/i, 'Refining'],
    ];
    for (const [re, ger] of enMap) {
      const m = sent.match(re);
      if (m) {
        variants.push(`${ger} ${m[1].trim()} ${m[2]}${m[3]}`);
      }
    }
    const enLack = sent.match(/^The\s+lack\s+of\s+([^,.;!?]{3,38}?)\s+makes\s+it\s+hard\s+to\s+(.*)$/i);
    if (enLack) {
      variants.push(`Without ${enLack[1].trim()}, it's hard to ${enLack[2].trim()}`);
    }
  }

  return variants;
}

const IT_PASSIVE_PART_TO_ACT: Record<string, { sg: string; pl: string }> = {
  usato: { sg: 'usa', pl: 'usano' },
  usata: { sg: 'usa', pl: 'usano' },
  usati: { sg: 'usa', pl: 'usano' },
  usate: { sg: 'usa', pl: 'usano' },
  utilizzato: { sg: 'usa', pl: 'usano' },
  utilizzata: { sg: 'usa', pl: 'usano' },
  utilizzati: { sg: 'usa', pl: 'usano' },
  utilizzate: { sg: 'usa', pl: 'usano' },
  gestito: { sg: 'gestisce', pl: 'gestiscono' },
  gestita: { sg: 'gestisce', pl: 'gestiscono' },
  gestiti: { sg: 'gestisce', pl: 'gestiscono' },
  gestite: { sg: 'gestisce', pl: 'gestiscono' },
  creato: { sg: 'crea', pl: 'creano' },
  creata: { sg: 'crea', pl: 'creano' },
  creati: { sg: 'crea', pl: 'creano' },
  create: { sg: 'crea', pl: 'creano' },
  sostenuto: { sg: 'sostiene', pl: 'sostengono' },
  sostenuta: { sg: 'sostiene', pl: 'sostengono' },
  sostenuti: { sg: 'sostiene', pl: 'sostengono' },
  sostenute: { sg: 'sostiene', pl: 'sostengono' },
  supportato: { sg: 'supporta', pl: 'supportano' },
  supportata: { sg: 'supporta', pl: 'supportano' },
  supportati: { sg: 'supporta', pl: 'supportano' },
  supportate: { sg: 'supporta', pl: 'supportano' },
  ridotto: { sg: 'riduce', pl: 'riducono' },
  ridotta: { sg: 'riduce', pl: 'riducono' },
  ridotti: { sg: 'riduce', pl: 'riducono' },
  ridotte: { sg: 'riduce', pl: 'riducono' },
};

const EN_PASSIVE_PART_TO_ACT: Record<string, { sg: string; pl: string }> = {
  used: { sg: 'uses', pl: 'use' },
  built: { sg: 'builds', pl: 'build' },
  managed: { sg: 'manages', pl: 'manage' },
  handled: { sg: 'handles', pl: 'handle' },
  driven: { sg: 'drives', pl: 'drive' },
  powered: { sg: 'powers', pl: 'power' },
  supported: { sg: 'supports', pl: 'support' },
  created: { sg: 'creates', pl: 'create' },
  caused: { sg: 'causes', pl: 'cause' },
  reduced: { sg: 'reduces', pl: 'reduce' },
};

function applyVoicePivot(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    if (/^È possibile\s+/i.test(sent)) variants.push(sent.replace(/^È possibile\s+/i, 'Si può '));
    if (/^Non è possibile\s+/i.test(sent)) variants.push(sent.replace(/^Non è possibile\s+/i, 'Non si può '));
    if (/^È necessario\s+/i.test(sent)) {
      variants.push(sent.replace(/^È necessario\s+/i, 'Serve '));
      variants.push(sent.replace(/^È necessario\s+/i, 'Occorre '));
    }
    if (/^Risulta fondamentale\s+/i.test(sent)) variants.push(sent.replace(/^Risulta fondamentale\s+/i, 'Conta '));

    const passMatch = sent.match(
      /^([A-ZÀÈÉÌÒÙ][^,.;!?]{3,42}?)\s+(viene|vengono)\s+(usat[oaei]|utilizzat[oaei]|gestit[oaei]|creat[oaei]|sostenut[oaei]|supportat[oaei]|ridott[oaei])\s+(dal|dallo|dalla|dall'|dai|dagli|dalle)\s+([^,.;!?]{3,38})\.$/iu
    );
    if (passMatch) {
      const subj = passMatch[1].trim();
      const part = passMatch[3].toLowerCase();
      const prep = passMatch[4].toLowerCase();
      const agent = passMatch[5].trim();
      const prepToArt: Record<string, { art: string; pl: boolean }> = {
        dal: { art: 'il ', pl: false },
        dallo: { art: 'lo ', pl: false },
        dalla: { art: 'la ', pl: false },
        "dall'": { art: "l'", pl: false },
        dai: { art: 'i ', pl: true },
        dagli: { art: 'gli ', pl: true },
        dalle: { art: 'le ', pl: true },
      };
      const meta = prepToArt[prep];
      const act = IT_PASSIVE_PART_TO_ACT[part];
      if (meta && act) {
        const verb = meta.pl ? act.pl : act.sg;
        variants.push(`${capFirst(meta.art + agent)} ${verb} ${lowFirst(subj)}.`);
      }
    }
  } else {
    if (/^It is possible to\s+/i.test(sent)) variants.push(sent.replace(/^It is possible to\s+/i, 'You can '));
    if (/^It is necessary to\s+/i.test(sent)) variants.push(sent.replace(/^It is necessary to\s+/i, 'You need to '));
    if (/^It is easy to\s+/i.test(sent)) variants.push(sent.replace(/^It is easy to\s+/i, 'You can easily '));
    if (/^It is important to\s+/i.test(sent)) variants.push(sent.replace(/^It is important to\s+/i, 'Make sure to '));

    const passMatch = sent.match(
      /^([A-Z][^,.;!?]{3,42}?)\s+(?:is|are)\s+(used|built|managed|handled|driven|powered|supported|created|caused|reduced)\s+by\s+([^,.;!?]{3,38})\.$/i
    );
    if (passMatch) {
      const subj = passMatch[1].trim();
      const part = passMatch[2].toLowerCase();
      const agent = passMatch[3].trim();
      const act = EN_PASSIVE_PART_TO_ACT[part];
      if (act) {
        const isPluralAgent = /^(?:teams|companies|firms|users|people|tools|systems|models|workers|leaders|managers|cities|governments|most|many|several|the\s+\w+s)\b/i.test(agent);
        const verb = isPluralAgent ? act.pl : act.sg;
        variants.push(`${capFirst(agent)} ${verb} ${lowFirst(subj)}.`);
      }
    }
  }

  return variants;
}

function applyTopicalizationPivot(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    // Unfront initial adjunct: "Durante la notte, il corpo riposa." -> "Il corpo riposa durante la notte."
    const unfront = sent.match(/^(Durante|Attraverso|Grazie\s+a(?:l|llo|lla|ll'|i|gli|le)?|Senza|Nel\s+corso\s+(?:di|del|dello|della|dell')|Sul\s+piano|Ogni\s+giorno|Di\s+recente|In\s+pratica)\s*([^,.;!?]{0,42}?),\s+([^.;!?]{14,})\.$/iu);
    if (unfront) {
      const adj = `${unfront[1]}${unfront[2] ? ' ' + unfront[2].trim() : ''}`.trim();
      const main = unfront[3].trim();
      const firstCommaChunk = main.includes(',') ? main.slice(0, main.indexOf(',')).trim() : '';
      const looksLikeList = Boolean(firstCommaChunk && firstCommaChunk.split(/\s+/).length <= 5);
      if (!looksLikeList && adj.split(/\s+/).length <= 7 && main.split(/\s+/).length >= 4) {
        variants.push(`${capFirst(main)} ${lowFirst(adj)}.`);
      }
    }

    // Front trailing adjunct: "Il corpo riposa durante la notte." -> "Durante la notte, il corpo riposa."
    const front = sent.match(/^([^,.;!?]{14,95}?)\s+(durante|attraverso|grazie\s+(?:al|allo|alla|all'|ai|agli|alle)|senza|nel\s+corso\s+(?:del|dello|della|dell')|nel\s+tempo|ogni\s+giorno|di\s+recente|in\s+pratica)(?=\s|,|\.)\s*([^,.;!?]{0,42})\.$/iu);
    if (front && !/^(?:Durante|Attraverso|Grazie|Senza|Nel|Sul|Ogni|Di|In)\b/i.test(front[1].trim())) {
      const main = front[1].trim();
      const adj = `${front[2]}${front[3] ? ' ' + front[3].trim() : ''}`.trim();
      if (adj.split(/\s+/).length <= 7 && main.split(/\s+/).length >= 4) {
        variants.push(`${capFirst(adj)}, ${lowFirst(main)}.`);
      }
    }
  } else {
    // Unfront initial adjunct: "Over time, teams improve." -> "Teams improve over time."
    const unfront = sent.match(/^(During|Through|Without|Across|In\s+practice|Over\s+time|Every\s+day|At\s+scale)\s*([^,.;!?]{0,42}?),\s+([^.;!?]{14,})\.$/i);
    if (unfront) {
      const adj = `${unfront[1]}${unfront[2] ? ' ' + unfront[2].trim() : ''}`.trim();
      const main = unfront[3].trim();
      const firstCommaChunk = main.includes(',') ? main.slice(0, main.indexOf(',')).trim() : '';
      const looksLikeList = Boolean(firstCommaChunk && firstCommaChunk.split(/\s+/).length <= 5);
      if (!looksLikeList && adj.split(/\s+/).length <= 7 && main.split(/\s+/).length >= 4) {
        variants.push(`${capFirst(main)} ${lowFirst(adj)}.`);
      }
    }

    // Front trailing adjunct: "Teams improve over time." -> "Over time, teams improve."
    const front = sent.match(/^([^,.;!?]{14,95}?)\s+(during|through|without|across|in\s+practice|over\s+time|every\s+day|at\s+scale)(?=\s|,|\.)\s*([^,.;!?]{0,42})\.$/i);
    if (front && !/^(?:During|Through|Without|Across|In\s+practice|Over\s+time|Every\s+day|At\s+scale)\b/i.test(front[1].trim())) {
      const main = front[1].trim();
      const adj = `${front[2]}${front[3] ? ' ' + front[3].trim() : ''}`.trim();
      if (adj.split(/\s+/).length <= 7 && main.split(/\s+/).length >= 4) {
        variants.push(`${capFirst(adj)}, ${lowFirst(main)}.`);
      }
    }
  }

  return variants;
}

function applyColonOrPeriodSplit(
  sent: string,
  lang: 'it' | 'en',
  helpers: V2Helpers
): string[] {
  const words = sent.split(/\s+/).filter(Boolean);
  if (words.length < 13) return [];
  const variants: string[] = [];

  // 1. Explanatory colon variant on causal/resultative connectors
  const badColonTail = /\b(?:is|are|was|were|be|been|should|must|can|could|will|would|may|might|has|have|had|do|does|did|not)$/i;
  if (lang === 'it') {
    const cm = sent.match(/^([^.;!?]{22,}?)(?:,\s*|\s+)(perché|poiché|dato che|visto che|quindi|perciò)\s+([^.;!?]{14,})\.$/iu);
    if (cm) {
      const p1 = cm[1].replace(/[.,;:]+$/, '').trim();
      const p2 = cm[3].trim();
      if (p1.split(/\s+/).length >= 5 && p2.split(/\s+/).length >= 5) {
        variants.push(`${p1}: ${lowFirst(p2)}.`);
      }
    }
  } else {
    const cmBecause = sent.match(/^([^.;!?]{22,}?)(?:,\s*|\s+)(because|since)\s+([^.;!?]{14,})\.$/i);
    const cmSo = sent.match(/^([^.;!?]{22,}?)[,;]\s*(so|therefore)\s+([^.;!?]{14,})\.$/i);
    const cm = cmBecause || cmSo;
    if (cm) {
      const p1 = cm[1].replace(/[.,;:]+$/, '').trim();
      const p2 = cm[3].trim();
      if (!badColonTail.test(p1) && p1.split(/\s+/).length >= 5 && p2.split(/\s+/).length >= 5) {
        variants.push(`${p1}: ${lowFirst(p2)}.`);
      }
    }
  }

  // 2. Crisp period split on safe coordinating clauses
  const splitRe = lang === 'it'
    ? /,\s+(e|ma|però|mentre|infatti)\s+|;\s+/giu
    : /,\s+(and|but|yet|while|because|since)\s+|;\s+/gi;
  const matches = Array.from(sent.matchAll(splitRe));
  for (const m of matches) {
    if (m.index === undefined) continue;
    const conj = (m[1] || '').toLowerCase();
    const p1 = sent.slice(0, m.index).trim();
    const p2 = sent.slice(m.index + m[0].length).trim();
    if (!helpers.canSafelySplitClause(p1, p2, conj, lang)) continue;

    let prefix = '';
    if (lang === 'it') {
      if (conj === 'ma' || conj === 'però') prefix = 'Però ';
      else if (conj === 'mentre') prefix = 'Intanto, ';
      else if (conj === 'infatti') prefix = 'Infatti, ';
    } else {
      if (conj === 'but' || conj === 'yet') prefix = 'Still, ';
      else if (conj === 'while') prefix = 'Meanwhile, ';
    }
    const cleanP2 = prefix ? lowFirst(p2) : capFirst(p2);
    variants.push(`${p1.replace(/[.,;:]+$/, '')}. ${prefix}${cleanP2}`);
    break;
  }

  return variants;
}

function applyRelativeUnwrap(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    const m = sent.match(
      /^([^.;!?]{28,}?),\s+che\s+(rende|permette|consente|causa|riduce|abbassa|aumenta|crea|porta|aiuta|garantisce|richiede)\s+([^.;!?]{8,})\.$/iu
    );
    if (m && m[1].trim().split(/\s+/).length >= 6) {
      const lead = m[1].trim();
      const v = m[2].toLowerCase();
      const rest = m[3].trim();
      variants.push(`${lead}: questo ${v} ${rest}.`);
      variants.push(`${lead}. Questo ${v} ${rest}.`);
    }
  } else {
    const m = sent.match(
      /^([^.;!?]{28,}?),\s+which\s+(makes|lets|allows|causes|reduces|cuts|increases|creates|helps|ensures|requires|drives|keeps)\s+([^.;!?]{8,})\.$/i
    );
    if (m && m[1].trim().split(/\s+/).length >= 6) {
      const lead = m[1].trim();
      const v = m[2].toLowerCase();
      const rest = m[3].trim();
      variants.push(`${lead}. This ${v} ${rest}.`);
      variants.push(`${lead}: it ${v} ${rest}.`);
    }
  }

  return variants;
}

// Op G: Eliminate initial & trailing participial clauses (2-5x LLM overuse, Reinhart et al. PNAS 2025)
const EN_PART_TO_FINITE: Record<string, string> = {
  highlighting: 'highlights',
  underscoring: 'shows',
  demonstrating: 'shows',
  showcasing: 'shows',
  ensuring: 'ensures',
  allowing: 'lets',
  enabling: 'lets',
  providing: 'gives',
  offering: 'offers',
  creating: 'creates',
  driving: 'drives',
  fostering: 'builds',
  leading: 'leads',
  resulting: 'results',
};

const IT_GER_TO_FINITE: Record<string, string> = {
  evidenziando: 'mostra',
  sottolineando: 'rimarca',
  dimostrando: 'dimostra',
  garantendo: 'garantisce',
  permettendo: 'permette',
  consentendo: 'consente',
  favorendo: 'favorisce',
  offrendo: 'offre',
  creando: 'crea',
  portando: 'porta',
};

function applyParticipialElimination(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'en') {
    const init = sent.match(
      /^(?:By\s+)?(?:Using|Leveraging|Building on|Combining|Focusing on|Relying on|Working with)\s+([^,.;!?]{2,55}?),\s+([^.;!?]{14,})\.$/i
    );
    if (init) {
      variants.push(`With ${init[1].trim()}, ${lowFirst(init[2].trim())}.`);
      variants.push(`Through ${init[1].trim()}, ${lowFirst(init[2].trim())}.`);
    }
    const trail = sent.match(
      /^([^.;!?]{24,}?),\s+(highlighting|underscoring|demonstrating|showcasing|ensuring|allowing|enabling|providing|offering|creating|driving|fostering|leading|resulting)\s+([^.;!?]{6,})\.$/i
    );
    if (trail) {
      const part = trail[2].toLowerCase();
      const v3 = EN_PART_TO_FINITE[part];
      if (v3 && part !== 'allowing' && part !== 'enabling') {
        variants.push(`${trail[1].trim()}. This ${v3} ${trail[3].trim()}.`);
        variants.push(`${trail[1].trim()}, which ${v3} ${trail[3].trim()}.`);
      }
    }
  } else {
    const init = sent.match(
      /^(?:Utilizzando|Usando|Sfruttando|Combinando|Lavorando con|Analizzando|Adottando|Implementando)\s+([^,.;!?]{2,55}?),\s+([^.;!?]{14,})\.$/iu
    );
    if (init) {
      variants.push(`Con ${init[1].trim()}, ${lowFirst(init[2].trim())}.`);
      variants.push(`Attraverso ${init[1].trim()}, ${lowFirst(init[2].trim())}.`);
    }
    const trail = sent.match(
      /^([^.;!?]{24,}?),\s+(evidenziando|sottolineando|dimostrando|garantendo|permettendo|consentendo|favorendo|offrendo|creando|portando)\s+([^.;!?]{6,})\.$/iu
    );
    if (trail) {
      const v3 = IT_GER_TO_FINITE[trail[2].toLowerCase()];
      if (v3) {
        variants.push(`${trail[1].trim()}. Questo ${v3} ${trail[3].trim()}.`);
        variants.push(`${trail[1].trim()}: ciò ${v3} ${trail[3].trim()}.`);
      }
    }
  }

  return variants;
}

// Op H: Mid-sentence de-nominalization (1.5-2x LLM overuse, Reinhart et al. PNAS 2025)
function applyMidNominalization(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    const rules: Array<[RegExp, string]> = [
      [/(?<!\p{L})per la riduzione (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'per ridurre '],
      [/(?<!\p{L})per il miglioramento (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'per migliorare '],
      [/(?<!\p{L})nella gestione (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'nel gestire '],
      [/(?<!\p{L})per l'ottimizzazione (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'per snellire '],
      [/(?<!\p{L})per l'adozione (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'per adottare '],
      [/(?<!\p{L})per la creazione (del|dello|della|dell'|dei|degli|delle|di)\s+/giu, 'per creare '],
    ];
    let cur = sent;
    let changed = false;
    for (const [re, verbPrep] of rules) {
      if (re.test(cur)) {
        re.lastIndex = 0;
        // Skip coordinated "X e del/della/delle Y" where replacing only the first prep would mismatch the second
        const m = cur.match(new RegExp(re.source + '[^,.;!?]{2,32}\\s+e\\s+(?:del|dello|della|dell\'|dei|degli|delle)\\b', 'iu'));
        if (m) continue;
        cur = cur.replace(re, (_, prep) => `${verbPrep}${IT_PREP_TO_ART[prep.toLowerCase()] ?? ''}`);
        changed = true;
      }
    }
    if (changed) variants.push(cur);
  } else {
    const rules: Array<[RegExp, string]> = [
      [/\bfor the reduction of\s+/gi, 'to cut '],
      [/\bfor the improvement of\s+/gi, 'to improve '],
      [/\bin the management of\s+/gi, 'to run '],
      [/\bfor the optimization of\s+/gi, 'to speed up '],
      [/\bfor the adoption of\s+/gi, 'to adopt '],
      [/\bfor the creation of\s+/gi, 'to build '],
      [/\bthe development of\s+/gi, 'building '],
      [/\bthe utilization of\s+/gi, 'using '],
    ];
    let cur = sent;
    let changed = false;
    for (const [re, rep] of rules) {
      if (re.test(cur)) {
        re.lastIndex = 0;
        cur = cur.replace(re, rep);
        changed = true;
      }
    }
    if (changed) variants.push(cur);
  }

  return variants;
}

// Op I: Human epistemic stance & informal-coordinator pivot
function applyStancePivot(sent: string, lang: 'it' | 'en', rhythm?: DocRhythmState): string[] {
  const variants: string[] = [];
  const pickPivot = (key: string, opts: string[]): string => {
    const fresh = opts.find(o => !rhythm?.usedStancePivots.has(`${key}:${o}`));
    const chosen = fresh || opts[0];
    if (rhythm) rhythm.usedStancePivots.add(`${key}:${chosen}`);
    return chosen;
  };

  if (lang === 'it') {
    if (/^Inoltre,\s+/i.test(sent)) {
      const p = pickPivot('it_add', ['In più, ', 'Di fatto, ', 'Poi, ']);
      variants.push(sent.replace(/^Inoltre,\s+/i, p));
    }
    if (/^Pertanto,\s+/i.test(sent)) {
      const p = pickPivot('it_res', ['Per questo, ', 'Quindi, ', 'A conti fatti, ']);
      variants.push(sent.replace(/^Pertanto,\s+/i, p));
    }
    if (/^Tuttavia,\s+/i.test(sent)) {
      const p = pickPivot('it_con', ['Però ', 'Eppure, ', 'Ma ']);
      variants.push(sent.replace(/^Tuttavia,\s+/i, p));
    }
    if (/\bpuò portare a\b/i.test(sent)) {
      variants.push(sent.replace(/\bpuò portare a\b/i, 'spesso porta a'));
    }
  } else {
    if (/^(?:Furthermore|Moreover),\s+/i.test(sent)) {
      const p = pickPivot('en_add', ['Also, ', 'In practice, ', 'On top of that, ']);
      variants.push(sent.replace(/^(?:Furthermore|Moreover),\s+/i, p));
    }
    if (/^Therefore,\s+/i.test(sent)) {
      const p = pickPivot('en_res', ['So ', 'Because of that, ', 'In short, ']);
      variants.push(sent.replace(/^Therefore,\s+/i, p));
    }
    if (/^However,\s+/i.test(sent)) {
      const p = pickPivot('en_con', ['Still, ', 'But ', 'Yet ']);
      variants.push(sent.replace(/^However,\s+/i, p));
    }
    if (/\bcan lead to\b/i.test(sent)) {
      variants.push(sent.replace(/\bcan lead to\b/i, 'often leads to'));
    }
  }

  return variants;
}

// Op J: Dense clause de-compression for long (>= 20w) sentences
function applyDenseClauseSplit(sent: string, lang: 'it' | 'en', helpers: V2Helpers): string[] {
  const words = sent.split(/\s+/).filter(Boolean);
  if (words.length < 20) return [];
  const splitRe = lang === 'it'
    ? /,\s+(e|ma|mentre|poiché|dato che)\s+|;\s+/giu
    : /,\s+(and|but|while|since|because)\s+|;\s+/gi;
  const matches = Array.from(sent.matchAll(splitRe));
  let best: { cand: string; score: number } | null = null;
  for (const m of matches) {
    if (m.index === undefined) continue;
    const conj = (m[1] || '').toLowerCase();
    const p1 = sent.slice(0, m.index).trim();
    const p2 = sent.slice(m.index + m[0].length).trim();
    if (!helpers.canSafelySplitClause(p1, p2, conj, lang)) continue;
    const w1 = p1.split(/\s+/).length;
    const w2 = p2.split(/\s+/).length;
    const asymScore = Math.abs(w1 - w2) + (Math.min(w1, w2) >= 6 ? 4 : -5);
    const prefix = conj === 'ma' ? 'Però ' : conj === 'but' ? 'But ' : '';
    const cand = `${p1.replace(/[.,;:]+$/, '')}. ${prefix}${prefix ? lowFirst(p2) : capFirst(p2)}`;
    if (!best || asymScore > best.score) best = { cand, score: asymScore };
  }
  return best ? [best.cand] : [];
}

// Op K: Invert ChatGPT negative-parallelism & antithesis templates into direct prose
function applyAntithesisFlip(sent: string, lang: 'it' | 'en', mode: V2Mode): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    const prob = sent.match(/^Il problema non è (?:tanto |necessariamente |sempre )?([^,.;!?]{5,65}?),\s+(?:ma|bensì) ([^.;!?]{6,})\.$/iu);
    if (prob) variants.push(`Il vero nodo è ${prob[2].trim()}, non ${prob[1].trim()}.`);
    const obj = sent.match(/^L'obiettivo non (?:è|dovrebbe essere) ([^,.;!?]{5,65}?),\s+(?:ma|bensì) ([^.;!?]{6,})\.$/iu);
    if (obj) variants.push(`Lo scopo concreto è ${obj[2].trim()}, non ${obj[1].trim()}.`);
    // IT "X non è né A né B."
    const itNor = sent.match(/^([^.;!?]{3,65}?)\s+non\s+è\s+(?:né\s+)?([^,.;!?]{3,50}?),?\s+né\s+([^.;!?]{3,65}?)\.$/iu);
    if (itNor) {
      variants.push(`Evita di confondere ${lowFirst(itNor[1].trim())} con ${itNor[2].trim()} o ${itNor[3].trim()}.`);
      variants.push(`${itNor[1].trim()} non coincide con ${itNor[2].trim()} o ${itNor[3].trim()}.`);
    }
    const itVerbNor = sent.match(/^([^.;!?]{3,45}?)\s+non\s+deve\s+né\s+([a-zàèéìòù]{3,})\s+né\s+([a-zàèéìòù]{3,})\.$/iu);
    if (itVerbNor) {
      variants.push(`${itVerbNor[1].trim()} non dovrebbe ${itVerbNor[2]}, ma neanche ${itVerbNor[3]}.`);
    }
    return variants;
  }

  // EN 1: "<X> should not be understood merely as <A>, nor should <Y> be regarded as <B>."
  const m1 = sent.match(/^([^,.;!?]{2,50}?)\s+should (?:not|n't) be (?:understood|seen|viewed|treated|regarded) (?:merely|simply|only|just) as ([^,.;!?]{6,65}?),\s+nor should ([^,.;!?]{2,50}?) be (?:regarded|treated|seen|viewed) as ([^.;!?]{6,})\.$/i);
  if (m1) {
    const s1 = m1[1].trim();
    const a = m1[2].trim();
    const s2 = m1[3].trim();
    const b = m1[4].trim();
    if (mode === 'academic') {
      variants.push(`${s1} goes beyond ${a}, and ${s2} is more than ${b}.`);
    } else {
      variants.push(`${s1} goes beyond ${a}. ${capFirst(s2)} isn't just ${b} either.`);
    }
  }

  // EN 2: "The objective/goal/purpose should not be <A>, but <B>."
  const m2 = sent.match(/^The (?:objective|goal|purpose|aim|point) (?:should not be|shouldn't be|is not|isn't) ([^,.;!?]{5,65}?),\s+but ((?:a|an|the|to|building|creating|expanding|ensuring|keeping)\b[^.;!?]{5,})\.$/i);
  if (m2) {
    variants.push(`The real goal is ${m2[2].trim()}, not ${m2[1].trim()}.`);
    variants.push(`What matters is ${m2[2].trim()} rather than ${m2[1].trim()}.`);
  }

  // EN 3: "The problem is not necessarily/always <A>, but <B>."
  const m3 = sent.match(/^The problem (?:is not|isn't) (?:necessarily |always |automatically )?([^,.;!?]{5,65}?),\s+but ([^.;!?]{6,})\.$/i);
  if (m3) {
    variants.push(`The real issue is ${m3[2].trim()}, rather than ${m3[1].trim()}.`);
  }

  // EN 4: "Neither <A> nor <B> should be treated/regarded as <C>."
  const m4 = sent.match(/^Neither ([^,.;!?]{3,35}?) nor ([^,.;!?]{3,35}?) should be (?:treated|regarded|seen|viewed) as ([^.;!?]{3,40}?)\.$/i);
  if (m4) {
    if (mode === 'academic') {
      variants.push(`Avoid treating ${m4[1].trim()} or ${m4[2].trim()} as ${m4[3].trim()}.`);
    } else {
      variants.push(`Don't treat ${m4[1].trim()} or ${m4[2].trim()} as ${m4[3].trim()}.`);
    }
  }

  // EN 5: "<Subj> should protect/defend/preserve/support <A>, not become <B>."
  const m5 = sent.match(/^([A-Z§][^,.;!?]{4,45}?)\s+should (?:protect|defend|preserve|support) ([^,.;!?]{6,55}?),\s+not become ([^.;!?]{6,})\.$/i);
  if (m5) {
    variants.push(`Instead of becoming ${m5[3].trim()}, ${lowFirst(m5[1].trim())} needs to protect ${m5[2].trim()}.`);
  }

  // EN 6: "<Subj> requires/demands/needs <A>, not <B>."
  const m6 = sent.match(/^([A-Z§][^,.;!?]{4,45}?)\s+(?:requires|demands|needs) ([a-z][^,.;!?]{3,35}?),\s+not ([a-z][^,.;!?]{3,35}?)\.$/i);
  if (m6) {
    variants.push(`${m6[1].trim()} calls for ${m6[2].trim()} rather than ${m6[3].trim()}.`);
  }

  // EN 7: ": not the <A>, but the <B>." (exact NP swap, no duplicated verb)
  const m7 = sent.match(/^([^:.;!?]{8,}?):\s+not the ([^,.;!?]{5,45}?),\s+but the ([^.;!?]{6,})\.$/i);
  if (m7) {
    variants.push(`${m7[1].trim()}: the ${m7[3].trim()} rather than the ${m7[2].trim()}.`);
  }

  // EN 8: "<Subj> should/must (therefore) be more than a/an <N> in which/where <X>."
  const m8 = sent.match(/^([A-Z§][^.;!?]{4,50}?)\s+(?:should|must)\s+(?:therefore\s+)?be more than (?:a|an) [^.;!?]{3,35}? (?:in which|where) ([^.;!?]{8,})\.$/i);
  if (m8) {
    variants.push(`${m8[1].trim()} has to go past a setup where ${m8[2].trim()}.`);
  }

  // EN 9: "It should be one in which/where <X>."
  const m9 = sent.match(/^It should be one (?:in which|where) ([^.;!?]{10,})\.$/i);
  if (m9) {
    variants.push(`Instead, it needs to be a place where ${m9[1].trim()}.`);
  }

  // EN 10: "... is (therefore) not <A>, nor <B>." -> never emit "neither ... nor ..."
  const m10 = sent.match(/^([^.;!?]{5,65}?)\s+is\s+(?:therefore\s+)?not\s+([^,.;!?]{5,50}?),\s+nor\s+([^.;!?]{5,65}?)\.$/i);
  if (m10) {
    if (mode === 'academic') {
      variants.push(`${m10[1].trim()} should not be confused with ${m10[2].trim()} or ${m10[3].trim()}.`);
    } else {
      variants.push(`Don't mistake ${lowFirst(m10[1].trim())} for ${m10[2].trim()} or ${m10[3].trim()}.`);
      variants.push(`${m10[1].trim()} isn't about ${m10[2].trim()}, and it doesn't mean ${m10[3].trim()}.`);
    }
  }

  // EN 10b: General "X is/are neither A nor B."
  const m10b = sent.match(/^([^.;!?]{3,65}?)\s+(?:is|are)\s+neither\s+([^,.;!?]{3,50}?)\s+nor\s+([^.;!?]{3,65}?)\.$/i);
  if (m10b) {
    if (mode === 'academic') {
      variants.push(`${m10b[1].trim()} should not be confused with ${m10b[2].trim()} or ${m10b[3].trim()}.`);
    } else {
      variants.push(`Don't mistake ${lowFirst(m10b[1].trim())} for ${m10b[2].trim()} or ${m10b[3].trim()}.`);
      variants.push(`${m10b[1].trim()} doesn't fit ${m10b[2].trim()} or ${m10b[3].trim()}.`);
    }
  }

  // EN 10c: General "X should/needs to/must neither <v1> nor <v2>."
  const m10c = sent.match(/^([A-Z§][^.;!?]{3,45}?)\s+(?:should|needs to|must)\s+neither\s+([a-z]{3,})\s+nor\s+([a-z]{3,})\.$/i);
  if (m10c) {
    if (mode === 'academic') {
      variants.push(`${m10c[1].trim()} should avoid both extremes: it must not ${m10c[2]} and it must not ${m10c[3]}.`);
    } else {
      variants.push(`${m10c[1].trim()} shouldn't ${m10c[2]}, and it shouldn't ${m10c[3]} either.`);
    }
  }

  // EN 11: "Ultimately, the measure of <X> should not be <A>, nor <B>, but <C>."
  const m11 = sent.match(/^(?:Ultimately,\s+|In the end,\s+|Taken together,\s+|At its core,\s+|At the end of the day,\s+|In truth,\s+|When all is said and done,\s+|Plain and simple,\s+)?the measure of ([^,.;!?]{3,35}?) (?:should not|shouldn't) be ([^,.;!?]{5,55}?),\s+nor ([^,.;!?]{5,55}?),\s+but ([^.;!?]{6,})\.$/i);
  if (m11) {
    variants.push(`In the end, judge ${m11[1].trim()} by ${m11[4].trim()}, not by ${m11[2].trim()} or ${m11[3].trim()}.`);
  }

  // EN 12: "... <X> should not become <A>, nor should <Y> ..." -> soften "and nor should" / "Nor should"
  if (/^Nor should\s+/i.test(sent)) {
    const body = sent.replace(/^Nor should\s+/i, '');
    const bm = body.match(/^([^.;!?]{3,40}?)\s+(require|demand|mean|suppress|eliminate|replace|exclude|force|restrict)\s+([^.;!?]{4,})\.$/i);
    if (bm) {
      const aux = mode === 'academic' ? 'should not' : "shouldn't";
      variants.push(`${capFirst(bm[1].trim())} ${aux} ${bm[2]} ${bm[3].trim()} either.`);
    }
  }

  return variants;
}

// Op L: Simplify "in/under which", passive modals, Copyleaks-biased LLM phrases, and vary repeated "should"
function applyModalAndRelativeSimplify(
  sent: string,
  lang: 'it' | 'en',
  mode: V2Mode,
  frozenTokens: string[],
  rhythm?: DocRhythmState
): string[] {
  const variants: string[] = [];
  let cur = sent;
  let changed = false;

  const replaceAll = (re: RegExp, rep: string) => {
    if (re.test(cur)) {
      re.lastIndex = 0;
      cur = cur.replace(re, rep);
      changed = true;
    }
  };

  if (lang === 'it') {
    replaceAll(/\bpuò permettere di\b/gi, 'permette di');
    replaceAll(/\bpuò consentire di\b/gi, 'consente di');
    replaceAll(/\bpuò favorire\b/gi, 'favorisce');
    replaceAll(/\bpuò creare\b/gi, 'crea');
    replaceAll(/\bbenessere collettivo\b/gi, 'bene comune');
    replaceAll(/\bnelle mani di pochi\b/gi, 'in mano a pochi');
    replaceAll(/\bgli individui\b/gi, 'le persone');
    if (changed) variants.push(cur);
    return variants;
  }

  replaceAll(
    /\b(economy|system|society|market|world|environment|framework|setup|order|arrangement|conditions|relationships|institutions|cases|ways|situations|one)\s+(?:in|under)\s+which\b/gi,
    '$1 where'
  );
  replaceAll(/,\s+and\s+in\s+which\b/gi, ', and where');
  replaceAll(/\bwhose success can be measured (?:exclusively|strictly|solely|only) through\b/gi, 'whose value rests only on');
  replaceAll(/\bmust ultimately be considered in relation to\b/gi, mode === 'academic' ? 'has to be judged by' : 'comes down to');
  replaceAll(/\bare permitted to (operate|work|function|exist|act)\b/gi, 'can $1');
  replaceAll(/\bare (?:often|frequently) presented as\b/gi, mode === 'academic' ? 'are often treated as' : 'often look like');
  replaceAll(/\b(?:often|frequently)\s+get\s+framed\s+as\b/gi, mode === 'academic' ? 'are often treated as' : 'often look like');
  replaceAll(/\bget\s+framed\s+as\b/gi, mode === 'academic' ? 'are treated as' : 'look like');
  replaceAll(/\bneed not ([a-z]+)\b/gi, mode === 'academic' ? 'do not have to $1' : "don't have to $1");
  replaceAll(/\bsimply because\b/gi, 'just because');

  // Remove mid-verb "therefore" safely ("should therefore be" -> "should be")
  if (/\b(should|must|can|will|is|are)\s+therefore\s+([a-z]+)\b/i.test(cur)) {
    cur = cur.replace(/\b(should|must|can|will|is|are)\s+therefore\s+([a-z]+)\b/i, '$1 $2');
    changed = true;
  }

  // De-hedging & universal 10x-35x Copyleaks-biased LLM phrases
  replaceAll(/\b(They|These)\s+allow\s+(?:individuals|people)\s+to\b/gi, '$1 help people');
  if (/\bcan allow (?:individuals|people)\b/i.test(cur)) {
    const isPluralCanAllow = /^(?:markets|countries|cooperatives|associations|unions|institutions|governments|tools|policies|firms|companies|they|these|both|many)\b/i.test(cur.trim());
    cur = cur.replace(/\bcan allow (?:individuals|people)\b/gi, isPluralCanAllow ? 'help people' : 'helps people');
    changed = true;
  }
  replaceAll(/\ballow\s+(?:individuals|people)\s+to\b/gi, 'help people');
  if (/\bcan encourage innovation,\s+improve quality and make goods more accessible\b/i.test(cur)) {
    cur = cur.replace(
      /\bcan encourage innovation,\s+improve quality and make goods more accessible\b/gi,
      'spurs fresh ideas, raises quality and keeps goods within reach'
    );
    changed = true;
  } else if (/\bcan encourage innovation\b/i.test(cur)) {
    cur = cur.replace(/\bcan encourage innovation\b/gi, 'tends to spur fresh ideas');
    changed = true;
  }
  replaceAll(/\b(activities|policies|changes|decisions|efforts|measures|shifts|delays|gaps|practices)\s+can\s+create\b/gi, '$1 trigger');
  replaceAll(/\bcan contribute to this process\b/gi, 'feed into that shift');
  replaceAll(/\bMarkets can fail,\s+just as governments can fail\b/gi, 'Both markets and governments break down');
  replaceAll(/\bcollective well-being\b/gi, 'the common good');
  replaceAll(/\bresilient and open\b/gi, 'open, adaptable');
  replaceAll(
    /\b(should not|shouldn't) be confined by\b/gi,
    mode === 'academic' ? 'should not be boxed in by' : "shouldn't get boxed in by"
  );
  replaceAll(/\bIts legitimacy depends on\b/gi, 'Its standing rests on');
  replaceAll(/\bconcentrated in the hands of a few\b/gi, 'held by a handful of actors');
  replaceAll(/\bthat would be difficult to achieve\b/gi, 'hard to pull off');
  replaceAll(/\bmake goods more accessible\b/gi, 'keep goods within reach');
  replaceAll(/\bexclude one another\b/gi, 'cancel each other out');
  replaceAll(/\bExcessive dependence on a single supplier\b/gi, 'Relying too much on one supplier');
  replaceAll(/\bdependence on a single supplier\b/gi, 'relying on one supplier');
  replaceAll(/\bavailable to everyone else\b/gi, 'within reach for everyone else');
  replaceAll(
    /\b(should not|shouldn't) become an excuse for\b/gi,
    mode === 'academic' ? 'should not be used to justify' : "shouldn't be used to justify"
  );
  replaceAll(
    /\balone (?:does not|doesn't) guarantee that\b/gi,
    mode === 'academic' ? 'by itself does not mean' : "by itself won't mean"
  );
  replaceAll(/\bthe exploitation of workers\b/gi, 'abusing workers');
  replaceAll(/\bprotection against exploitation\b/gi, 'guards against abuse');
  replaceAll(/\bserve (the §\d+§) while\b/gi, 'back $1 while');
  replaceAll(/\bserve the public interest while\b/gi, 'back the public interest while');
  replaceAll(/\bbeyond local communities\b/gi, 'outside any single community');
  replaceAll(/\bYet this ([a-z]+)\b/g, 'Still, that $1');
  replaceAll(/\b(?:genuine\s+)?ability to pursue their\b/gi, 'real room to chase their');
  replaceAll(/\bshould be justified by\b/gi, 'has to rest on');
  replaceAll(/\bestablish and preserve the conditions\b/gi, 'lay down and protect the ground rules');
  replaceAll(/\bpreserve the conditions\b/gi, 'guard the basic terms');
  replaceAll(/\band open to correction\b/gi, 'and willing to fix mistakes');
  replaceAll(/\bresources according to their\b/gi, 'resources based on their');
  replaceAll(/\bwithin society,\s+and its\b/gi, 'inside society; its');
  replaceAll(/\blimiting the practical\b/gi, 'curbing the real-world');
  replaceAll(/\bremains possible and\b/gi, 'stays alive and');

  // Middle-block de-hedging, de-nominalization & legalese breakers (v3.3)
  replaceAll(/\bcan produce monopolies\b/gi, 'breeds monopolies');
  replaceAll(/\bcan suppress (individual initiative|§\d+§)(?!\w) and replace\b/gi, 'chokes off $1 and replaces');
  replaceAll(/\bcan suppress (individual initiative|§\d+§)(?!\w)/gi, 'chokes off $1');
  replaceAll(/\bcan concentrate authority and eliminate alternatives\b/gi, 'lock up power and crowd out alternatives');
  replaceAll(/\bcan restrict freedom\b/gi, 'squeeze freedom');
  replaceAll(/\b(?:can create|trigger) serious vulnerabilities\b/gi, 'leaves real weak spots');
  replaceAll(/\bthe destruction of viable economic activities\b/gi, 'wiping out viable industries');
  replaceAll(/\bthe destruction of\s+([a-z]+\s+[a-z]+)\b/gi, 'wiping out $1');
  replaceAll(/\bthe abolition of (private initiative|§\d+§)(?!\w)/gi, 'scrapping $1');
  replaceAll(/\bthe expansion of (opportunities|chances|openings) for\b/gi, 'widening $1 for');
  replaceAll(/\b(?:require|demand) the elimination of\b/gi, 'mean wiping out');
  replaceAll(/\bwithout requiring the complete subordination of\b/gi, 'without forcing them to give up');
  replaceAll(/\bprovided that neither becomes a means of depriving others of their autonomy\b/gi, 'as long as neither turns into a way to strip others of their independence');
  replaceAll(/\bprovided that\b/gi, 'as long as');
  replaceAll(/\ba means of (depriving|limiting|restricting|controlling|reducing|creating|building)\b/gi, 'a way of $1');
  replaceAll(/\bremain subject to scrutiny,\s+proportionality and revision\b/gi, 'stay open to review, proportionate and easy to revise');
  replaceAll(/\bremain subject to\b/gi, 'stay open to');
  replaceAll(/\bevery aspect of\b/gi, 'every part of');
  replaceAll(/\bretain the capacity to adapt\b/gi, 'keep room to adjust');
  if (/^This (?:does not|doesn't) mean that every form of ([^.;!?]{4,65}?) is desirable\.$/i.test(cur)) {
    cur = cur.replace(
      /^This (?:does not|doesn't) mean that every form of ([^.;!?]{4,65}?) is desirable\.$/i,
      'Not every kind of $1 makes sense, though.'
    );
    changed = true;
  }
  replaceAll(/\bNeither principle should become an absolute\b/gi, 'Neither side works as a rigid rule');
  replaceAll(/\bimposed from above\b/gi, 'forced from the top down');
  replaceAll(/\bbureaucratic control\b/gi, 'rigid bureaucracy');
  replaceAll(/\bcultivate their strengths\b/gi, 'build on what they do well');
  replaceAll(/\bwith the rest of the world\b/gi, 'across borders');
  replaceAll(/\bopposing principles\b/gi, 'rival ideas');
  replaceAll(/\b(?:key|important) foundations of\b/gi, 'core building blocks of');
  replaceAll(/\bthe existence of private ownership\b/gi, 'private ownership');
  replaceAll(/\brather than the existence of (economic power|§\d+§)(?!\w)/gi, 'not simply having $1');
  replaceAll(/\bis widely distributed\b/gi, 'gets spread around');
  replaceAll(/\bconcentrated among a narrow group\b/gi, 'locked in a few hands');
  replaceAll(/\bmay preserve formal freedom while (?:limiting|curbing)\b/gi, 'can keep freedom on paper while curbing');
  replaceAll(/\boffers a different direction:/gi, 'points another way:');
  if (/^The answer (?:cannot|can't) simply be to replace ([^.;!?]{4,45}?) with ([^.;!?]{4,45}?)\.$/i.test(cur)) {
    cur = cur.replace(
      /^The answer (?:cannot|can't) simply be to replace ([^.;!?]{4,45}?) with ([^.;!?]{4,45}?)\.$/i,
      mode === 'academic'
        ? 'Merely replacing $1 with $2 does not fix the underlying problem.'
        : "Simply swapping $1 for $2 doesn't fix the underlying problem."
    );
    changed = true;
  }
  replaceAll(
    /\b(?:are not|aren't) (?:necessarily|always|automatically) contradictory\b/gi,
    mode === 'academic' ? 'do not have to clash' : "don't have to clash"
  );
  replaceAll(
    /\bwhile remaining limited,\s+accountable and (?:open to correction|willing to fix mistakes)\b/gi,
    ', staying limited, accountable and willing to fix mistakes'
  );
  replaceAll(/\bCooperation helps (?:people|individuals) and (?:enterprises|firms|businesses|companies) to share\b/gi, 'Working together, people and firms share');
  replaceAll(/\bprevent economic relationships from becoming relationships of permanent dependence\b/gi, 'keep economic relationships from turning into permanent dependence');

  replaceAll(/\bA healthy economy should allow both to develop freely\b/gi, 'A healthy economy lets both grow freely');
  if (/\bNor should ([A-Za-z]+) mean wiping out\b/.test(cur)) {
    cur = cur.replace(/\bNor should ([A-Za-z]+) mean wiping out\b/g, (_m, subj: string) => {
      const sCap = subj.charAt(0).toUpperCase() + subj.slice(1);
      return mode === 'academic' ? `${sCap} should not mean wiping out` : `${sCap} shouldn't mean wiping out`;
    });
    changed = true;
  }
  replaceAll(/\bindividuals\b/gi, 'people');
  replaceAll(/\bIndividuals\b/g, 'People');

  if (changed) variants.push(cur);

  // Vary repeated positive "should" across the document (subject-number-verified)
  const shouldPool = changed ? [cur, sent] : [sent];
  if (rhythm && rhythm.shouldCount >= 2) {
    for (const s0 of shouldPool) {
      if (/\bshould\s+(?:not|n't)\b/i.test(s0) || /\bnor\s+should\b/i.test(s0)) continue;
      const sm = s0.match(/^([^,.;!?]{3,55}?)\s+should\s+([a-z]{3,}\b.*)$/i);
      if (!sm) continue;
      const subjMasked = sm[1].trim();
      const subjRestored = restoreFrozenCollocations(subjMasked, frozenTokens).toLowerCase();
      const isPluralSubj = /^(?:markets|countries|public institutions|institutions|governments|societies|people|firms|companies|businesses|individuals|consumers|producers|workers|teams|leaders|cooperatives|associations|unions|these|those|they|we|both|many|most)\b/i.test(subjRestored)
        || /\band\b/.test(subjRestored);
      const isSingSubj = /^(?:a |an |the |this |that |its |their |our |economic |individual |private |public |local |every |each )/i.test(subjRestored) && !isPluralSubj;
      if (isPluralSubj) {
        variants.push(`${subjMasked} need to ${sm[2]}`);
        break;
      } else if (isSingSubj) {
        variants.push(`${subjMasked} needs to ${sm[2]}`);
        break;
      }
    }
  }

  return variants;
}

// Op M: Break anaphoric "when A, when B, or when C" tricolons + natural EN contractions (non-academic)
function applyTricolonAndContractions(sent: string, lang: 'it' | 'en', mode: V2Mode): string[] {
  if (lang !== 'en') return [];
  const variants: string[] = [];

  const tm = sent.match(/^(.*?\b)when ([^,.;!?]{8,65}?),\s+when ([^,.;!?]{8,65}?),\s+or when ([^,.;!?]{8,80}?)\.$/i);
  if (tm) {
    variants.push(`${tm[1]}when ${tm[2].trim()} or ${tm[3].trim()}, or if ${tm[4].trim()}.`);
    variants.push(`${tm[1]}when ${tm[2].trim()} or ${tm[3].trim()}. It also breaks down if ${tm[4].trim()}.`);
  }

  if (mode !== 'academic') {
    const contract = (s: string) =>
      s
        .replace(/\b([Ss])hould not\b/g, '$1houldn\'t')
        .replace(/\b([Dd])oes not\b/g, '$1oesn\'t')
        .replace(/\b([Dd])o not\b/g, '$1on\'t')
        .replace(/\b([Cc])annot\b/g, '$1an\'t')
        .replace(/\b([Ii])s not\b/g, '$1sn\'t')
        .replace(/\b([Aa])re not\b/g, '$1ren\'t')
        .replace(/\b([Ww])ill not\b/g, '$1on\'t');
    const c = contract(sent);
    if (c !== sent) variants.push(c);
    // Also contract any tricolon variants just created
    for (const v of [...variants]) {
      const cv = contract(v);
      if (cv !== v) variants.push(cv);
    }
  }

  return variants;
}

// Op N: Zero-transition drop & redundant AI closing-tail trimmer
function applyClosureAndMetronomeBreaker(sent: string, lang: 'it' | 'en'): string[] {
  const variants: string[] = [];

  if (lang === 'it') {
    const trDrop = sent.replace(
      /^(?:Inoltre|In conclusione|In sintesi|Pertanto|Complessivamente|Alla fine dei conti|Tirando le somme|Arrivando al sodo|In parallelo|Allo stesso tempo),\s+/iu,
      ''
    );
    if (trDrop !== sent && trDrop.split(/\s+/).length >= 5) {
      variants.push(capFirst(trDrop));
    }
    const tailTrim = sent.replace(
      /,?\s*(?:nel lungo periodo|nel mondo moderno|nel mondo di oggi|in modo efficace|in maniera significativa|nel contesto attuale)\.$/iu,
      '.'
    );
    if (tailTrim !== sent && tailTrim.split(/\s+/).length >= 8) {
      variants.push(tailTrim);
    }
    return variants;
  }

  const trDrop = sent.replace(
    /^(?:Furthermore|Moreover|In conclusion|Ultimately|Overall|To summarize|Additionally|At the same time|Alongside this|Beyond that|To wrap up|All told|All in all),\s+/i,
    ''
  );
  if (trDrop !== sent && trDrop.split(/\s+/).length >= 5) {
    variants.push(capFirst(trDrop));
  }

  const tailTrim = sent.replace(
    /,\s*(?:over the long term|in the long run|in the modern world|in today's world|in the digital age|in a meaningful way|in an effective manner|across the board)\.$/i,
    '.'
  );
  if (tailTrim !== sent && tailTrim.split(/\s+/).length >= 8) {
    variants.push(tailTrim);
  }
  const tailTrimBare = sent.replace(
    /\s+(?:over the long term|in the long run|in the modern world|in today's world|in the digital age|in a meaningful way|in an effective manner|across the board)\.$/i,
    '.'
  );
  if (tailTrimBare !== sent && tailTrimBare !== tailTrim && tailTrimBare.split(/\s+/).length >= 8) {
    variants.push(tailTrimBare);
  }

  return variants;
}

export function generateStructuralVariants(
  sent: string,
  lang: 'it' | 'en',
  aggression: V2Aggression,
  seed: number,
  helpers: V2Helpers,
  rhythm?: DocRhythmState,
  mode: V2Mode = 'natural',
  frozenTokens: string[] = []
): string[] {
  const seen = new Set<string>([sent]);
  const pool: string[] = [];
  const push = (v: string) => {
    const cleaned = helpers.fixGrammarAndArticles(
      v.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim(),
      lang
    );
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      pool.push(cleaned);
    }
  };

  // Op K–N: De-GPT antithesis, modal/relative ("in which"), tricolon, contractions, transition drop & closing tails
  for (const v of applyAntithesisFlip(sent, lang, mode)) push(v);
  for (const v of applyModalAndRelativeSimplify(sent, lang, mode, frozenTokens, rhythm)) push(v);
  for (const v of applyTricolonAndContractions(sent, lang, mode)) push(v);
  for (const v of applyClosureAndMetronomeBreaker(sent, lang)) push(v);

  // Compose K + L + M together so multi-pattern GPT sentences get cleaned cleanly in one pass
  const deGptSeeds = [...pool.slice(0, 12)];
  for (const s0 of deGptSeeds) {
    for (const s1 of applyModalAndRelativeSimplify(s0, lang, mode, frozenTokens, rhythm)) {
      push(s1);
      for (const s2 of applyTricolonAndContractions(s1, lang, mode)) push(s2);
    }
    for (const s2 of applyTricolonAndContractions(s0, lang, mode)) push(s2);
    for (const s3 of applyClosureAndMetronomeBreaker(s0, lang)) push(s3);
  }
  // Ensure every K+L result also gets a contracted sibling outside academic mode
  if (mode !== 'academic') {
    for (const s0 of [...pool]) {
      for (const s2 of applyTricolonAndContractions(s0, lang, mode)) push(s2);
    }
  }

  // Op A–E + G–J structural operators (PNAS 2025 + Kobak et al. 2025 + Biber)
  for (const v of applyParticipialElimination(sent, lang)) push(v);
  for (const v of applyMidNominalization(sent, lang)) push(v);

  // Compose multi-marker PNAS 2025 cleanups so sentences with 2+ markers (initial + mid-nom + trailing) get cleaned together
  const baseStructSeeds = [sent, ...pool.slice(0, 3)];
  for (const s0 of baseStructSeeds) {
    const midVars = applyMidNominalization(s0, lang);
    const nextSeeds = [s0, ...midVars];
    for (const s1 of nextSeeds) {
      for (const s2 of applyParticipialElimination(s1, lang)) push(s2);
    }
  }

  for (const v of applyDenominalization(sent, lang)) push(v);
  for (const v of applyVoicePivot(sent, lang)) push(v);
  for (const v of applyStancePivot(sent, lang, rhythm)) push(v);
  for (const v of applyTopicalizationPivot(sent, lang)) push(v);
  for (const v of applyRelativeUnwrap(sent, lang)) push(v);
  for (const v of applyColonOrPeriodSplit(sent, lang, helpers)) push(v);
  for (const v of applyDenseClauseSplit(sent, lang, helpers)) push(v);

  // Op F: Kobak purge + contextual + full-dictionary POS-verified lexical polish
  const lexBase = applyContextualSynonyms(sent, lang, aggression, seed + 17, helpers, rhythm);
  push(lexBase);
  const topStruct = pool.slice(0, 5);
  for (let i = 0; i < topStruct.length; i++) {
    const combined = applyContextualSynonyms(topStruct[i], lang, aggression, seed + 53 + i * 31, helpers, rhythm);
    push(combined);
  }

  return pool.slice(0, 28);
}

// ---------------------------------------------------------------------------
// 4. SENTENCE-LEVEL BEAM-SEARCH OPTIMIZER & PARAGRAPH RHYTHM SCULPTOR
// ---------------------------------------------------------------------------

const IT_AI_NGRAMS = [
  'è fondamentale', 'è importante', 'svolge un ruolo', 'gioca un ruolo',
  'nel panorama', 'in continua evoluzione', 'in conclusione', 'vale la pena',
  'da un lato', "dall'altro lato", 'non solo', 'permettendo di', 'consentendo di',
  'al fine di', 'è necessario'
];

const EN_AI_NGRAMS = [
  'it is important', 'it is worth noting', 'plays a pivotal', 'plays a crucial',
  'ever-evolving', 'digital landscape', 'in conclusion', 'furthermore', 'moreover',
  'on one hand', 'on the other hand', 'not only', 'in order to', 'it is necessary',
  'allowing teams to', 'enabling teams to'
];

function getStarterKey(sent: string): string {
  const words = sent.replace(/^[^\p{L}§]+/u, '').split(/\s+/).filter(Boolean);
  return (words[0] || '').toLowerCase();
}

function getEffectiveWordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function passesGrammarAndFidelity(
  origMasked: string,
  candMasked: string,
  origRestored: string,
  candRestored: string,
  lang: 'it' | 'en'
): boolean {
  // 1. Placeholder integrity: exact multiset preserved
  const origPH = getPlaceholders(origMasked);
  const candPH = getPlaceholders(candMasked);
  if (origPH.length !== candPH.length) return false;
  for (let i = 0; i < origPH.length; i++) {
    if (origPH[i] !== candPH[i]) return false;
  }

  // 2. Digit integrity
  const origNums = (origRestored.match(/\b\d+(?:[.,]\d+)?%?\b/g) || []).sort();
  const candNums = (candRestored.match(/\b\d+(?:[.,]\d+)?%?\b/g) || []).sort();
  if (origNums.length !== candNums.length) return false;
  for (let i = 0; i < origNums.length; i++) {
    if (origNums[i] !== candNums[i]) return false;
  }

  // 3. Punctuation & elision sanity
  if (/[:,.;]\s*,/.test(candRestored)) return false;
  if (/\s['’]\p{L}/u.test(candRestored)) return false;
  if (lang === 'it') {
    if (/\b(?:di|a|in|su)\s+(?:il|lo|la|i|gli|le)\b/i.test(candRestored)) return false;
    if (/\bi\s+[aeiouàèéìòù]\p{L}+/iu.test(candRestored)) return false;
    if (/\bla\s+(?:azienda|impresa|industria|organizzazione|economia|esperienza|evoluzione|innovazione|attività|opportunità)\b/iu.test(candRestored)) return false;
  }

  // 4. Length-drift guard (allow slight extra shrink when schematic transitions or closing tails were dropped)
  const ow = getEffectiveWordCount(origRestored);
  const cw = getEffectiveWordCount(candRestored);
  if (ow >= 8) {
    const ratio = cw / ow;
    const droppedFiller = /^(?:Furthermore|Moreover|In conclusion|Ultimately|Overall|To summarize|Additionally|Inoltre|In conclusione|In sintesi|Pertanto|Complessivamente),/i.test(origRestored)
      || /(?:over the long term|in the long run|in the modern world|in today's world|in the digital age|nel lungo periodo|nel mondo moderno|nel mondo di oggi)\.$/i.test(origRestored);
    const minRatio = droppedFiller ? 0.64 : 0.72;
    if (ratio < minRatio || ratio > 1.32) return false;
  }

  return true;
}

function scoreSentenceCandidate(
  origRestored: string,
  candRestored: string,
  prevRestored: string,
  lang: 'it' | 'en',
  aggression: V2Aggression,
  helpers: V2Helpers,
  mode: V2Mode = 'natural'
): number {
  const lower = candRestored.toLowerCase();
  let score = 100;

  // 1. AI n-gram & cliché penalties
  const ngrams = lang === 'it' ? IT_AI_NGRAMS : EN_AI_NGRAMS;
  for (const ng of ngrams) {
    if (lower.includes(ng)) score -= 18;
  }

  // 2. Trailing & initial participial / gerund clauses (2-5x LLM overuse, Reinhart et al. PNAS 2025)
  if (lang === 'it' && /,\s+(?:permettendo|consentendo|garantendo|assicurando|favorendo|creando|rendendo|causando|riducendo|aumentando|evidenziando|sottolineando|dimostrando)\b/i.test(candRestored)) {
    score -= 16;
  }
  if (lang === 'en' && /,\s+(?:allowing|enabling|ensuring|causing|making|creating|reducing|increasing|driving|providing|highlighting|underscoring|demonstrating|showcasing|fostering)\b/i.test(candRestored)) {
    score -= 16;
  }
  if (lang === 'it' && /^(?:Utilizzando|Usando|Sfruttando|Combinando|Lavorando con|Analizzando|Adottando|Implementando)\s+[^,.;!?]{3,55},/iu.test(candRestored)) {
    score -= 18;
  }
  if (lang === 'en' && /^(?:By\s+)?(?:Using|Leveraging|Building on|Combining|Focusing on|Relying on|Working with)\s+[^,.;!?]{3,55},/i.test(candRestored)) {
    score -= 18;
  }

  // 3. Heavy nominalization opening & mid-sentence nominalization penalty (1.5-2x LLM overuse, PNAS 2025)
  if (lang === 'it' && /^(?:La\s+(?:riduzione|gestione|mancanza)|L'(?:adozione|implementazione|ottimizzazione|utilizzo|uso))\s+(?:di|del|della|dell'|dei|degli|delle)\b/i.test(candRestored)) {
    score -= 14;
  }
  if (lang === 'en' && /^The\s+(?:adoption|reduction|implementation|management|optimization|utilization|lack)\s+of\b/i.test(candRestored)) {
    score -= 14;
  }
  if (lang === 'it' && /(?:per\s+la\s+riduzione|per\s+il\s+miglioramento|nella\s+gestione|per\s+l'ottimizzazione|per\s+l'adozione|per\s+la\s+creazione)\b/i.test(candRestored)) {
    score -= 14;
  }
  if (lang === 'en' && /(?:for\s+the\s+(?:reduction|improvement|optimization|adoption|creation)\s+of|in\s+the\s+management\s+of|the\s+utilization\s+of)/i.test(candRestored)) {
    score -= 14;
  }

  // 4. Consecutive identical opening penalty (forces varied openings across paragraph)
  if (prevRestored) {
    const prevStarter = getStarterKey(prevRestored);
    const candStarter = getStarterKey(candRestored);
    if (prevStarter && candStarter && prevStarter === candStarter) {
      score -= 22;
    }
  }

  // 5. Alternating burstiness reward (stronger contrast to break 14-22w metronome)
  const candSubSents = helpers.splitIntoSentences(candRestored);
  const candFirstLen = getEffectiveWordCount(candSubSents[0] || candRestored);
  if (prevRestored) {
    const prevLen = getEffectiveWordCount(prevRestored);
    if (prevLen >= 18 && candFirstLen <= 9) score += 22;
    else if (prevLen >= 17 && candFirstLen <= 13) score += 16;
    else if (prevLen <= 10 && candFirstLen >= 22) score += 18;
    else if (prevLen <= 12 && candFirstLen >= 15) score += 12;
    else if (prevLen >= 14 && prevLen <= 22 && candFirstLen >= 14 && candFirstLen <= 22) score -= 16;
  }
  // Extra reward for splitting a monotonous 18-24w AI sentence into asymmetric parts
  if (candSubSents.length >= 2) {
    const l1 = getEffectiveWordCount(candSubSents[0]);
    const l2 = getEffectiveWordCount(candSubSents[1]);
    if (l1 >= 5 && l2 >= 5 && Math.abs(l1 - l2) >= 2) score += 10;
  }

  // 6. De-GPT antithesis, "not this nor that", "in which", anaphoric tricolon & Copyleaks penalties
  if (lang === 'it') {
    if (/\bné\b[^.;!?]{2,55}\bné\b/i.test(candRestored)) score -= 22;
    if (/(?:nel lungo periodo|nel mondo moderno|nel mondo di oggi|in modo efficace|in maniera significativa|nel contesto attuale)\.$/i.test(candRestored)) score -= 10;
  }
  if (lang === 'en') {
    if (/\bneither\b[^.;!?]{2,55}\bnor\b/i.test(candRestored)) score -= 22;
    if (/(?:\bnot\b|n't\b)[^.;!?]{3,55},\s+nor\b/i.test(candRestored)) score -= 22;
    if (/\b(?:over the long term|in the long run|in the modern world|in today's world|in the digital age|in a meaningful way|in an effective manner|across the board)\.$/i.test(candRestored)) score -= 10;
    if (/\b(?:in|under)\s+which\b/i.test(candRestored)) score -= 10;
    if (/(?:\bnot\b|n't\b)[^.;!?]{4,60},\s+(?:but|nor)\b/i.test(candRestored)) score -= 20;
    if (/\bwhen [^,.;!?]+,\s+when [^,.;!?]+,\s+or when\b/i.test(candRestored)) score -= 14;
    if (/\b(?:should|must|can|will|is|are)\s+therefore\s+[a-z]+\b/i.test(candRestored)) score -= 12;
    if (mode !== 'academic' && /\b(?:should not|does not|do not|cannot|is not|are not|will not)\b/i.test(candRestored)) {
      score -= 6;
    }
    if (/\bwhose\s+[a-z]+\s+can\s+be\s+[a-z]+ed\s+(?:exclusively|strictly|solely)\b/i.test(candRestored)) score -= 16;
    if (/\bare\s+permitted\s+to\b/i.test(candRestored)) score -= 12;
    if (/\bindividuals\b/i.test(candRestored)) score -= 10;
    if (/\b(?:allow|allows)\s+(?:individuals|people)\s+to\b/i.test(candRestored)) score -= 14;
    if (/\bcan\s+(?:allow|encourage|create|contribute)\b/i.test(candRestored)) score -= 12;
    if (/\b(?:collective well-being|resilient and open|confined by|in the hands of a few|difficult to achieve|exclude one another|alone (?:does not|doesn't) guarantee|become an excuse for|legitimacy depends on|get framed as|available to everyone|beyond local communities|exploitation of workers|dependence on a single supplier|serve the public interest while|should be justified by|preserve the conditions)\b/i.test(candRestored)) {
      score -= 16;
    }
    if (/\b(?:provided that|remain subject to|every aspect of|retain the capacity to|imposed from above|the elimination of|the abolition of|the destruction of|without requiring the complete|(?:aren't|are not) (?:necessarily|always|automatically) contradictory|can (?:produce|suppress|concentrate|restrict)|This (?:does not|doesn't) mean that every form of|offers a different direction|opposing principles|cultivate their strengths|serious vulnerabilities)\b/i.test(candRestored)) {
      score -= 16;
    }
  }

  // 7. Meaningful change reward (penalize leaving sentences untouched on medium/aggressive)
  const diff = helpers.tokenDiffRatio(origRestored, candRestored);
  if (diff === 0 && aggression !== 'light') {
    score -= 22;
  } else {
    score += Math.min(0.45, diff) * 32;
  }

  return score;
}

function computeStdDev(lens: number[]): number {
  if (lens.length <= 1) return 0;
  const avg = lens.reduce((a, b) => a + b, 0) / lens.length;
  const variance = lens.reduce((sum, l) => sum + (l - avg) * (l - avg), 0) / lens.length;
  return Math.sqrt(variance);
}

function sculptParagraphRhythm(
  sentences: string[],
  lang: 'it' | 'en',
  frozenTokens: string[],
  helpers: V2Helpers
): string[] {
  if (sentences.length < 3) return sentences;

  const lens = sentences.map(s => getEffectiveWordCount(restoreFrozenCollocations(s, frozenTokens)));
  const currentStd = computeStdDev(lens);
  if (currentStd >= 3.5) return sentences;

  // Try merging the shortest/flattest adjacent pair of medium sentences (6-14w each)
  let best = sentences;
  let bestStd = currentStd;
  const coordStartRe = /^(?:Ma|E|Però|Né|O|Oppure|But|Yet|And|Nor|Or|Neither|Either|So|Still|However)\b/i;

  for (let i = 0; i < sentences.length - 1; i++) {
    const a = sentences[i];
    const b = sentences[i + 1];
    if (coordStartRe.test(b) || b.startsWith('§') || a.endsWith('?') || a.endsWith('!') || b.endsWith('?') || b.endsWith('!')) continue;
    const lastA = (a.match(/([a-zàèéìòù]+)[^a-zàèéìòù]*$/i) || [])[1]?.toLowerCase() || '';
    const firstB = (b.match(/^[^a-zàèéìòù]*([a-zàèéìòù]+)/i) || [])[1]?.toLowerCase() || '';
    if (lastA.length >= 5 && firstB.length >= 5 && lastA.slice(0, 5) === firstB.slice(0, 5)) continue;
    const la = lens[i];
    const lb = lens[i + 1];
    if (la < 6 || la > 15 || lb < 6 || lb > 15 || la + lb > 28) continue;

    const cleanA = a.replace(/\.+$/, '').trim();
    const joiner = lang === 'it' ? '; ' : '; ';
    const mergedSent = `${cleanA}${joiner}${lowFirst(b)}`;
    const nextArr = [...sentences.slice(0, i), mergedSent, ...sentences.slice(i + 2)];
    const nextLens = nextArr.map(s => getEffectiveWordCount(restoreFrozenCollocations(s, frozenTokens)));
    const nextStd = computeStdDev(nextLens);
    if (nextStd > bestStd + 0.5) {
      best = nextArr;
      bestStd = nextStd;
    }
  }

  return best;
}

export function optimizeParagraphBeam(
  maskedParagraph: string,
  frozenTokens: string[],
  lang: 'it' | 'en',
  aggression: V2Aggression,
  seed: number,
  helpers: V2Helpers,
  rhythm?: DocRhythmState,
  mode: V2Mode = 'natural'
): string {
  if (aggression === 'light') return maskedParagraph;

  // Paragraph-level de-GPT merges before sentence optimization
  let preMerged = maskedParagraph;
  if (lang === 'en') {
    preMerged = preMerged.replace(
      /\bThe (?:purpose|goal|aim) (?:is not|isn't) to ([^.;!?]{4,95}?)(?:\.\s+It\s+is\s+to|[:;]\s+it(?:'s|\s+is)\s+to)\s+([^.;!?]{4,160}?)\./gi,
      (_m, x, y) => `The point is to ${y.trim()}, not to ${x.trim()}.`
    );
    // Merge "<S> is (therefore) not <A>, nor <B>. It is <C>." -> "Forget <A> or <B>: <S> is <C>."
    preMerged = preMerged.replace(
      /(^|[.!?]\s+)([^.;!?]{4,65}?)\s+is\s+(?:therefore\s+)?not\s+([^,.;!?]{4,55}?),\s+nor\s+([^.;!?]{4,75}?)\.\s+It\s+is\s+([^.;!?]{4,95}?)\./gi,
      (_m, lead, s, a, b, c) =>
        mode === 'academic'
          ? `${lead}Rather than ${a.trim()} or ${b.trim()}, ${lowFirst(s.trim())} is ${c.trim()}.`
          : `${lead}Forget ${a.trim()} or ${b.trim()}: ${lowFirst(s.trim())} is ${c.trim()}.`
    );
  }

  const sentences = helpers.splitIntoSentences(preMerged);
  if (sentences.length === 0) return preMerged;

  const outSentences: string[] = [];
  let prevRestored = rhythm && rhythm.prevParaLastLen > 0
    ? Array(rhythm.prevParaLastLen).fill('x').join(' ')
    : '';

  for (let i = 0; i < sentences.length; i++) {
    const origMasked = sentences[i];
    const origRestored = restoreFrozenCollocations(origMasked, frozenTokens);
    const wordCount = getEffectiveWordCount(origRestored);

    if (wordCount < 5) {
      outSentences.push(origMasked);
      prevRestored = origRestored;
      continue;
    }

    const variants = generateStructuralVariants(origMasked, lang, aggression, seed + i * 131, helpers, rhythm, mode, frozenTokens);
    let bestMasked = origMasked;
    let bestScore = scoreSentenceCandidate(origRestored, origRestored, prevRestored, lang, aggression, helpers, mode);

    for (const candMasked of variants) {
      const candRestored = restoreFrozenCollocations(candMasked, frozenTokens);
      if (!passesGrammarAndFidelity(origMasked, candMasked, origRestored, candRestored, lang)) {
        continue;
      }
      const sc = scoreSentenceCandidate(origRestored, candRestored, prevRestored, lang, aggression, helpers, mode);
      if (sc > bestScore) {
        bestScore = sc;
        bestMasked = candMasked;
      }
    }

    outSentences.push(bestMasked);
    const chosenRestored = restoreFrozenCollocations(bestMasked, frozenTokens);
    const shouldMatches = chosenRestored.match(/\bshould\b(?!\s+(?:not|n't)\b)/gi);
    if (rhythm && shouldMatches) {
      rhythm.shouldCount += shouldMatches.length;
    }
    const chosenParts = helpers.splitIntoSentences(chosenRestored);
    prevRestored = chosenParts[chosenParts.length - 1] || chosenRestored;
  }

  const sculpted = sculptParagraphRhythm(outSentences, lang, frozenTokens, helpers);
  if (rhythm && sculpted.length > 0) {
    const lastRestored = restoreFrozenCollocations(sculpted[sculpted.length - 1], frozenTokens);
    const lastParts = helpers.splitIntoSentences(lastRestored);
    rhythm.prevParaLastLen = getEffectiveWordCount(lastParts[lastParts.length - 1] || lastRestored);
    rhythm.paraLens.push(sculpted.length);
  }
  return sculpted.join(' ');
}
