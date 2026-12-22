/**
 * SKEW - AI Text Humanizer
 */

// @ts-ignore - Node built-ins (tsconfig targets Cloudflare Workers types)
import { execSync } from 'node:child_process';
// @ts-ignore
import * as fs from 'node:fs';
// @ts-ignore
import * as os from 'node:os';
// @ts-ignore
import * as path from 'node:path';
// @ts-ignore
import { emitKeypressEvents } from 'node:readline';
// @ts-ignore
import * as readline from 'node:readline/promises';
// @ts-ignore
import { stdin as input, stdout as output } from 'node:process';
declare const process: any;
import { autoRefineHumanize, processHumanizeRequest, detectLanguage, HumanizeMode, AggressionLevel } from './humanizer';
import { parseCsv, guessTextColumn, buildOutputCsv, CsvRowResult } from './csv';
import { analyzeTextMetrics } from './metrics';
import { detectHumanity, detectHumanityHybrid, DetailedDetectorResult } from './detector';

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  accent: '\x1b[38;2;136;192;208m',
  accentBg: '\x1b[48;2;136;192;208m\x1b[38;2;36;41;51m',
  text: '\x1b[38;2;236;239;244m',
  silver: '\x1b[38;2;216;222;233m',
  muted: '\x1b[38;2;154;165;184m',
  border: '\x1b[38;2;76;86;106m',
  danger: '\x1b[38;2;191;97;106m',
  warning: '\x1b[38;2;235;203;139m',
  info: '\x1b[38;2;129;161;193m',
};

// ~600-character English AI-style sample text
export const SAMPLE_600_EN =
  "It is important to remember that in today's ever-evolving digital landscape, artificial intelligence plays a pivotal role in transforming modern workflows. Furthermore, this technology represents a constant challenge while laying the groundwork for new opportunities, allowing teams to optimize operations and ensuring faster outcomes. However, it is not only about adopting advanced tools, but also about fostering a clear strategic vision. In conclusion, it is worth noting that a balanced and forward-looking approach is essential to navigate the complexities of the future.";

interface CliConfig {
  provider: string;
  model: string;
  mode: HumanizeMode;
  aggression: AggressionLevel;
  temperature: number;
  autoRefine: boolean;
}

interface BgJob {
  id: number;
  status: 'running' | 'done' | 'error';
  inputPreview: string;
  startedAt: number;
  elapsedMs?: number;
  output?: string;
  detection?: DetailedDetectorResult;
  error?: string;
}

const CONFIG_PATH = path.join(os.homedir(), '.skew-cli.json');

function loadEnvFile(): Record<string, string> {
  const envVars: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === 'string') envVars[k] = v;
  }
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    '/home/lex/Desktop/Skew/.env',
  ];
  for (const envPath of candidates) {
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq > 0) {
          const key = trimmed.slice(0, eq).trim();
          const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
          if (!envVars[key]) envVars[key] = val;
        }
      }
    }
  }
  return envVars;
}

function loadSavedConfig(_env: Record<string, string>): CliConfig {
  const defaults: CliConfig = {
    provider: 'heuristic',
    model: 'precision-nlp-engine',
    mode: 'natural',
    aggression: 'medium',
    temperature: 0.72,
    autoRefine: true,
  };
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      const merged = { ...defaults, ...parsed };
      if (merged.provider !== 'cf-ai' && merged.provider !== 'heuristic') {
        merged.provider = 'heuristic';
        merged.model = 'precision-nlp-engine';
      }
      return merged;
    }
  } catch {}
  return defaults;
}

function saveConfig(cfg: CliConfig): void {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
  } catch {}
}

function termWidth(): number {
  return Math.min(96, Math.max(66, process.stdout.columns || 84));
}

