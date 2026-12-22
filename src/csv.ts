/**
 * SKEW - Shared RFC-4180 CSV Parser, Serializer & Column-Preserving Builder
 *
 * Zero-dependency, supports UTF-8 BOM, auto `,` / `;` delimiter detection,
 * quoted fields, escaped quotes (`""`), and embedded multiline cells.
 */

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
  delimiter: ',' | ';';
  hasBom: boolean;
}

export interface CsvRowResult {
  index: number;
  id?: string;
  lang: 'it' | 'en' | null;
  humanizedText: string;
  originalScore: number | null;
  humanScore: number | null;
  skipped?: boolean;
  error?: string;
}

export interface BuildOutputCsvOptions {
  textColIndex: number;
  writeMode: 'append' | 'replace';
  includeMeta?: boolean;
  outputColName?: string;
}

export function detectCsvDelimiter(rawText: string): ',' | ';' {
  const text = (rawText || '').replace(/^\uFEFF/, '');
  let inQuotes = false;
  let commas = 0;
  let semis = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (!inQuotes) {
      if (ch === '\r' || ch === '\n') break;
      if (ch === ',') commas++;
      else if (ch === ';') semis++;
    }
  }

  return semis > commas ? ';' : ',';
}

export function parseCsv(rawText: string, delimiter?: ',' | ';'): ParsedCsv {
  const hasBom = (rawText || '').charCodeAt(0) === 0xfeff;
  const text = hasBom ? rawText.slice(1) : (rawText || '');
  const delim: ',' | ';' = delimiter === ';' || delimiter === ',' ? delimiter : detectCsvDelimiter(text);

  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
      if (text[i + 1] === '\n') i++;
    } else if (ch === '\n') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  // Push trailing field/record if anything remains (ignore single trailing blank line)
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }

  // Drop fully empty trailing rows created by trailing newlines
  while (records.length > 1 && records[records.length - 1].length === 1 && records[records.length - 1][0] === '') {
    records.pop();
  }

  if (records.length === 0) {
    return { headers: [], rows: [], delimiter: delim, hasBom };
  }

  const headers = records[0].map((h, idx) => {
    const trimmed = h.trim();
    return trimmed || `col_${idx + 1}`;
  });
  const colCount = headers.length;

  const rows = records.slice(1).map((r) => {
    const normalized = r.slice(0, colCount);
    while (normalized.length < colCount) normalized.push('');
    return normalized;
  });

  return { headers, rows, delimiter: delim, hasBom };
}

