/**
 * SKEW // Terminal Edition
 * Minimalist squared-monospace CLI inspired by the SKEW web dashboard.
 */

// @ts-ignore - Node built-ins (tsconfig targets Cloudflare Workers types)
import * as fs from 'node:fs';
// @ts-ignore
import * as path from 'node:path';
// @ts-ignore
import * as readline from 'node:readline/promises';
// @ts-ignore
import { stdin as input, stdout as output } from 'node:process';
declare const process: any;
import { autoRefineHumanize, processHumanizeRequest, HumanizeMode, AggressionLevel } from './humanizer';
import { analyzeTextMetrics } from './metrics';
import { detectHumanity, DetailedDetectorResult } from './detector';

// Truecolor ANSI palette matching src/ui.ts (--bg #0c0d12, --accent #10b981, --text #f1f3f9, --muted #81889c)
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  accent: '\x1b[38;2;16;185;129m',
  accentBg: '\x1b[48;2;16;185;129m\x1b[38;2;0;0;0m',
  text: '\x1b[38;2;241;243;249m',
  silver: '\x1b[38;2;203;213;225m',
  muted: '\x1b[38;2;129;136;156m',
  border: '\x1b[38;2;59;63;84m',
  danger: '\x1b[38;2;239;68;68m',
  warning: '\x1b[38;2;245;158;11m',
  info: '\x1b[38;2;56;189;248m',
};

// ~600-character AI-generated Italian test sample
export const SAMPLE_600_IT =
  "È fondamentale sottolineare che, nel panorama attuale della trasformazione digitale, l'intelligenza artificiale svolge un ruolo cruciale per le aziende moderne. Inoltre, questa tecnologia rappresenta una sfida costante ma apre la strada a nuove opportunità, permettendo di ottimizzare i processi operativi e garantendo risultati più rapidi. Tuttavia, non si tratta solo di adottare strumenti avanzati, ma anche di sviluppare una visione strategica chiara. In conclusione, vale la pena notare che un approccio equilibrato e lungimirante è essenziale per navigare le complessità del futuro.";

interface CliConfig {
  provider: string;
  model: string;
  mode: HumanizeMode;
  aggression: AggressionLevel;
  temperature: number;
  autoRefine: boolean;
  ollamaBaseUrl: string;
}

function loadEnvFile(): Record<string, string> {
  const envVars: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === 'string') envVars[k] = v;
  }
  const envPath = path.resolve(process.cwd(), '.env');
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
  return envVars;
}

function termWidth(): number {
  return Math.min(96, Math.max(64, process.stdout.columns || 84));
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
    // Strip ANSI codes when measuring visible length
    const visibleLen = rawLine.replace(/\x1b\[[0-9;]*m/g, '').length;
    const pad = Math.max(0, inner - visibleLen);
    console.log(`${accentColor}│${C.reset} ${rawLine}${' '.repeat(pad)} ${accentColor}│${C.reset}`);
  }
  console.log(`${accentColor}└${'─'.repeat(w - 2)}┘${C.reset}`);
}

function progressBar(percent: number, width = 22, color = C.accent): string {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const filled = Math.round((clamped / 100) * width);
  return `${color}${'█'.repeat(filled)}${C.border}${'░'.repeat(width - filled)}${C.reset} ${C.bold}${clamped}%${C.reset}`;
}

function printHeader(cfg: CliConfig): void {
  const pill = `${cfg.provider.toUpperCase()} (${cfg.model})`;
  drawBox('SKEW // TERMINAL EDITION', [
    `${C.accentBg} SKEW ${C.reset}  ${C.text}${C.bold}AI TEXT HUMANIZER${C.reset}  ${C.muted}//${C.reset}  ${C.accent}${pill}${C.reset}`,
    `${C.muted}MODE:${C.reset} ${C.text}${cfg.mode}${C.reset}  ${C.muted}|  AGGRESSION:${C.reset} ${C.text}${cfg.aggression}${C.reset}  ${C.muted}|  TEMP:${C.reset} ${C.text}${cfg.temperature}${C.reset}  ${C.muted}|  AUTO-REFINE:${C.reset} ${cfg.autoRefine ? C.accent + 'ON' : C.warning + 'OFF'}${C.reset}`,
  ]);
}