function wrapText(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of para.split(/\s+/)) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= width) {
        current += ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawBox(title: string, bodyLines: string[], accentColor = C.border): void {
  const w = termWidth();
  const inner = w - 4;
  const label = title ? ` ${title} ` : '';
  const topFill = Math.max(0, w - 2 - label.length - 1);
  console.log(`${accentColor}┌─${C.accent}${C.bold}${label}${C.reset}${accentColor}${'─'.repeat(topFill)}┐${C.reset}`);
  for (const rawLine of bodyLines) {
    const visibleLen = rawLine.replace(/\x1b\[[0-9;]*m/g, '').length;
    const pad = Math.max(0, inner - visibleLen);
    console.log(`${accentColor}│${C.reset} ${rawLine}${' '.repeat(pad)} ${accentColor}│${C.reset}`);
  }
  console.log(`${accentColor}└${'─'.repeat(w - 2)}┘${C.reset}`);
}

function progressBar(percent: number, width = 20, color = C.accent): string {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const filled = Math.round((clamped / 100) * width);
  return `${color}${'█'.repeat(filled)}${C.border}${'░'.repeat(width - filled)}${C.reset} ${C.bold}${clamped}%${C.reset}`;
}

function setTerminalTitle(title: string): void {
  if (output.isTTY) {
    output.write(`\x1b]0;${title}\x07`);
  }
}

function printHeader(cfg: CliConfig, activeBgCount = 0): void {
  setTerminalTitle(`SKEW — ${cfg.provider} (${cfg.model})`);
  const bgTag = activeBgCount > 0 ? `  ${C.info}|  BG JOBS: ${activeBgCount}${C.reset}` : '';
  drawBox('SKEW', [
    `${C.accentBg} SKEW ${C.reset}  ${C.text}${C.bold}${cfg.provider}${C.reset} ${C.muted}(${cfg.model})${C.reset}${bgTag}`,
    `${C.muted}mode:${C.reset} ${C.text}${cfg.mode}${C.reset}  ${C.muted}|  aggression:${C.reset} ${C.text}${cfg.aggression}${C.reset}  ${C.muted}|  temp:${C.reset} ${C.text}${cfg.temperature}${C.reset}  ${C.muted}|  auto-refine:${C.reset} ${cfg.autoRefine ? C.accent + 'on' : C.warning + 'off'}${C.reset}`,
    `${C.muted}Type or paste text to humanize, or run ${C.accent}/help${C.muted} for commands.${C.reset}`,
  ]);
}

function printDetectorSummary(label: string, det: DetailedDetectorResult): void {
  const scoreColor = det.humanScore >= 75 ? C.accent : det.humanScore >= 50 ? C.warning : C.danger;
  const lines: string[] = [
    `${C.muted}LOCAL PRE-CHECK:${C.reset} ${progressBar(det.humanScore, 20, scoreColor)}  ${scoreColor}${det.verdict}${C.reset}`,
    `${C.muted}BURSTINESS:${C.reset} ${C.text}${det.burstinessScore}%${C.reset}   ${C.muted}|  LEXICAL (TTR):${C.reset} ${C.text}${det.lexicalDiversity}%${C.reset}   ${C.muted}|  PERPLEXITY:${C.reset} ${C.text}${det.perplexityScore}%${C.reset}`,
  ];
  if (det.clichesDetected.length > 0) {
    lines.push(`${C.danger}CLICHES:${C.reset} ${C.silver}${det.clichesDetected.slice(0, 6).join(', ')}${C.reset}`);
  } else {
    lines.push(`${C.accent}CLICHES:${C.reset} ${C.muted}None${C.reset}`);
  }
  if (det.neuralDetector?.available && det.neuralDetector.humanScore !== undefined) {
    const nc = det.neuralDetector.humanScore >= 75 ? C.accent : det.neuralDetector.humanScore >= 45 ? C.warning : C.danger;
    lines.push(`${C.muted}NEURAL DETECTOR (HF RoBERTa):${C.reset} ${progressBar(det.neuralDetector.humanScore, 16, nc)} ${nc}${det.neuralDetector.verdict}${C.reset}`);
  }
  lines.push(`${C.dim}Note: Local pre-check is a stylistic estimate (not a Copyleaks/GPTZero API scan).${C.reset}`);
  if (det.sentences.length > 0) {
    lines.push(`${C.muted}SENTENCES:${C.reset}`);
    for (const s of det.sentences) {
      const sc = s.classification === 'human' ? C.accent : s.classification === 'mixed' ? C.warning : C.danger;
      const preview = s.text.length > termWidth() - 20 ? s.text.slice(0, termWidth() - 23) + '...' : s.text;
      lines.push(`  ${sc}[${s.aiProbability}% AI]${C.reset} ${C.silver}${preview}${C.reset}`);
    }
  }
  drawBox(label, lines);
}

async function executeHumanize(
  text: string,
  cfg: CliConfig,
  env: Record<string, string>
): Promise<{ humanizedText: string; detection: DetailedDetectorResult; elapsedMs: number }> {
  const t0 = Date.now();
  const payload = {
    text,
    provider: cfg.provider,
    model: cfg.model,
    mode: cfg.mode,
    aggression: cfg.aggression,
    temperature: cfg.temperature,
    autoRefine: cfg.autoRefine,
  };

  let humanizedText = '';
  let detection: DetailedDetectorResult;

  if (cfg.autoRefine && cfg.provider !== 'heuristic') {
    const res = await autoRefineHumanize(payload, env);
    humanizedText = res.humanizedText;
    detection = env.HF_TOKEN ? await detectHumanityHybrid(humanizedText, env.HF_TOKEN) : res.finalDetection;
  } else {
    humanizedText = await processHumanizeRequest(payload, env);
    detection = env.HF_TOKEN ? await detectHumanityHybrid(humanizedText, env.HF_TOKEN) : detectHumanity(humanizedText);
  }

  const elapsed = Date.now() - t0;
  return { humanizedText, detection, elapsedMs: elapsed };
}

function printCharWarningIfShort(len: number): void {
  if (len > 0 && len < 300) {
    console.log(`${C.warning}! Note: Text is ${len}/300 chars. Copyleaks requires at least 300 chars to scan, and external detectors are less accurate on short snippets.${C.reset}`);
  }
}

function copyToClipboard(text: string): boolean {
  const cmds = ['wl-copy', 'xclip -selection clipboard', 'xsel --clipboard --input', 'pbcopy'];
  for (const cmd of cmds) {
    try {
      execSync(cmd, { input: text, stdio: ['pipe', 'ignore', 'ignore'] });
      return true;
    } catch {}
  }
  return false;
}

function printWordDiff(orig: string, hum: string): void {
  const oWords = orig.trim().split(/\s+/);
  const hWords = hum.trim().split(/\s+/);
  const oSet = new Set(oWords.map(w => w.toLowerCase()));
  const hSet = new Set(hWords.map(w => w.toLowerCase()));
  const removed = oWords.filter(w => !hSet.has(w.toLowerCase())).slice(0, 18);
  const added = hWords.filter(w => !oSet.has(w.toLowerCase())).slice(0, 18);
  drawBox('WORD DIFF (LAST RUN)', [
    `${C.danger}- REMOVED:${C.reset} ${C.silver}${removed.length ? removed.join(' ') : '(none)'}${C.reset}`,
    `${C.accent}+ ADDED:${C.reset}   ${C.text}${added.length ? added.join(' ') : '(none)'}${C.reset}`,
  ]);
}

async function runHumanize(text: string, cfg: CliConfig, env: Record<string, string>): Promise<{ input: string; output: string } | null> {
  const clean = text.trim();
  if (!clean) {
    console.log(`${C.danger}Error: text cannot be empty.${C.reset}`);
    return null;
  }

  const w = termWidth() - 4;
  const origMetrics = analyzeTextMetrics(clean);
  const origDet = detectHumanity(clean);

  drawBox(
    `INPUT (${clean.length} CHARS | ${origMetrics.wordCount} WORDS | PRE-CHECK ${origDet.humanScore}%)`,
    wrapText(clean, w).map(l => `${C.silver}${l}${C.reset}`)
  );

  console.log(`${C.info}› Running ${cfg.provider} (${cfg.model})...${C.reset}`);
  const { humanizedText, detection, elapsedMs } = await executeHumanize(clean, cfg, env);
  const humMetrics = analyzeTextMetrics(humanizedText);

  drawBox(
    `OUTPUT (${humanizedText.length} CHARS | ${humMetrics.wordCount} WORDS | ${elapsedMs}ms)`,
    wrapText(humanizedText, w).map(l => `${C.text}${l}${C.reset}`),
    C.accent
  );

  printDetectorSummary('PRE-CHECK SUMMARY', detection);
  printCharWarningIfShort(humanizedText.length);
  return { input: clean, output: humanizedText };
}

function printHelp(): void {
  drawBox('SKEW COMMANDS', [
    `${C.accent}/help${C.reset}              Show SKEW commands`,
    `${C.accent}/settings${C.reset}          Open settings panel (provider, model, mode, temp)`,
    `${C.accent}/mode <name>${C.reset}       Switch tone (natural, casual, academic, editorial, executive)`,
    `${C.accent}/aggr <level>${C.reset}      Switch rewrite depth (light, medium, aggressive)`,
    `${C.accent}/sample${C.reset}            Run on built-in ~580-char sample text`,
    `${C.accent}/audit [text]${C.reset}      Run local pre-check audit (uses sample if empty)`,
    `${C.accent}/diff${C.reset}              Show word changes from the last rewrite`,
    `${C.accent}/repass${C.reset}            Run another pass on the last output`,
    `${C.accent}/copy${C.reset}              Copy the last output to clipboard`,
    `${C.accent}/file <path>${C.reset}       Humanize text from a .txt or .md file`,
    `${C.accent}/save <path>${C.reset}       Save the last output to a file`,
    `${C.accent}/btw <text>${C.reset}        Run humanization in background while you keep working`,
    `${C.accent}/jobs [id]${C.reset}         List /btw background jobs (or print output by id)`,
    `${C.accent}/bye${C.reset} | ${C.accent}/exit${C.reset}       Quit SKEW`,
  ]);
}

async function openSettingsPanel(rl: any, cfg: CliConfig): Promise<void> {
  while (true) {
    drawBox('SETTINGS', [
      `${C.accent}[1]${C.reset} Provider    : ${C.text}${cfg.provider}${C.reset}  ${C.muted}// cf-ai (Cloudflare Workers AI) or heuristic (offline)${C.reset}`,
      `${C.accent}[2]${C.reset} Model       : ${C.text}${cfg.model}${C.reset}  ${C.muted}// Llama 3.3 70B or Mistral Small 24B${C.reset}`,
      `${C.accent}[3]${C.reset} Mode        : ${C.text}${cfg.mode}${C.reset}  ${C.muted}// Writing tone: natural, casual, academic, editorial, executive${C.reset}`,
      `${C.accent}[4]${C.reset} Aggression  : ${C.text}${cfg.aggression}${C.reset}  ${C.muted}// Rewrite depth: light (minimal), medium (balanced), aggressive (deep)${C.reset}`,
      `${C.accent}[5]${C.reset} Temperature : ${C.text}${cfg.temperature}${C.reset}  ${C.muted}// Sampling randomness (0.2 = conservative, 1.2 = high variation)${C.reset}`,
      `${C.accent}[6]${C.reset} Auto-Refine : ${cfg.autoRefine ? C.accent + 'on' : C.warning + 'off'}${C.reset}  ${C.muted}// Re-runs up to 2 passes if local pre-check flags issues${C.reset}`,
      `${C.muted}[0] Save & Back${C.reset}`,
    ]);

    const sel = (await rl.question(`${C.accent}settings>${C.reset} `)).trim();
    if (!sel || sel === '0' || sel.toLowerCase() === 'q') {
      saveConfig(cfg);
      console.log(`${C.accent}Settings saved.${C.reset}`);
      break;
    }

    if (sel === '1') {
      const p = (await rl.question(`${C.muted}Provider (cf-ai/heuristic) [${cfg.provider}]:${C.reset} `)).trim();
      if (p === 'cf-ai' || p === 'heuristic') {
        cfg.provider = p;
        cfg.model = p === 'cf-ai' ? '@cf/meta/llama-3.3-70b-instruct-fp8-fast' : 'precision-nlp-engine';
      }
    } else if (sel === '2') {
      const m = (await rl.question(`${C.muted}Model [${cfg.model}]:${C.reset} `)).trim();
      if (m) cfg.model = m;
    } else if (sel === '3') {
      const m = (await rl.question(`${C.muted}Mode (natural/casual/academic/editorial/executive) [${cfg.mode}]:${C.reset} `)).trim();
      if (m) cfg.mode = m as HumanizeMode;
    } else if (sel === '4') {
      const a = (await rl.question(`${C.muted}Aggression (light/medium/aggressive) [${cfg.aggression}]:${C.reset} `)).trim();
      if (a) cfg.aggression = a as AggressionLevel;
    } else if (sel === '5') {
      const t = parseFloat((await rl.question(`${C.muted}Temperature (0.2-1.2) [${cfg.temperature}]:${C.reset} `)).trim());
      if (!Number.isNaN(t) && t >= 0.2 && t <= 1.2) cfg.temperature = t;
    } else if (sel === '6') {
      cfg.autoRefine = !cfg.autoRefine;
    }
  }
}

interface ParsedCliArgs {
  cfg: CliConfig;
  sample: boolean;
  textArg: string;
  detectOnly: boolean;
  csvPath: string;
  csvOutPath: string;
  csvCol: string;
  csvReplace: boolean;
  csvBatchSize: number;
  csvNoMeta: boolean;
}

function parseArgs(argv: string[], baseCfg: CliConfig, env: Record<string, string>): ParsedCliArgs {
  const cfg: CliConfig = { ...baseCfg };
  let sample = false;
  let textArg = '';
  let detectOnly = false;
  let csvPath = '';
  let csvOutPath = '';
  let csvCol = '';
  let csvReplace = false;
  let csvBatchSize = 0;
  let csvNoMeta = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--sample') sample = true;
    else if (a === '--detect') detectOnly = true;
    else if (a === '--no-refine') cfg.autoRefine = false;
    else if (a === '--provider' && argv[i + 1]) cfg.provider = argv[++i];
    else if (a === '--model' && argv[i + 1]) cfg.model = argv[++i];
    else if (a === '--mode' && argv[i + 1]) cfg.mode = argv[++i] as HumanizeMode;
    else if (a === '--aggression' && argv[i + 1]) cfg.aggression = argv[++i] as AggressionLevel;
    else if (a === '--temp' && argv[i + 1]) cfg.temperature = parseFloat(argv[++i]) || cfg.temperature;
    else if (a === '--text' && argv[i + 1]) textArg = argv[++i];
    else if (a === '--csv' && argv[i + 1]) csvPath = argv[++i];
    else if (a === '--out' && argv[i + 1]) csvOutPath = argv[++i];
    else if (a === '--col' && argv[i + 1]) csvCol = argv[++i];
    else if (a === '--replace') csvReplace = true;
    else if (a === '--batch-size' && argv[i + 1]) csvBatchSize = parseInt(argv[++i], 10) || 0;
    else if (a === '--no-meta') csvNoMeta = true;
  }

  if (cfg.provider === 'heuristic' && cfg.model === 'gemma2:9b') {
    cfg.model = 'precision-nlp-engine';
  }
  if (cfg.provider === 'cf-ai' && cfg.model === 'gemma2:9b') {
    cfg.model = env.CLOUDFLARE_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  }

  return { cfg, sample, textArg, detectOnly, csvPath, csvOutPath, csvCol, csvReplace, csvBatchSize, csvNoMeta };
}

const SLASH_COMMANDS: Array<{ cmd: string; desc: string; takesArg?: boolean }> = [
  { cmd: '/help', desc: 'Show SKEW commands' },
  { cmd: '/settings', desc: 'Open settings panel' },
  { cmd: '/mode', desc: 'Switch tone (natural/casual/academic/editorial/executive)', takesArg: true },
  { cmd: '/aggr', desc: 'Switch depth (light/medium/aggressive)', takesArg: true },
  { cmd: '/sample', desc: 'Run on ~580-char sample text' },
  { cmd: '/audit', desc: 'Run local pre-check audit', takesArg: true },
  { cmd: '/diff', desc: 'Show word diff of last rewrite' },
  { cmd: '/repass', desc: 'Run another pass on last output' },
  { cmd: '/copy', desc: 'Copy last output to clipboard' },
  { cmd: '/file', desc: 'Humanize text from a file', takesArg: true },
  { cmd: '/save', desc: 'Save last output to a file', takesArg: true },
  { cmd: '/btw', desc: 'Run humanization in background', takesArg: true },
  { cmd: '/jobs', desc: 'List or inspect /btw jobs', takesArg: true },
  { cmd: '/bye', desc: 'Quit SKEW' },
  { cmd: '/exit', desc: 'Quit SKEW' },
];

function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;]*m/g, '');
}