function escapeCsvField(value: string, delimiter: ',' | ';'): string {
  const s = value == null ? '' : String(value);
  if (s.includes('"') || s.includes(delimiter) || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function stringifyCsv(headers: string[], rows: string[][], delimiter: ',' | ';' = ','): string {
  const lines: string[] = [];
  lines.push(headers.map((h) => escapeCsvField(h, delimiter)).join(delimiter));
  for (const r of rows) {
    const out: string[] = [];
    for (let i = 0; i < headers.length; i++) {
      out.push(escapeCsvField(r[i] ?? '', delimiter));
    }
    lines.push(out.join(delimiter));
  }
  return lines.join('\r\n');
}

export function guessIdColumn(headers: string[]): number {
  const re = /^(?:id|row_?id|item_?id|doc_?id|uuid|code|key|#)$/i;
  return headers.findIndex((h) => re.test(h.trim()));
}

export function guessTextColumn(headers: string[], rows: string[][]): number {
  if (headers.length === 0) return -1;
  const preferredRe = /^(?:text|content|body|testo|contenuto|article|essay|paragraph|prompt|message|description|input)$/i;
  const preferredIdx = headers.findIndex((h) => preferredRe.test(h.trim()));
  if (preferredIdx >= 0) return preferredIdx;

  const idIdx = guessIdColumn(headers);
  let bestIdx = 0;
  let bestAvg = -1;
  const sampleRows = rows.slice(0, 50);

  for (let c = 0; c < headers.length; c++) {
    if (c === idIdx && headers.length > 1) continue;
    let sum = 0;
    let count = 0;
    for (const r of sampleRows) {
      const val = (r[c] || '').trim();
      if (!val || /^\d+(?:[.,]\d+)?$/.test(val)) continue;
      sum += val.length;
      count++;
    }
    const avg = count > 0 ? sum / count : 0;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestIdx = c;
    }
  }
  return bestIdx;
}

function uniqueColName(existing: string[], base: string): string {
  const lower = new Set(existing.map((h) => h.toLowerCase()));
  if (!lower.has(base.toLowerCase())) return base;
  let n = 2;
  while (lower.has(`${base}_${n}`.toLowerCase())) n++;
  return `${base}_${n}`;
}

export function buildOutputCsv(
  parsed: ParsedCsv,
  results: CsvRowResult[],
  options: BuildOutputCsvOptions
): { headers: string[]; rows: string[][]; csv: string } {
  const headers = [...parsed.headers];
  const includeMeta = options.includeMeta !== false;
  const byIndex = new Map<number, CsvRowResult>();
  for (const r of results) byIndex.set(r.index, r);

  let outTextIdx = options.textColIndex;
  if (options.writeMode === 'append') {
    const colName = uniqueColName(headers, options.outputColName || 'humanized_text');
    outTextIdx = headers.length;
    headers.push(colName);
  }

  let langIdx = -1;
  let beforeIdx = -1;
  let afterIdx = -1;
  if (includeMeta) {
    langIdx = headers.length;
    headers.push(uniqueColName(headers, 'detected_lang'));
    beforeIdx = headers.length;
    headers.push(uniqueColName(headers, 'human_score_before'));
    afterIdx = headers.length;
    headers.push(uniqueColName(headers, 'human_score_after'));
  }

  const outRows = parsed.rows.map((origRow, idx) => {
    const row = origRow.slice(0, parsed.headers.length);
    while (row.length < parsed.headers.length) row.push('');
    const res = byIndex.get(idx);

    if (options.writeMode === 'append') {
      while (row.length < outTextIdx) row.push('');
      row[outTextIdx] = res ? res.humanizedText : (origRow[options.textColIndex] ?? '');
    } else if (res && !res.skipped) {
      row[options.textColIndex] = res.humanizedText;
    }

    if (includeMeta) {
      while (row.length < langIdx) row.push('');
      row[langIdx] = res && res.lang ? res.lang : '';
      row[beforeIdx] = res && typeof res.originalScore === 'number' ? String(res.originalScore) : '';
      row[afterIdx] = res && typeof res.humanScore === 'number' ? String(res.humanScore) : '';
    }

    return row;
  });

  const csv = stringifyCsv(headers, outRows, parsed.delimiter);
  return { headers, rows: outRows, csv };
}

/**
 * Self-contained browser-side RFC-4180 CSV helper injected inside the single
 * inline <script> of both `/` and `/dev` so client parsing/export matches server/CLI identically.
 */
export const CSV_CLIENT_HELPER_JS = `
const SkewCsv = (function() {
  function detectDelimiter(rawText) {
    const text = (rawText || '').replace(/^\\uFEFF/, '');
    let inQuotes = false, commas = 0, semis = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') i++;
        else inQuotes = !inQuotes;
        continue;
      }
      if (!inQuotes) {
        if (ch === '\\r' || ch === '\\n') break;
        if (ch === ',') commas++;
        else if (ch === ';') semis++;
      }
    }
    return semis > commas ? ';' : ',';
  }
  function parse(rawText, delimiter) {
    const hasBom = (rawText || '').charCodeAt(0) === 0xfeff;
    const text = hasBom ? rawText.slice(1) : (rawText || '');
    const delim = (delimiter === ';' || delimiter === ',') ? delimiter : detectDelimiter(text);
    const records = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += ch;
        continue;
      }
      if (ch === '"') inQuotes = true;
      else if (ch === delim) { row.push(field); field = ''; }
      else if (ch === '\\r') { row.push(field); records.push(row); row = []; field = ''; if (text[i + 1] === '\\n') i++; }
      else if (ch === '\\n') { row.push(field); records.push(row); row = []; field = ''; }
      else field += ch;
    }
    if (field.length > 0 || row.length > 0) { row.push(field); records.push(row); }
    while (records.length > 1 && records[records.length - 1].length === 1 && records[records.length - 1][0] === '') records.pop();
    if (records.length === 0) return { headers: [], rows: [], delimiter: delim, hasBom };
    const headers = records[0].map(function(h, idx) { return h.trim() || ('col_' + (idx + 1)); });
    const n = headers.length;
    const rows = records.slice(1).map(function(r) {
      const out = r.slice(0, n);
      while (out.length < n) out.push('');
      return out;
    });
    return { headers, rows, delimiter: delim, hasBom };
  }
  function escapeField(val, delim) {
    const s = val == null ? '' : String(val);
    if (s.includes('"') || s.includes(delim) || s.includes('\\n') || s.includes('\\r')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }
  function stringify(headers, rows, delim) {
    const d = delim || ',';
    const lines = [headers.map(function(h) { return escapeField(h, d); }).join(d)];
    for (let r = 0; r < rows.length; r++) {
      const line = [];
      for (let c = 0; c < headers.length; c++) line.push(escapeField(rows[r][c] == null ? '' : rows[r][c], d));
      lines.push(line.join(d));
    }
    return lines.join('\\r\\n');
  }
  function guessIdCol(headers) {
    return headers.findIndex(function(h) { return /^(?:id|row_?id|item_?id|doc_?id|uuid|code|key|#)$/i.test(h.trim()); });
  }
  function guessTextCol(headers, rows) {
    if (headers.length === 0) return -1;
    const pref = headers.findIndex(function(h) { return /^(?:text|content|body|testo|contenuto|article|essay|paragraph|prompt|message|description|input)$/i.test(h.trim()); });
    if (pref >= 0) return pref;
    const idIdx = guessIdCol(headers);
    let bestIdx = 0, bestAvg = -1;
    const sample = rows.slice(0, 50);
    for (let c = 0; c < headers.length; c++) {
      if (c === idIdx && headers.length > 1) continue;
      let sum = 0, cnt = 0;
      for (let r = 0; r < sample.length; r++) {
        const v = (sample[r][c] || '').trim();
        if (!v || /^\\d+(?:[.,]\\d+)?$/.test(v)) continue;
        sum += v.length; cnt++;
      }
      const avg = cnt > 0 ? sum / cnt : 0;
      if (avg > bestAvg) { bestAvg = avg; bestIdx = c; }
    }
    return bestIdx;
  }
  function uniqueCol(existing, base) {
    const lower = new Set(existing.map(function(h) { return h.toLowerCase(); }));
    if (!lower.has(base.toLowerCase())) return base;
    let n = 2;
    while (lower.has((base + '_' + n).toLowerCase())) n++;
    return base + '_' + n;
  }
  function buildOutput(parsed, results, opts) {
    const headers = parsed.headers.slice();
    const includeMeta = opts.includeMeta !== false;
    const byIdx = new Map();
    for (let i = 0; i < results.length; i++) if (results[i]) byIdx.set(results[i].index, results[i]);
    let outIdx = opts.textColIndex;
    if (opts.writeMode === 'append') {
      const name = uniqueCol(headers, opts.outputColName || 'humanized_text');
      outIdx = headers.length;
      headers.push(name);
    }
    let langIdx = -1, bIdx = -1, aIdx = -1;
    if (includeMeta) {
      langIdx = headers.length; headers.push(uniqueCol(headers, 'detected_lang'));
      bIdx = headers.length; headers.push(uniqueCol(headers, 'human_score_before'));
      aIdx = headers.length; headers.push(uniqueCol(headers, 'human_score_after'));
    }
    const outRows = parsed.rows.map(function(orig, idx) {
      const row = orig.slice(0, parsed.headers.length);
      while (row.length < parsed.headers.length) row.push('');
      const res = byIdx.get(idx);
      if (opts.writeMode === 'append') {
        while (row.length < outIdx) row.push('');
        row[outIdx] = res ? res.humanizedText : (orig[opts.textColIndex] || '');
      } else if (res && !res.skipped) {
        row[opts.textColIndex] = res.humanizedText;
      }
      if (includeMeta) {
        while (row.length < langIdx) row.push('');
        row[langIdx] = (res && res.lang) ? res.lang : '';
        row[bIdx] = (res && typeof res.originalScore === 'number') ? String(res.originalScore) : '';
        row[aIdx] = (res && typeof res.humanScore === 'number') ? String(res.humanScore) : '';
      }
      return row;
    });
    return { headers, rows: outRows, csv: (parsed.hasBom ? '\\uFEFF' : '') + stringify(headers, outRows, parsed.delimiter) };
  }
  return { detectDelimiter, parse, stringify, guessIdCol, guessTextCol, buildOutput };
})();
`;
