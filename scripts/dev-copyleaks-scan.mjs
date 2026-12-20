#!/usr/bin/env node
/**
 * SKEW Dev Helper - Humanize locally with Heuristic and optionally scan via
 * official Copyleaks Writer Detector REST API v2.
 *
 * Usage:
 *   npm run dev:scan -- --file essay.txt [--mode natural] [--aggression medium] [--sandbox] [--sensitivity 2]
 *   cat essay.txt | npm run dev:scan
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadDevVars() {
  const vars = {};
  const devVarsPath = path.join(ROOT, '.dev.vars');
  if (!fs.existsSync(devVarsPath)) return vars;
  const lines = fs.readFileSync(devVarsPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function parseArgs(argv) {
  const opts = {
    file: '',
    mode: 'natural',
    aggression: 'medium',
    sandbox: false,
    sensitivity: 2,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file' && argv[i + 1]) opts.file = argv[++i];
    else if (a === '--mode' && argv[i + 1]) opts.mode = argv[++i];
    else if (a === '--aggression' && argv[i + 1]) opts.aggression = argv[++i];
    else if (a === '--sensitivity' && argv[i + 1]) opts.sensitivity = Number(argv[++i]);
    else if (a === '--sandbox') opts.sandbox = true;
  }
  return opts;
}

async function readInput(file) {
  if (file) return fs.readFileSync(path.resolve(process.cwd(), file), 'utf8').trim();
  if (process.stdin.isTTY) {
    throw new Error('Provide --file <path> or pipe text via stdin.');
  }
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').trim();
}

async function bundleTempModule(entryRel, outName) {
  const tmpFile = path.join(os.tmpdir(), outName);
  await esbuild.build({
    entryPoints: [path.join(ROOT, entryRel)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: tmpFile,
  });
  return import(pathToFileURL(tmpFile).href + '?t=' + Date.now());
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const input = await readInput(opts.file);
  if (!input) throw new Error('Input text is empty.');

  const devVars = loadDevVars();
  const email = process.env.COPYLEAKS_EMAIL || devVars.COPYLEAKS_EMAIL || '';
  const apiKey = process.env.COPYLEAKS_API_KEY || devVars.COPYLEAKS_API_KEY || '';
  const sensitivity = opts.sensitivity === 1 || opts.sensitivity === 3 ? opts.sensitivity : 2;

  const { localPrecisionHumanize } = await bundleTempModule('src/localEngine.ts', 'skew_dev_localEngine.mjs');
  const { scanWithCopyleaks } = await bundleTempModule('src/copyleaks.ts', 'skew_dev_copyleaks.mjs');

  const t0 = performance.now();
  const humanized = localPrecisionHumanize(input, {
    mode: opts.mode,
    aggression: opts.aggression,
    seed: Date.now(),
  });
  const ms = Math.round(performance.now() - t0);

  console.log(`=== HUMANIZED (${opts.mode} / ${opts.aggression} / ${ms}ms) ===`);
  console.log(humanized);
  console.log('');

  if (!email || !apiKey) {
    console.log('=== COPYLEAKS SKIPPED ===');
    console.log('Missing COPYLEAKS_EMAIL / COPYLEAKS_API_KEY.');
    console.log('Copy .dev.vars.example to .dev.vars and add your official credentials from https://api.copyleaks.com.');
    return;
  }

  console.log(`=== SCANNING ON COPYLEAKS (${opts.sandbox ? 'SANDBOX' : 'LIVE'}, sens ${sensitivity}/3) ===`);
  const result = await scanWithCopyleaks({
    text: humanized,
    email,
    apiKey,
    sandbox: opts.sandbox,
    sensitivity,
  });

  console.log(`AI Text:      ${result.aiPercentage.toFixed(1)}% (${result.aiWords} words)`);
  console.log(`Human Text:   ${result.humanPercentage.toFixed(1)}% (${result.humanWords} words)`);
  console.log(`Model:        ${result.modelVersion} (${result.elapsedMs}ms)`);
  console.log(`AI Phrases:   ${result.aiPhrases.length}`);
  if (result.aiPhrases.length > 0) {
    for (const p of result.aiPhrases.slice(0, 15)) {
      console.log(`  - ${p}`);
    }
  }
  if (result.aiSpans.length > 0) {
    console.log(`AI Spans (${result.aiSpans.length}):`);
    for (const sp of result.aiSpans.slice(0, 8)) {
      const preview = sp.excerpt.replace(/\s+/g, ' ').trim().slice(0, 120);
      console.log(`  [${Math.round(sp.probability * 100)}%] ${preview}`);
    }
  }
}

main().catch((err) => {
  console.error('Error:', err.message || err);
  process.exit(1);
});