function printDetectorSummary(label: string, det: DetailedDetectorResult): void {
  const scoreColor = det.humanScore >= 75 ? C.accent : det.humanScore >= 50 ? C.warning : C.danger;
  const lines: string[] = [
    `${C.muted}NATURALEZZA (PRE-CHECK LOCALE):${C.reset} ${progressBar(det.humanScore, 20, scoreColor)}  ${scoreColor}${det.verdict}${C.reset}`,
    `${C.muted}RITMO (BURSTINESS):${C.reset} ${C.text}${det.burstinessScore}%${C.reset}   ${C.muted}|  LESSICO (TTR):${C.reset} ${C.text}${det.lexicalDiversity}%${C.reset}   ${C.muted}|  ENTROPIA:${C.reset} ${C.text}${det.perplexityScore}%${C.reset}`,
  ];
  if (det.clichesDetected.length > 0) {
    lines.push(`${C.danger}CLICHÉ RILEVATI:${C.reset} ${C.silver}${det.clichesDetected.slice(0, 6).join(', ')}${C.reset}`);
  } else {
    lines.push(`${C.accent}CLICHÉ RILEVATI:${C.reset} ${C.muted}Nessuno${C.reset}`);
  }
  if (det.sentences.length > 0) {
    lines.push(`${C.muted}MAPPA FRASI:${C.reset}`);
    for (let i = 0; i < det.sentences.length; i++) {
      const s = det.sentences[i];
      const sc = s.classification === 'human' ? C.accent : s.classification === 'mixed' ? C.warning : C.danger;
      const preview = s.text.length > termWidth() - 20 ? s.text.slice(0, termWidth() - 23) + '...' : s.text;
      lines.push(`  ${sc}[${s.aiProbability}% IA]${C.reset} ${C.silver}${preview}${C.reset}`);
    }
  }
  drawBox(label, lines);
}

async function runHumanize(text: string, cfg: CliConfig, env: Record<string, string>): Promise<void> {
  const clean = text.trim();
  if (!clean) {
    console.log(`${C.danger}Errore: testo vuoto.${C.reset}`);
    return;
  }

  const w = termWidth() - 4;
  const origMetrics = analyzeTextMetrics(clean);
  const origDet = detectHumanity(clean);

  drawBox(`INPUT (${clean.length} CHARS | ${origMetrics.wordCount} WORDS | PRE-CHECK ${origDet.humanScore}%)`,
    wrapText(clean, w).map(l => `${C.silver}${l}${C.reset}`)
  );

  console.log(`${C.info}› Elaborazione con ${cfg.provider} (${cfg.model})...${C.reset}`);
  const t0 = Date.now();

  const payload = {
    text: clean,
    provider: cfg.provider,
    model: cfg.model,
    ollamaBaseUrl: cfg.ollamaBaseUrl,
    mode: cfg.mode,
    aggression: cfg.aggression,
    temperature: cfg.temperature,
    autoRefine: cfg.autoRefine,
  };

  let humanizedText = '';
  let finalDet: DetailedDetectorResult;

  if (cfg.autoRefine && cfg.provider !== 'heuristic') {
    const res = await autoRefineHumanize(payload, env);
    humanizedText = res.humanizedText;
    finalDet = res.finalDetection;
  } else {
    humanizedText = await processHumanizeRequest(payload, env);
    finalDet = detectHumanity(humanizedText);
  }

  const elapsed = Date.now() - t0;
  const humMetrics = analyzeTextMetrics(humanizedText);

  drawBox(
    `HUMANIZED OUTPUT (${humanizedText.length} CHARS | ${humMetrics.wordCount} WORDS | ${elapsed}ms)`,
    wrapText(humanizedText, w).map(l => `${C.text}${l}${C.reset}`),
    C.accent
  );

  printDetectorSummary('LOCAL PRE-CHECK & METRICS', finalDet);
}

function parseArgs(argv: string[], env: Record<string, string>): { cfg: CliConfig; sample: boolean; textArg: string; detectOnly: boolean } {
  const cfg: CliConfig = {
    provider: 'ollama',
    model: 'gemma2:9b',
    mode: 'natural',
    aggression: 'medium',
    temperature: 0.82,
    autoRefine: true,
    ollamaBaseUrl: env.OLLAMA_BASE_URL || 'http://localhost:11434',
  };
  let sample = false;
  let textArg = '';
  let detectOnly = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--sample') sample = true;
    else if (a === '--detect') detectOnly = true;
    else if (a === '--no-refine') cfg.autoRefine = false;
    else if (a === '--provider' && argv[i + 1]) cfg.provider = argv[++i];
    else if (a === '--model' && argv[i + 1]) cfg.model = argv[++i];
    else if (a === '--mode' && argv[i + 1]) cfg.mode = argv[++i] as HumanizeMode;
    else if (a === '--aggression' && argv[i + 1]) cfg.aggression = argv[++i] as AggressionLevel;
    else if (a === '--temp' && argv[i + 1]) cfg.temperature = parseFloat(argv[++i]) || 0.82;
    else if (a === '--text' && argv[i + 1]) textArg = argv[++i];
  }

  if (cfg.provider === 'heuristic' && cfg.model === 'gemma2:9b') {
    cfg.model = 'precision-nlp-engine';
  }
  if (cfg.provider === 'cf-ai' && cfg.model === 'gemma2:9b') {
    cfg.model = env.CLOUDFLARE_MODEL || '@cf/mistralai/mistral-small-3.1-24b-instruct';
  }

  return { cfg, sample, textArg, detectOnly };
}