async function promptWithSuggestions(
  rl: any,
  promptLabel: string,
  history: string[]
): Promise<string> {
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    return (await rl.question(promptLabel)).trim();
  }

  // Pause readline while handling raw keypresses for live slash-command hints
  rl.pause();
  emitKeypressEvents(input);
  input.setRawMode(true);
  input.resume();

  return new Promise<string>((resolve) => {
    let buf = '';
    let cursor = 0;
    let selectedIdx = 0;
    let histIdx = history.length;
    let drawnHintLines = 0;
    const promptLen = stripAnsi(promptLabel).length;

    const getMatches = () => {
      if (!buf.startsWith('/') || buf.includes(' ')) return [];
      const q = buf.toLowerCase();
      return SLASH_COMMANDS.filter(c => c.cmd.startsWith(q));
    };

    const clearHints = () => {
      if (drawnHintLines > 0) {
        for (let i = 0; i < drawnHintLines; i++) {
          output.write('\n\x1b[2K');
        }
        output.write(`\x1b[${drawnHintLines}A`);
        drawnHintLines = 0;
      }
    };

    const render = () => {
      clearHints();
      const matches = getMatches();
      if (selectedIdx >= matches.length) selectedIdx = Math.max(0, matches.length - 1);

      const ghost = (matches.length > 0 && cursor === buf.length)
        ? `${C.muted}${matches[selectedIdx].cmd.slice(buf.length)}${C.reset}`
        : '';

      output.write(`\r\x1b[2K${promptLabel}${buf}${ghost}`);

      if (matches.length > 0) {
        const shown = matches.slice(0, 6);
        for (let i = 0; i < shown.length; i++) {
          const item = shown[i];
          const isSel = i === selectedIdx;
          const prefix = item.cmd.slice(0, buf.length);
          const rest = item.cmd.slice(buf.length);
          const pointer = isSel ? `${C.accent}›${C.reset}` : ' ';
          const cmdFormatted = isSel
            ? `${C.accent}${C.bold}\x1b[4m${prefix}\x1b[24m${rest}${C.reset}`
            : `${C.silver}\x1b[4m${prefix}\x1b[24m${C.muted}${rest}${C.reset}`;
          const pad = ' '.repeat(Math.max(1, 13 - item.cmd.length));
          const hintTab = isSel ? `  ${C.dim}[Tab]${C.reset}` : '';
          output.write(`\n\x1b[2K  ${pointer} ${cmdFormatted}${pad}${C.muted}${item.desc}${C.reset}${hintTab}`);
        }
        drawnHintLines = shown.length;
        output.write(`\x1b[${drawnHintLines}A`);
      }

      const targetCol = promptLen + cursor;
      output.write(targetCol > 0 ? `\r\x1b[${targetCol}C` : '\r');
    };

    const cleanup = (result: string) => {
      clearHints();
      output.write('\n');
      input.removeListener('keypress', onKeypress);
      input.setRawMode(false);
      rl.resume();
      resolve(result);
    };

    const onKeypress = (str: string, key: any) => {
      if (!key) return;

      if (key.ctrl && key.name === 'c') {
        cleanup('/exit');
        return;
      }

      if (key.name === 'return' || key.name === 'enter') {
        cleanup(buf.trim());
        return;
      }

      if (key.name === 'tab') {
        const matches = getMatches();
        if (matches.length > 0) {
          const chosen = matches[selectedIdx];
          buf = chosen.takesArg ? `${chosen.cmd} ` : chosen.cmd;
          cursor = buf.length;
          selectedIdx = 0;
          render();
        }
        return;
      }

      if (key.name === 'up') {
        const matches = getMatches();
        if (matches.length > 0) {
          selectedIdx = (selectedIdx - 1 + Math.min(6, matches.length)) % Math.min(6, matches.length);
          render();
        } else if (histIdx > 0) {
          histIdx--;
          buf = history[histIdx] || '';
          cursor = buf.length;
          render();
        }
        return;
      }

      if (key.name === 'down') {
        const matches = getMatches();
        if (matches.length > 0) {
          selectedIdx = (selectedIdx + 1) % Math.min(6, matches.length);
          render();
        } else if (histIdx < history.length) {
          histIdx++;
          buf = histIdx === history.length ? '' : (history[histIdx] || '');
          cursor = buf.length;
          render();
        }
        return;
      }

      if (key.name === 'left') {
        if (cursor > 0) {
          cursor--;
          render();
        }
        return;
      }

      if (key.name === 'right') {
        if (cursor < buf.length) {
          cursor++;
          render();
        }
        return;
      }

      if (key.name === 'backspace') {
        if (cursor > 0) {
          buf = buf.slice(0, cursor - 1) + buf.slice(cursor);
          cursor--;
          selectedIdx = 0;
          render();
        }
        return;
      }

      if (key.name === 'delete') {
        if (cursor < buf.length) {
          buf = buf.slice(0, cursor) + buf.slice(cursor + 1);
          selectedIdx = 0;
          render();
        }
        return;
      }

      if (key.name === 'escape') {
        if (buf.startsWith('/')) {
          buf = '';
          cursor = 0;
          selectedIdx = 0;
          render();
        }
        return;
      }

      if (str && !key.ctrl && !key.meta) {
        const sanitized = str.replace(/\r?\n/g, ' ');
        buf = buf.slice(0, cursor) + sanitized + buf.slice(cursor);
        cursor += sanitized.length;
        selectedIdx = 0;
        render();
      }
    };

    input.on('keypress', onKeypress);
    render();
  });
}

