#!/usr/bin/env node
/**
 * Builds compact, strictly POS/gender-verified, bidirectional IT & EN thesaurus modules
 * from official LibreOffice MyThes dictionaries (th_it_IT_v2.dat & th_en_US_v2.dat).
 *
 * Raw .dat sources live in data/dictionaries/ (gitignored) and are auto-downloaded if missing.
 * Output:
 *   - src/dictionaries/itDict.ts
 *   - src/dictionaries/enDict.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data', 'dictionaries');
const OUT_DIR = path.join(ROOT, 'src', 'dictionaries');

const SOURCES = [
  {
    name: 'th_it_IT_v2.dat',
    url: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/it_IT/th_it_IT_v2.dat',
    minBytes: 100_000,
  },
  {
    name: 'th_en_US_v2.dat',
    url: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/en/th_en_US_v2.dat',
    minBytes: 100_000,
  },
  {
    name: 'en_50k.txt',
    url: 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt',
    minBytes: 100_000,
  },
  {
    name: 'it_50k.txt',
    url: 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/it/it_50k.txt',
    minBytes: 100_000,
  },
];

// High-polysemy / concrete / auxiliary / function words NEVER safe for automatic synonym swap
const IT_BLOCKLIST = new Set([
  'tempo', 'stato', 'punto', 'parte', 'modo', 'caso', 'fatto', 'cosa', 'piano', 'campo',
  'linea', 'vita', 'mano', 'giorno', 'anno', 'lavoro', 'sistema', 'modello', 'ruolo',
  'centrale', 'pannello', 'reparto', 'dispositivi', 'dispositivo', 'regolare', 'evitare',
  'essere', 'avere', 'fare', 'dire', 'andare', 'venire', 'dare', 'stare', 'potere',
  'dovere', 'volere', 'sapere', 'vedere', 'mettere', 'prendere', 'passare', 'portare',
  'lasciare', 'tenere', 'parlare', 'sentire', 'restare', 'tornare', 'uscire', 'entrare',
  'finire', 'iniziare', 'aprire', 'chiudere', 'capire', 'pensare', 'credere', 'trovare',
  'acqua', 'terra', 'fuoco', 'aria', 'casa', 'sole', 'vento', 'rete', 'reti', 'dato',
  'dati', 'codice', 'testo', 'nome', 'parola', 'frase', 'conto', 'fondo', 'fine', 'base',
  'zona', 'area', 'città', 'paese', 'mondo', 'gente', 'persona', 'uomo', 'donna', 'corpo',
  'mente', 'cuore', 'capo', 'testa', 'piede', 'porta', 'strada', 'banco', 'corso', 'posto',
  'grado', 'senso', 'verso', 'mezzo', 'prova', 'forma', 'forza', 'massa', 'nota', 'voce',
  'segno', 'spazio', 'luce', 'ombra', 'peso', 'misura', 'livello', 'ordine', 'colpo',
  'scelta', 'gruppo', 'classe', 'serie', 'tipi', 'tipo', 'specie', 'genere', 'numero',
  'soluzione', 'risultato', 'obiettivo', 'sicurezza', 'affrontare', 'diluizione', 'bersaglio',
  'totale', 'pretesa', 'aggredire', 'sviscerare', 'celermente', 'sovente', 'cospicuamente',
  'cultura', 'sapienza', 'raccogliere', 'collezionare', 'verificare', 'provare', 'chiarezza', 'linearità',
  'secondo', 'groppo', 'dibattimento', 'contrattaccare', 'riparare', 'partecipazione', 'condivisione',
  'manutenzione', 'conservazione', 'reagire', 'superare', 'attraversare', 'informazione', 'indicazione',
  'zero', 'uno', 'due', 'tre', 'molto', 'poco', 'tanto', 'tutto', 'altro', 'solo', 'primo',
  'ultimo', 'nuovo', 'vecchio', 'buono', 'male', 'bene', 'grande', 'piccolo', 'lungo', 'corto',
  'alto', 'basso', 'forte', 'duro', 'vero', 'falso', 'chiaro', 'scuro', 'caldo', 'freddo',
  'energia', 'batteria', 'gas', 'carbone', 'petrolio', 'rame', 'litio', 'ferro', 'oro',
  'fabbrica', 'scuola', 'ufficio', 'banca', 'chiesa', 'stazione', 'ospedale', 'governo',
  'stampa', 'carta', 'libro', 'legge', 'norma', 'coda', 'filo', 'punta', 'lato', 'centro',
  'fonte', 'media', 'scena', 'vista', 'passo', 'sede', 'uso', 'fine', 'fase', 'cura', 'mira',
  'pena', 'meta', 'gara', 'giro', 'tiro', 'fuga', 'lotta', 'sfida', 'tema', 'zona', 'arte',
  'stile', 'tono', 'ritmo', 'quota', 'tasso', 'costo', 'prezzo', 'valore', 'grado', 'unità',
]);

const EN_BLOCKLIST = new Set([
  'local', 'natural', 'clear', 'right', 'left', 'bank', 'light', 'run', 'set', 'get',
  'make', 'take', 'give', 'go', 'come', 'state', 'point', 'line', 'hand', 'part', 'place',
  'work', 'time', 'way', 'day', 'man', 'world', 'life', 'case', 'fact', 'kind', 'type',
  'form', 'back', 'head', 'body', 'face', 'side', 'turn', 'play', 'live', 'mean', 'call',
  'keep', 'hold', 'move', 'show', 'read', 'need', 'help', 'use', 'system', 'model', 'power',
  'plant', 'gas', 'shop', 'water', 'fire', 'earth', 'air', 'book', 'house', 'room', 'city',
  'country', 'people', 'number', 'group', 'family', 'school', 'office', 'service', 'company',
  'market', 'money', 'price', 'order', 'level', 'value', 'rate', 'area', 'cost', 'data',
  'code', 'file', 'name', 'word', 'text', 'page', 'site', 'note', 'list', 'link', 'user',
  'team', 'year', 'week', 'hour', 'month', 'good', 'bad', 'high', 'low', 'big', 'small',
  'long', 'short', 'new', 'old', 'real', 'true', 'false', 'hard', 'soft', 'free', 'open',
  'close', 'full', 'sure', 'fine', 'well', 'best', 'most', 'more', 'less', 'some', 'many',
  'much', 'very', 'just', 'only', 'even', 'also', 'then', 'when', 'here', 'there', 'over',
  'down', 'into', 'like', 'look', 'find', 'tell', 'know', 'feel', 'want', 'seem', 'leave',
  'bring', 'begin', 'start', 'stop', 'lead', 'stand', 'hear', 'talk', 'mind', 'plan', 'care',
  'view', 'form', 'rule', 'step', 'base', 'core', 'main', 'key', 'flat', 'fair', 'cold',
  'warm', 'fast', 'slow', 'late', 'early', 'next', 'last', 'same', 'such', 'both', 'each',
  'home', 'land', 'food', 'rock', 'tree', 'road', 'wall', 'door', 'seat', 'star', 'rain',
  'wind', 'heat', 'cool', 'dark', 'deep', 'wide', 'thin', 'rich', 'poor', 'safe', 'risk',
  'loss', 'gain', 'goal', 'role', 'task', 'item', 'unit', 'tool', 'test', 'case', 'date',
  'sign', 'mark', 'note', 'post', 'feed', 'flow', 'load', 'node', 'path', 'port', 'mode',
  'form', 'term', 'size', 'mass', 'spot', 'zone', 'band', 'ring', 'card', 'chip', 'grid',
  'wave', 'beam', 'drop', 'fall', 'rise', 'push', 'pull', 'drag', 'lock', 'park', 'deal',
  'fall', 'spring', 'summer', 'winter', 'west', 'east', 'north', 'south', 'blue', 'green',
  'gold', 'iron', 'lead', 'coal', 'salt', 'oil', 'wood', 'glass', 'paper', 'steel', 'stone',
  'apple', 'bread', 'horse', 'sheep', 'mouse', 'drive', 'write', 'speak', 'watch', 'build',
  'break', 'check', 'cover', 'cross', 'count', 'cut', 'draw', 'edit', 'fill', 'fix', 'form',
  'grow', 'hang', 'head', 'hit', 'join', 'jump', 'kill', 'lay', 'lie', 'lift', 'miss', 'mix',
  'pass', 'pay', 'pick', 'press', 'put', 'quit', 'raise', 'reach', 'rest', 'save', 'sell',
  'send', 'serve', 'shape', 'share', 'shift', 'shoot', 'shut', 'sit', 'sleep', 'slip', 'sort',
  'sound', 'spell', 'spend', 'split', 'stick', 'store', 'study', 'throw', 'touch', 'track',
  'trade', 'train', 'treat', 'trust', 'try', 'visit', 'wait', 'walk', 'wash', 'wear', 'win',
  'wish', 'wrap', 'park', 'shop', 'bank', 'mine', 'mill', 'mint', 'yard', 'deck', 'club',
  'bar', 'cap', 'net', 'web', 'bus', 'car', 'key', 'map', 'pin', 'row', 'tip', 'top',
  'energy', 'battery', 'solar', 'carbon', 'climate', 'market', 'public', 'private', 'social',
  'human', 'digital', 'global', 'local', 'modern', 'common', 'simple', 'single', 'double',
  'second', 'third', 'first', 'major', 'minor', 'large', 'great', 'right', 'wrong', 'ready',
  'clean', 'dirty', 'heavy', 'light', 'sharp', 'solid', 'smart', 'sweet', 'young', 'fresh',
  'apace', 'ofttimes', 'oftentimes', 'palliate', 'extenuate', 'punctilious', 'efficaciously',
  'alleviate', 'disguise', 'equivocate', 'nurture', 'foster', 'fostering', 'fosterage', 'rearing', 'rear',
  'understood', 'implied', 'tacit', 'accumulate', 'cumulate', 'amass', 'hoard', 'conglomerate',
  'existence', 'macrocosm', 'dependence', 'dependance', 'habituation', 'exploitation', 'using',
  'prevent', 'veto', 'develop', 'construct', 'excessive', 'inordinate', 'attempt', 'endeavour',
  'viable', 'practicable', 'benefit', 'upside', 'initiative', 'program', 'standard', 'benchmark',
  'process', 'routine', 'crucial',
]);

const BRITISH_EN_WORDS = new Set([
  'endeavour', 'behaviour', 'colour', 'favour', 'labour', 'neighbour', 'honour', 'humour',
  'organise', 'recognise', 'analyse', 'realise', 'emphasise', 'utilise', 'optimise', 'prioritise',
  'dependance', 'defence', 'offence', 'licence', 'centre', 'theatre', 'programme', 'catalogue',
]);

function isBritishVariant(w, freqMap) {
  if (BRITISH_EN_WORDS.has(w)) return true;
  if (/ise$/.test(w) && freqMap && freqMap.has(w.slice(0, -3) + 'ize')) return true;
  if (/isation$/.test(w) && freqMap && freqMap.has(w.slice(0, -7) + 'ization')) return true;
  if (/our$/.test(w) && w.length > 4 && freqMap && freqMap.has(w.slice(0, -3) + 'or')) return true;
  return false;
}

function loadFrequencyMap(filePath) {
  const map = new Map();
  if (!fs.existsSync(filePath)) return map;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  let rank = 0;
  for (const line of lines) {
    if (!line) continue;
    const sp = line.indexOf(' ');
    const word = (sp > 0 ? line.slice(0, sp) : line).trim().toLowerCase();
    if (!word || map.has(word)) continue;
    rank++;
    map.set(word, rank);
  }
  return map;
}

function isSpellingVariant(a, b) {
  if (a.length !== b.length) return false;
  const norm = (w) => w.replace(/ise$/, 'ize').replace(/isation$/, 'ization').replace(/our$/, 'or').replace(/re$/, 'er').replace(/yze$/, 'yse');
  return norm(a) === norm(b);
}

async function ensureSources() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const src of SOURCES) {
    const dest = path.join(DATA_DIR, src.name);
    if (!fs.existsSync(dest) || fs.statSync(dest).size < (src.minBytes || 100_000)) {
      console.log(`Downloading ${src.name}...`);
      const res = await fetch(src.url);
      if (!res.ok) throw new Error(`Failed to download ${src.url}: ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
    }
  }
}

function classifyItTag(tag) {
  const t = tag.toLowerCase();
  if (t.includes('(s.m.') && !t.includes('s.f.') && !t.includes('e f.')) return 'nm';
  if (t.includes('(s.f.') && !t.includes('s.m.')) return 'nf';
  if (t.includes('(agg.')) return 'agg';
  if (t.includes('(avv.')) return 'av';
  if (t.includes('(v.')) return 'vi';
  return null;
}

function buildItalianDict(filePath, itFreq, maxRank = 28000) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  // buckets: pos -> Map<headword, Set<synonym>>
  const buckets = {
    nm: new Map(),
    nf: new Map(),
    ao: new Map(),
    ae: new Map(),
    av: new Map(),
    vi: new Map(),
  };
  const senseCounts = {
    nm: new Map(),
    nf: new Map(),
    ao: new Map(),
    ae: new Map(),
    av: new Map(),
    vi: new Map(),
  };

  const validIt = /^[a-zàèéìòù]{4,14}$/;
  const badNounEnding = (w, pos) =>
    (pos === 'nm' && /(?:tà|tù|zione|sione|ezza|a)$/.test(w)) ||
    (pos === 'nf' && /(?:o|mento)$/.test(w));

  let i = 1; // skip encoding header
  while (i < lines.length) {
    const header = lines[i++];
    if (!header) continue;
    const pipeIdx = header.indexOf('|');
    if (pipeIdx <= 0) continue;
    const rawHead = header.slice(0, pipeIdx).trim();
    const count = parseInt(header.slice(pipeIdx + 1), 10);
    if (!count || Number.isNaN(count)) continue;

    const headValid = validIt.test(rawHead) && !IT_BLOCKLIST.has(rawHead);
    const localSenses = {};

    for (let s = 0; s < count && i < lines.length; s++) {
      const sLine = lines[i++];
      if (!headValid || !sLine) continue;
      const parts = sLine.split('|');
      if (parts.length < 2) continue;
      const rawTag = parts[0];
      // Skip archaic, regional, vulgar, figurative-only tags
      if (/\b(?:arc\.|antiq\.|lett\.|poet\.|region\.|tosc\.|volg\.|spreg\.|scherz\.|gerg\.|fig\.|fam\.|pop\.|bot\.|zool\.|anat\.|med\.|chim\.|dir\.|eccl\.|stor\.|mil\.|mar\.|mus\.)/i.test(rawTag)) {
        continue;
      }
      const basePos = classifyItTag(rawTag);
      if (!basePos) continue;

      let pos = basePos;
      if (basePos === 'agg') {
        if (rawHead.endsWith('o') && !/(?:co|go|io)$/.test(rawHead)) pos = 'ao';
        else if (rawHead.endsWith('e')) pos = 'ae';
        else continue;
      } else if (basePos === 'vi') {
        if (!/(?:are|ere|ire)$/.test(rawHead)) continue;
      } else if (badNounEnding(rawHead, basePos)) {
        continue;
      }

      if (!localSenses[pos]) localSenses[pos] = { count: 0, syns: new Set() };
      localSenses[pos].count++;
      for (let j = 1; j < parts.length; j++) {
        const syn = parts[j].trim();
        if (!validIt.test(syn) || syn === rawHead || IT_BLOCKLIST.has(syn)) continue;
        if (pos === 'ao' && (!syn.endsWith('o') || /(?:co|go|io)$/.test(syn))) continue;
        if (pos === 'ae' && !syn.endsWith('e')) continue;
        if (pos === 'vi' && !/(?:are|ere|ire)$/.test(syn)) continue;
        if (pos === 'av' && !syn.endsWith('mente') && !rawHead.endsWith('mente')) {
          // keep non-mente adverbs only when both are short invariant adverbs
        }
        if (badNounEnding(syn, pos)) continue;
        localSenses[pos].syns.add(syn);
      }
    }

    for (const [pos, data] of Object.entries(localSenses)) {
      // Strictly prefer unambiguous entries (<= 2 senses) to prevent wrong-sense synonyms
      if (data.count > 2 || data.syns.size === 0) continue;
      senseCounts[pos].set(rawHead, data.count);
      const map = buckets[pos];
      if (!map.has(rawHead)) map.set(rawHead, new Set());
      const dst = map.get(rawHead);
      for (const syn of data.syns) dst.add(syn);
    }
  }

  // Strictly bidirectional verification + mutual-overlap & plain-word ranking
  const out = { nm: {}, nf: {}, ao: {}, aa: {}, ai: {}, ae: {}, aep: {}, av: {}, vi: {} };

  for (const pos of ['nm', 'nf', 'ao', 'ae', 'av', 'vi']) {
    const map = buckets[pos];
    for (const [head, syns] of map.entries()) {
      const scored = [];
      for (const cand of syns) {
        const rev = map.get(cand);
        if (!rev || !rev.has(head)) continue; // strict reciprocal link required!

        let candRank = 999999;
        if (itFreq && itFreq.size > 0) {
          candRank = itFreq.get(cand) ?? 999999;
          if (candRank > maxRank) continue;
        }

        // Avoid huge semantic mismatch via mutual-neighbor overlap check
        let mutual = 0;
        for (const s of syns) {
          if (rev.has(s)) mutual++;
        }
        // Require tight cluster membership (at least 2 shared synonyms) when clusters are non-trivial
        if (syns.size >= 3 && mutual < 2) continue;
        // Prefer modern everyday high-frequency words first, breaking ties by shorter length
        const lenDiff = head.length - cand.length;
        const score = (mutual * 1.5) - (candRank / 4000) + Math.max(-2, Math.min(2, lenDiff * 0.4));
        scored.push({ cand, score, mutual, candRank });
      }
      if (scored.length === 0) continue;
      scored.sort((a, b) => a.candRank - b.candRank || b.score - a.score || a.cand.length - b.cand.length);
      const top = scored.slice(0, 4).map(x => x.cand);
      out[pos][head] = top.join('|');

      // Safe morphological expansion for regular Italian -o/-a/-i/-e adjectives
      if (pos === 'ao') {
        const stem = head.slice(0, -1);
        out.aa[stem + 'a'] = top.map(w => w.slice(0, -1) + 'a').join('|');
        out.ai[stem + 'i'] = top.map(w => w.slice(0, -1) + 'i').join('|');
        out.aep[stem + 'e'] = top.map(w => w.slice(0, -1) + 'e').join('|');
      }
    }
  }

  return out;
}

function buildEnglishDict(filePath, enFreq, maxRank = 22000) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const buckets = {
    noun: new Map(),
    verb: new Map(),
    adj: new Map(),
    adv: new Map(),
  };
  const validEn = /^[a-z]{4,13}$/;

  let i = 1;
  while (i < lines.length) {
    const header = lines[i++];
    if (!header) continue;
    const pipeIdx = header.indexOf('|');
    if (pipeIdx <= 0) continue;
    const rawHead = header.slice(0, pipeIdx).trim();
    const count = parseInt(header.slice(pipeIdx + 1), 10);
    if (!count || Number.isNaN(count)) continue;

    const headValid = validEn.test(rawHead) && !EN_BLOCKLIST.has(rawHead);
    const localSenses = {};

    for (let s = 0; s < count && i < lines.length; s++) {
      const sLine = lines[i++];
      if (!headValid || !sLine) continue;
      const parts = sLine.split('|');
      if (parts.length < 2) continue;
      const tagMatch = parts[0].match(/^\((noun|verb|adj|adv)\)$/);
      if (!tagMatch) continue;
      const pos = tagMatch[1];

      if (!localSenses[pos]) localSenses[pos] = { count: 0, syns: new Set() };
      localSenses[pos].count++;
      for (let j = 1; j < parts.length; j++) {
        const syn = parts[j].trim();
        // Exclude ALL WordNet relational tags like "(generic term)", "(related term)", "(similar term)", "(antonym)"
        if (!syn || syn.includes('(') || syn.includes(')')) continue;
        if (!validEn.test(syn) || syn === rawHead || EN_BLOCKLIST.has(syn)) continue;
        if (isBritishVariant(syn, enFreq)) continue;
        if (isSpellingVariant(rawHead, syn)) continue;
        localSenses[pos].syns.add(syn);
      }
    }

    for (const [pos, data] of Object.entries(localSenses)) {
      // Skip polysemous headwords (> 2 senses) for tight semantic precision
      if (data.count > 2 || data.syns.size === 0) continue;
      const map = buckets[pos];
      if (!map.has(rawHead)) map.set(rawHead, new Set());
      const dst = map.get(rawHead);
      for (const syn of data.syns) dst.add(syn);
    }
  }

  // Strictly bidirectional verification + mutual-overlap & plain-word ranking
  const out = { noun: {}, verb: {}, adj: {}, adv: {} };

  for (const pos of ['noun', 'verb', 'adj', 'adv']) {
    const map = buckets[pos];
    for (const [head, syns] of map.entries()) {
      const scored = [];
      for (const cand of syns) {
        const rev = map.get(cand);
        if (!rev || !rev.has(head)) continue; // strict reciprocal link

        let candRank = 999999;
        if (enFreq && enFreq.size > 0) {
          candRank = enFreq.get(cand) ?? 999999;
          if (candRank > maxRank) continue;
        }

        let mutual = 0;
        for (const s of syns) {
          if (rev.has(s)) mutual++;
        }
        // Require at least 2 mutual neighbors in non-trivial clusters (prevents cross-sense drift)
        if (syns.size >= 3 && mutual < 2) continue;
        if (syns.size < 3 && mutual < 1) continue;

        // Reward modern everyday high-frequency words first, breaking ties by shorter length
        const lenDiff = head.length - cand.length;
        const score = (mutual * 1.5) - (candRank / 3000) + Math.max(-2, Math.min(2, lenDiff * 0.5));
        scored.push({ cand, score, candRank });
      }
      if (scored.length === 0) continue;
      scored.sort((a, b) => a.candRank - b.candRank || b.score - a.score || a.cand.length - b.cand.length);
      out[pos][head] = scored.slice(0, 4).map(x => x.cand).join('|');
    }
  }

  return out;
}

function writeTsModule(filePath, exportName, data, commentHeader) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const content = `${commentHeader}
export const ${exportName}: Record<string, Record<string, string>> = ${JSON.stringify(data)};
`;
  fs.writeFileSync(filePath, content, 'utf8');
}

async function main() {
  await ensureSources();

  const itPath = path.join(DATA_DIR, 'th_it_IT_v2.dat');
  const enPath = path.join(DATA_DIR, 'th_en_US_v2.dat');
  const itFreq = loadFrequencyMap(path.join(DATA_DIR, 'it_50k.txt'));
  const enFreq = loadFrequencyMap(path.join(DATA_DIR, 'en_50k.txt'));
  console.log(`Loaded frequency lists: IT=${itFreq.size}, EN=${enFreq.size}`);

  console.log('Compiling Italian thesaurus...');
  const itDict = buildItalianDict(itPath, itFreq, 28000);
  const itCounts = Object.fromEntries(Object.entries(itDict).map(([k, v]) => [k, Object.keys(v).length]));
  const itTotal = Object.values(itCounts).reduce((a, b) => a + b, 0);

  console.log('Compiling English thesaurus...');
  const enDict = buildEnglishDict(enPath, enFreq, 22000);
  const enCounts = Object.fromEntries(Object.entries(enDict).map(([k, v]) => [k, Object.keys(v).length]));
  const enTotal = Object.values(enCounts).reduce((a, b) => a + b, 0);

  writeTsModule(
    path.join(OUT_DIR, 'itDict.ts'),
    'IT_THESAURUS',
    itDict,
    `/**
 * Auto-generated by scripts/build-dictionaries.mjs from LibreOffice MyThes Italian (th_it_IT_v2.dat).
 * License: see data/dictionaries/README_th_it_IT.txt (GPL/LGPL/MPL open-source dictionary data).
 * Bidirectional, POS/gender-verified, polysemy-filtered, plain-word ranked (${itTotal} entries).
 */`
  );

  writeTsModule(
    path.join(OUT_DIR, 'enDict.ts'),
    'EN_THESAURUS',
    enDict,
    `/**
 * Auto-generated by scripts/build-dictionaries.mjs from LibreOffice MyThes English US (th_en_US_v2.dat).
 * License: see data/dictionaries/README_en_US.txt (WordNet / LibreOffice open-source dictionary data).
 * Bidirectional, POS-verified, polysemy-filtered, plain-word ranked (${enTotal} entries).
 */`
  );

  const itSize = (fs.statSync(path.join(OUT_DIR, 'itDict.ts')).size / 1024).toFixed(1);
  const enSize = (fs.statSync(path.join(OUT_DIR, 'enDict.ts')).size / 1024).toFixed(1);

  console.log(`IT_THESAURUS: ${itTotal} entries (${itSize} KB) ->`, itCounts);
  console.log(`EN_THESAURUS: ${enTotal} entries (${enSize} KB) ->`, enCounts);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