async function interactiveLoop(cfg: CliConfig, env: Record<string, string>): Promise<void> {
  const rl = readline.createInterface({ input, output });
  try {
    while (true) {
      console.log('');
      printHeader(cfg);
      drawBox('MENU', [
        `${C.accent}[1]${C.reset} Umanizza testo manuale`,
        `${C.accent}[2]${C.reset} Testa con testo demo (~600 caratteri)`,
        `${C.accent}[3]${C.reset} Cambia Engine / Modello`,
        `${C.accent}[4]${C.reset} Cambia Stile / Aggressività`,
        `${C.accent}[5]${C.reset} Pre-Check Detector su un testo`,
        `${C.muted}[0] Esci${C.reset}`,
      ]);

      const choice = (await rl.question(`${C.accent}skew>${C.reset} `)).trim();
      if (choice === '0' || choice.toLowerCase() === 'q') break;

      if (choice === '1') {
        const txt = await rl.question(`${C.muted}Incolla il testo (una riga) e premi Invio:${C.reset}\n> `);
        try { await runHumanize(txt, cfg, env); } catch (e: any) { console.log(`${C.danger}Errore: ${e.message}${C.reset}`); }
      } else if (choice === '2') {
        try { await runHumanize(SAMPLE_600_IT, cfg, env); } catch (e: any) { console.log(`${C.danger}Errore: ${e.message}${C.reset}`); }
      } else if (choice === '3') {
        const p = (await rl.question(`${C.muted}Provider (ollama / heuristic / cf-ai / groq / gemini / openrouter) [${cfg.provider}]:${C.reset} `)).trim();
        if (p) cfg.provider = p;
        const defaultM = cfg.provider === 'ollama' ? 'gemma2:9b'
          : cfg.provider === 'heuristic' ? 'precision-nlp-engine'
          : cfg.provider === 'cf-ai' ? '@cf/mistralai/mistral-small-3.1-24b-instruct'
          : cfg.model;
        const m = (await rl.question(`${C.muted}Modello [${defaultM}]:${C.reset} `)).trim();
        cfg.model = m || defaultM;
      } else if (choice === '4') {
        const mode = (await rl.question(`${C.muted}Stile (natural / casual / academic / editorial / executive) [${cfg.mode}]:${C.reset} `)).trim();
        if (mode) cfg.mode = mode as HumanizeMode;
        const aggr = (await rl.question(`${C.muted}Aggressività (light / medium / aggressive) [${cfg.aggression}]:${C.reset} `)).trim();
        if (aggr) cfg.aggression = aggr as AggressionLevel;
      } else if (choice === '5') {
        const txt = (await rl.question(`${C.muted}Testo da analizzare (Invio per demo 600 char):${C.reset}\n> `)).trim() || SAMPLE_600_IT;
        printDetectorSummary('LOCAL PRE-CHECK AUDIT', detectHumanity(txt));
      }
    }
  } finally {
    rl.close();
  }
}

async function main(): Promise<void> {
  const env = loadEnvFile();
  const { cfg, sample, textArg, detectOnly } = parseArgs(process.argv.slice(2), env);

  if (detectOnly) {
    printHeader(cfg);
    printDetectorSummary('LOCAL PRE-CHECK AUDIT', detectHumanity(textArg || SAMPLE_600_IT));
    return;
  }

  if (sample || textArg) {
    printHeader(cfg);
    await runHumanize(textArg || SAMPLE_600_IT, cfg, env);
    return;
  }

  await interactiveLoop(cfg, env);
}

main().catch((err) => {
  console.error(`${C.danger}Fatal:${C.reset} ${err.message}`);
  process.exit(1);
});