async function interactiveLoop(cfg: CliConfig, env: Record<string, string>): Promise<void> {
  const rl = readline.createInterface({ input, output });
  const jobs: BgJob[] = [];
  const history: string[] = [];
  let nextJobId = 1;
  let lastInput = '';
  let lastOutput = '';

  printHeader(cfg, 0);

  try {
    while (true) {
      const runningCount = jobs.filter(j => j.status === 'running').length;
      const promptPrefix = runningCount > 0
        ? `${C.accent}skew${C.info}[bg:${runningCount}]${C.accent}>${C.reset} `
        : `${C.accent}skew>${C.reset} `;

      const line = await promptWithSuggestions(rl, promptPrefix, history);
      if (!line) continue;
      history.push(line);

      const lower = line.toLowerCase();

      if (lower === '/exit' || lower === '/quit' || lower === '/bye' || lower === '/byebye') {
        break;
      }

      if (lower === '/help' || lower === '?') {
        printHelp();
        continue;
      }

      if (lower === '/settings' || lower === '/config') {
        await openSettingsPanel(rl, cfg);
        printHeader(cfg, jobs.filter(j => j.status === 'running').length);
        continue;
      }

      if (lower.startsWith('/mode ')) {
        const m = line.slice(6).trim().toLowerCase();
        if (['natural', 'casual', 'academic', 'editorial', 'executive'].includes(m)) {
          cfg.mode = m as HumanizeMode;
          saveConfig(cfg);
          console.log(`${C.accent}Mode set to ${cfg.mode}.${C.reset}`);
        } else {
          console.log(`${C.danger}Invalid mode. Choose: natural, casual, academic, editorial, executive.${C.reset}`);
        }
        continue;
      }

      if (lower.startsWith('/aggr ')) {
        const a = line.slice(6).trim().toLowerCase();
        if (['light', 'medium', 'aggressive'].includes(a)) {
          cfg.aggression = a as AggressionLevel;
          saveConfig(cfg);
          console.log(`${C.accent}Aggression set to ${cfg.aggression}.${C.reset}`);
        } else {
          console.log(`${C.danger}Invalid level. Choose: light, medium, aggressive.${C.reset}`);
        }
        continue;
      }

      if (lower === '/diff') {
        if (!lastOutput) {
          console.log(`${C.muted}No rewrite yet. Humanize some text first.${C.reset}`);
        } else {
          printWordDiff(lastInput, lastOutput);
        }
        continue;
      }

      if (lower === '/copy') {
        if (!lastOutput) {
          console.log(`${C.muted}Nothing to copy yet.${C.reset}`);
        } else if (copyToClipboard(lastOutput)) {
          console.log(`${C.accent}Copied last output to clipboard (${lastOutput.length} chars).${C.reset}`);
        } else {
          console.log(`${C.danger}Clipboard utility not found (wl-copy/xclip/xsel/pbcopy).${C.reset}`);
        }
        continue;
      }

      if (lower === '/repass') {
        if (!lastOutput) {
          console.log(`${C.muted}No output to re-pass yet.${C.reset}`);
        } else {
          try {
            const res = await runHumanize(lastOutput, cfg, env);
            if (res) { lastInput = res.input; lastOutput = res.output; }
          } catch (e: any) {
            console.log(`${C.danger}Error: ${e.message}${C.reset}`);
          }
        }
        continue;
      }

      if (lower.startsWith('/file ')) {
        const filePath = path.resolve(line.slice(6).trim());
        if (!fs.existsSync(filePath)) {
          console.log(`${C.danger}File not found: ${filePath}${C.reset}`);
        } else {
          try {
            const content = fs.readFileSync(filePath, 'utf8');
            const res = await runHumanize(content, cfg, env);
            if (res) { lastInput = res.input; lastOutput = res.output; }
          } catch (e: any) {
            console.log(`${C.danger}Error: ${e.message}${C.reset}`);
          }
        }
        continue;
      }

      if (lower.startsWith('/save ')) {
        const outPath = path.resolve(line.slice(6).trim());
        if (!lastOutput) {
          console.log(`${C.muted}Nothing to save yet.${C.reset}`);
        } else {
          fs.writeFileSync(outPath, lastOutput, 'utf8');
          console.log(`${C.accent}Saved output to ${outPath}.${C.reset}`);
        }
        continue;
      }

      if (lower === '/sample') {
        try {
          const res = await runHumanize(SAMPLE_600_EN, cfg, env);
          if (res) { lastInput = res.input; lastOutput = res.output; }
        } catch (e: any) {
          console.log(`${C.danger}Error: ${e.message}${C.reset}`);
        }
        continue;
      }

      if (lower === '/audit' || lower.startsWith('/audit ')) {
        const target = line.slice(6).trim() || SAMPLE_600_EN;
        const det = env.HF_TOKEN ? await detectHumanityHybrid(target, env.HF_TOKEN) : detectHumanity(target);
        printDetectorSummary('LOCAL PRE-CHECK AUDIT', det);
        printCharWarningIfShort(target.length);
        continue;
      }

      if (lower === '/jobs' || lower.startsWith('/jobs ')) {
        const arg = line.slice(5).trim();
        if (arg) {
          const id = parseInt(arg, 10);
          const job = jobs.find(j => j.id === id);
          if (!job) {
            console.log(`${C.danger}Job #${arg} not found.${C.reset}`);
          } else if (job.status === 'running') {
            console.log(`${C.info}Job #${job.id} is still running...${C.reset}`);
          } else if (job.status === 'error') {
            console.log(`${C.danger}Job #${job.id} failed: ${job.error}${C.reset}`);
          } else if (job.output) {
            const w = termWidth() - 4;
            drawBox(`BG JOB #${job.id} OUTPUT (${job.elapsedMs}ms)`, wrapText(job.output, w).map(l => `${C.text}${l}${C.reset}`), C.accent);
            if (job.detection) printDetectorSummary(`BG JOB #${job.id} PRE-CHECK`, job.detection);
          }
        } else if (jobs.length === 0) {
          console.log(`${C.muted}No background jobs yet. Use /btw <text> to start one.${C.reset}`);
        } else {
          const rows = jobs.map(j => {
            const st = j.status === 'running' ? `${C.info}RUNNING${C.reset}`
              : j.status === 'done' ? `${C.accent}DONE (${j.detection?.humanScore ?? '--'}% | ${j.elapsedMs}ms)${C.reset}`
              : `${C.danger}ERROR${C.reset}`;
            return `#${j.id}  ${st}  ${C.muted}"${j.inputPreview}"${C.reset}`;
          });
          drawBox('BACKGROUND JOBS (/btw)', rows);
        }
        continue;
      }

      if (lower === '/btw' || lower.startsWith('/btw ')) {
        const bgText = line.slice(4).trim() || SAMPLE_600_EN;
        const job: BgJob = {
          id: nextJobId++,
          status: 'running',
          inputPreview: bgText.length > 36 ? bgText.slice(0, 36) + '...' : bgText,
          startedAt: Date.now(),
        };
        jobs.push(job);
        const cfgSnapshot: CliConfig = { ...cfg };

        console.log(`${C.info}› [bg #${job.id}] Started in background (${cfgSnapshot.provider}/${cfgSnapshot.model}). You can keep working.${C.reset}`);

        executeHumanize(bgText, cfgSnapshot, env)
          .then((res) => {
            job.status = 'done';
            job.output = res.humanizedText;
            job.detection = res.detection;
            job.elapsedMs = res.elapsedMs;
            console.log(`\n${C.accent}✓ [bg #${job.id}] Done (${res.detection.humanScore}% human, ${res.elapsedMs}ms). Run ${C.bold}/jobs ${job.id}${C.reset}${C.accent} to view.${C.reset}`);
          })
          .catch((err: any) => {
            job.status = 'error';
            job.error = err.message || 'Unknown error';
            console.log(`\n${C.danger}✗ [bg #${job.id}] Error: ${job.error}${C.reset}`);
          });
        continue;
      }

      // Default: treat plain input as text to humanize
      try {
        await runHumanize(line, cfg, env);
      } catch (e: any) {
        console.log(`${C.danger}Error: ${e.message}${C.reset}`);
      }
    }
  } finally {
    rl.close();
  }
}

async function runCsvCli(args: ParsedCliArgs, env: Record<string, string>): Promise<void> {
  const resolvedIn = path.resolve(process.cwd(), args.csvPath);
  if (!fs.existsSync(resolvedIn)) {
    throw new Error(`CSV file not found: ${resolvedIn}`);
  }
  const rawCsv = fs.readFileSync(resolvedIn, 'utf8');
  const parsed = parseCsv(rawCsv);
  if (parsed.headers.length === 0 || parsed.rows.length === 0) {
    throw new Error('CSV file has no data rows.');
  }

  let textColIndex = -1;
  if (args.csvCol) {
    textColIndex = parsed.headers.findIndex(h => h.toLowerCase() === args.csvCol.trim().toLowerCase());
    if (textColIndex < 0) {
      throw new Error(`Column "${args.csvCol}" not found. Available columns: ${parsed.headers.join(', ')}`);
    }
  } else {
    textColIndex = guessTextColumn(parsed.headers, parsed.rows);
  }

  const defaultBatch = args.cfg.provider === 'cf-ai' ? 4 : 10;
  const maxBatch = args.cfg.provider === 'cf-ai' ? 6 : 25;
  const batchSize = Math.min(maxBatch, Math.max(1, args.csvBatchSize || defaultBatch));
  const totalRows = parsed.rows.length;
  const totalBatches = Math.ceil(totalRows / batchSize);

  const ext = path.extname(resolvedIn);
  const base = ext ? resolvedIn.slice(0, -ext.length) : resolvedIn;
  const resolvedOut = args.csvOutPath ? path.resolve(process.cwd(), args.csvOutPath) : `${base}_skew.csv`;

  printHeader(args.cfg);
  console.log(`${C.info}› CSV Import:${C.reset} ${totalRows} rows | delimiter "${parsed.delimiter}" | text column "${parsed.headers[textColIndex]}" | ${totalBatches} batches of ${batchSize}`);

  const results: CsvRowResult[] = [];
  let itCount = 0;
  let enCount = 0;
  let skipped = 0;
  let errors = 0;
  const startedAt = Date.now();

  for (let b = 0; b < totalBatches; b++) {
    const start = b * batchSize;
    const end = Math.min(totalRows, start + batchSize);
    for (let idx = start; idx < end; idx++) {
      const rawText = parsed.rows[idx][textColIndex] ?? '';
      const trimmed = rawText.trim();
      if (!trimmed) {
        skipped++;
        results.push({ index: idx, lang: null, humanizedText: rawText, originalScore: null, humanScore: null, skipped: true });
        continue;
      }
      try {
        const lang = detectLanguage(trimmed);
        if (lang === 'it') itCount++;
        else enCount++;

        const origDet = detectHumanity(trimmed);
        const payload = {
          text: trimmed,
          provider: args.cfg.provider,
          model: args.cfg.model,
          mode: args.cfg.mode,
          aggression: args.cfg.aggression,
          temperature: args.cfg.temperature,
        };
        let humanizedText = '';
        let outDet = origDet;
        if (args.cfg.autoRefine && args.cfg.provider === 'cf-ai') {
          const r = await autoRefineHumanize(payload, env);
          humanizedText = r.humanizedText;
          outDet = r.finalDetection;
        } else {
          humanizedText = await processHumanizeRequest(payload, env);
          outDet = detectHumanity(humanizedText);
        }
        results.push({
          index: idx,
          lang,
          humanizedText,
          originalScore: origDet.humanScore,
          humanScore: outDet.humanScore,
          skipped: false,
        });
      } catch (err: any) {
        errors++;
        results.push({
          index: idx,
          lang: null,
          humanizedText: rawText,
          originalScore: null,
          humanScore: null,
          skipped: false,
          error: err?.message || 'Error',
        });
      }
    }
    console.log(`${C.muted}  [batch ${b + 1}/${totalBatches}] ${end}/${totalRows} rows | IT: ${itCount} | EN: ${enCount} | skipped: ${skipped}${errors ? ` | errors: ${errors}` : ''}${C.reset}`);
  }

  const built = buildOutputCsv(parsed, results, {
    textColIndex,
    writeMode: args.csvReplace ? 'replace' : 'append',
    includeMeta: !args.csvNoMeta,
  });
  fs.writeFileSync(resolvedOut, (parsed.hasBom ? '\uFEFF' : '') + built.csv, 'utf8');
  const elapsedMs = Date.now() - startedAt;
  console.log(`${C.accent}✓ CSV exported:${C.reset} ${resolvedOut} (${built.headers.length} columns preserved/added, ${built.rows.length} rows, ${elapsedMs}ms)`);
}

async function main(): Promise<void> {
  const env = loadEnvFile();
  const baseCfg = loadSavedConfig(env);
  const args = parseArgs(process.argv.slice(2), baseCfg, env);
  const { cfg, sample, textArg, detectOnly } = args;

  if (args.csvPath) {
    await runCsvCli(args, env);
    return;
  }

  if (detectOnly) {
    printHeader(cfg);
    const det = env.HF_TOKEN ? await detectHumanityHybrid(textArg || SAMPLE_600_EN, env.HF_TOKEN) : detectHumanity(textArg || SAMPLE_600_EN);
    printDetectorSummary('LOCAL PRE-CHECK AUDIT', det);
    return;
  }

  if (sample || textArg) {
    printHeader(cfg);
    await runHumanize(textArg || SAMPLE_600_EN, cfg, env);
    return;
  }

  await interactiveLoop(cfg, env);
}

main().catch((err) => {
  console.error(`${C.danger}Fatal:${C.reset} ${err.message}`);
  process.exit(1);
});
