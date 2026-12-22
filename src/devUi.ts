/**
 * SKEW Dev Edition - Isolated Multi-Panel Testing Workbench (/dev)
 *
 * Strictly rendered only when SKEW_DEV=1.
 * Production `/` remains minimal and untouched.
 */

import { CSV_CLIENT_HELPER_JS } from './csv';

export function renderDevDashboardHTML(hasServerCreds: boolean): string {
  const credsFlag = hasServerCreds ? 'true' : 'false';
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SKEW // DEV — Testing Workbench</title>
  <style>
    :root {
      --bg: #0b0b0c;
      --surface: #131315;
      --surface-2: #1b1b1f;
      --surface-3: #222227;
      --border: #2a2a30;
      --text: #f3f3f4;
      --muted: #9898a2;
      --btn-bg: #f3f3f4;
      --btn-fg: #0b0b0c;
      --ai-hl: rgba(168, 85, 247, 0.28);
      --ai-border: rgba(168, 85, 247, 0.58);
      --ok-bg: rgba(34, 197, 94, 0.14);
      --ok-fg: #86efac;
      --warn-bg: rgba(245, 158, 11, 0.16);
      --warn-fg: #fcd34d;
      --err-bg: rgba(239, 68, 68, 0.14);
      --err-fg: #fca5a5;
      --del-bg: rgba(239, 68, 68, 0.20);
      --del-fg: #fca5a5;
      --ins-bg: rgba(34, 197, 94, 0.20);
      --ins-fg: #86efac;
    }
    [data-theme="light"] {
      --bg: #f5f5f6;
      --surface: #ffffff;
      --surface-2: #f0f0f2;
      --surface-3: #e7e7ea;
      --border: #d5d5da;
      --text: #111113;
      --muted: #585862;
      --btn-bg: #111113;
      --btn-fg: #f5f5f6;
      --ai-hl: rgba(147, 51, 234, 0.18);
      --ai-border: rgba(147, 51, 234, 0.45);
      --ok-bg: rgba(22, 163, 74, 0.12);
      --ok-fg: #166534;
      --warn-bg: rgba(217, 119, 6, 0.12);
      --warn-fg: #92400e;
      --err-bg: rgba(220, 38, 38, 0.10);
      --err-fg: #991b1b;
      --del-bg: rgba(220, 38, 38, 0.14);
      --del-fg: #991b1b;
      --ins-bg: rgba(22, 163, 74, 0.14);
      --ins-fg: #166534;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      line-height: 1.48;
      font-size: 13px;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--surface);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      letter-spacing: 0.04em;
      font-size: 13.5px;
    }
    .badge {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.07em;
      padding: 2px 6px;
      border: 1px solid var(--border);
      border-radius: 4px;
      background: var(--surface-2);
      color: var(--muted);
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 7px;
    }
    .subbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
      font-size: 12px;
    }
    .subbar label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
    }
    select, input[type="text"], input[type="number"], input[type="email"], input[type="password"] {
      background: var(--surface-3);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 5px 8px;
      font-size: 12px;
    }
    input[type="range"] {
      width: 90px;
      accent-color: var(--text);
    }
    .seed-input { width: 92px; }
    button {
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: var(--surface-3); }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    button.primary {
      background: var(--btn-bg);
      color: var(--btn-fg);
      border-color: var(--btn-bg);
    }
    button.primary:hover { opacity: 0.9; background: var(--btn-bg); }
    button.sm { padding: 3px 7px; font-size: 11px; }
    .seg {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: 5px;
      overflow: hidden;
    }
    .seg button {
      border: none;
      border-radius: 0;
      background: transparent;
      color: var(--muted);
      padding: 5px 9px;
    }
    .seg button.active {
      background: var(--btn-bg);
      color: var(--btn-fg);
    }
    .drawer {
      display: none;
      padding: 11px 16px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      font-size: 12px;
    }
    .drawer.open { display: block; }
    .drawer-grid {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 8px;
    }
    .drawer label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
    }
    .drawer a { color: var(--text); text-decoration: underline; }
    .note { color: var(--muted); font-size: 11px; margin-top: 6px; }
    main {
      max-width: 1440px;
      margin: 0 auto;
      padding: 12px 16px 40px;
    }
    .telemetry {
      display: grid;
      grid-template-columns: repeat(8, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }
    @media (max-width: 1100px) {
      .telemetry { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    @media (max-width: 600px) {
      .telemetry { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .tcard {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 10px;
      min-width: 0;
    }
    .tcard .tlbl {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tcard .tval {
      font-size: 14px;
      font-weight: 700;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tcard .tsub {
      font-size: 10.5px;
      color: var(--muted);
      margin-top: 1px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    @media (max-width: 920px) {
      .grid { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-width: 0;
    }
    .card-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: var(--muted);
      text-transform: uppercase;
      background: var(--surface-2);
    }
    .tabs {
      display: inline-flex;
      gap: 4px;
    }
    .tab-btn {
      padding: 3px 8px;
      font-size: 11px;
      border-radius: 4px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      text-transform: none;
      letter-spacing: 0;
    }
    .tab-btn.active {
      background: var(--surface);
      border-color: var(--border);
      color: var(--text);
    }
    .pane { display: none; flex: 1; }
    .pane.active { display: flex; flex-direction: column; }
    textarea {
      width: 100%;
      min-height: 360px;
      resize: vertical;
      border: none;
      outline: none;
      padding: 12px;
      background: var(--surface);
      color: var(--text);
      font-size: 13.5px;
      line-height: 1.56;
      font-family: inherit;
    }
    .pane-scroll {
      min-height: 360px;
      max-height: 460px;
      overflow: auto;
      padding: 12px;
      font-size: 13px;
      line-height: 1.62;
    }
    .diff-box { white-space: pre-wrap; }
    del.diff-del {
      background: var(--del-bg);
      color: var(--del-fg);
      text-decoration: line-through;
      border-radius: 2px;
      padding: 0 2px;
    }
    ins.diff-ins {
      background: var(--ins-bg);
      color: var(--ins-fg);
      text-decoration: none;
      border-radius: 2px;
      padding: 0 2px;
    }
    .diff-summary {
      font-size: 11px;
      color: var(--muted);
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--border);
    }
    .hm-row {
      padding: 8px 9px;
      border: 1px solid var(--border);
      border-radius: 6px;
      margin-bottom: 7px;
      background: var(--surface-2);
    }
    .hm-top {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 4px;
      font-size: 11px;
      color: var(--muted);
    }
    .pill {
      font-size: 10.5px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .pill.human { background: var(--ok-bg); color: var(--ok-fg); }
    .pill.mixed { background: var(--warn-bg); color: var(--warn-fg); }
    .pill.ai { background: var(--err-bg); color: var(--err-fg); }
    .hm-reasons {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 5px;
    }
    .reason-chip {
      font-size: 10px;
      padding: 1px 5px;
      border-radius: 3px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
    }
    pre.raw-json {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11.5px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .card-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }
    .actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .status {
      font-size: 12px;
      color: var(--muted);
      margin-top: 9px;
      min-height: 18px;
    }
    .error-box {
      display: none;
      margin-top: 9px;
      padding: 9px 12px;
      border-radius: 6px;
      background: var(--err-bg);
      color: var(--err-fg);
      border: 1px solid rgba(239, 68, 68, 0.3);
      font-size: 12px;
    }
    .error-box.show { display: block; }
    .panel {
      margin-top: 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }
    .panel.hidden { display: none; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th, td {
      padding: 7px 10px;
      border-bottom: 1px solid var(--border);
      text-align: left;
      white-space: nowrap;
    }
    th {
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
      background: var(--surface-2);
    }
    tr:last-child td { border-bottom: none; }
    .table-wrap { overflow-x: auto; }
    .empty-msg { padding: 12px; color: var(--muted); font-size: 12px; }
    .metrics-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      padding: 11px 14px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
    }
    .metric {
      display: flex;
      flex-direction: column;
      min-width: 96px;
    }
    .metric .lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .metric .val { font-size: 19px; font-weight: 700; }
    .phrases {
      padding: 9px 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip {
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 4px;
      background: var(--ai-hl);
      border: 1px solid var(--ai-border);
      color: var(--text);
    }
    .preview {
      padding: 13px 14px;
      white-space: pre-wrap;
      font-size: 13.5px;
      line-height: 1.65;
    }
    mark.ai-span {
      background: var(--ai-hl);
      color: inherit;
      border-bottom: 1px solid var(--ai-border);
      border-radius: 2px;
      padding: 0 1px;
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <span>SKEW // DEV</span>
      <span class="badge">DEV ONLY</span>
      <span class="badge" id="credsBadge">${hasServerCreds ? 'COPYLEAKS ENV OK' : 'NO ENV KEY'}</span>
    </div>
    <div class="controls">
      <div class="seg" role="group" aria-label="Engine">
        <button id="engHeuristic" class="active" type="button">Heuristic</button>
        <button id="engAi" type="button">AI</button>
      </div>
      <select id="modeSelect" aria-label="Tone">
        <option value="natural" selected>natural</option>
        <option value="casual">casual</option>
        <option value="academic">academic</option>
        <option value="editorial">editorial</option>
        <option value="executive">executive</option>
      </select>
      <select id="aggSelect" aria-label="Strength">
        <option value="light">light</option>
        <option value="medium" selected>medium</option>
        <option value="aggressive">aggressive</option>
      </select>
      <button id="btnConfig" type="button">Copyleaks Config</button>
      <button id="btnTheme" type="button">Theme</button>
    </div>
  </header>

  <section class="subbar" aria-label="Dev testing controls">
    <label>Sample Presets
      <select id="presetSelect">
        <option value="">— load sample —</option>
        <option value="en_cliche">EN Cliché Sample</option>
        <option value="it_cliche">IT Cliché Sample</option>
        <option value="en_essay">EN Long Essay</option>
        <option value="it_essay">IT Long Essay</option>
      </select>
    </label>
    <label>Seed
      <input id="seedInput" class="seed-input" type="number" placeholder="random" />
    </label>
    <label>
      <input id="autoRefineCheck" type="checkbox" />
      Auto-Refine
    </label>
    <label>Temp
      <input id="tempRange" type="range" min="0.2" max="1.2" step="0.05" value="0.72" />
      <span id="tempVal">0.72</span>
    </label>
    <button id="btnCompare" type="button">Compare 3×</button>
    <button id="btnCsvToggle" type="button">CSV Batch</button>
  </section>

  <section class="subbar" aria-label="Experimental human-texture controls" style="background: var(--surface);">
    <span class="badge">EXPERIMENTAL LAB</span>
    <label title="Strip remaining schematic intro/body/conclusion signposts">
      <input id="expDropTransitions" type="checkbox" />
      Drop Transitions
    </label>
    <label title="Add 1-2 restrained human stance asides or parentheticals">
      <input id="expInjectPersonality" type="checkbox" />
      Voice &amp; Asides
    </label>
    <label title="Opt-in realistic minor human slips (always off in production)">Human Slips
      <select id="expTypoLevel">
        <option value="off" selected>off (default)</option>
        <option value="subtle">subtle (~1 / 250w)</option>
        <option value="bold">bold (~2-3 / 250w)</option>
      </select>
    </label>
  </section>

  <section id="configDrawer" class="drawer">
    <div>
      <strong>Official Copyleaks Writer Detector API v2</strong> —
      ${hasServerCreds
        ? 'Server credentials detected from <code>.dev.vars</code> (leave inputs blank to use them).'
        : 'No <code>.dev.vars</code> credentials detected. Add <code>COPYLEAKS_EMAIL</code> and <code>COPYLEAKS_API_KEY</code> to <code>.dev.vars</code>, or paste them below for this browser tab only.'}
    </div>
    <div class="drawer-grid">
      <input id="clEmail" type="email" placeholder="Copyleaks Email (session only)" autocomplete="off" />
      <input id="clKey" type="password" placeholder="Copyleaks API Key (session only)" autocomplete="off" />
      <label><input id="clSandbox" type="checkbox" /> Sandbox (free mock)</label>
      <label>Sensitivity
        <select id="clSens">
          <option value="1">1 (low)</option>
          <option value="2" selected>2 (balanced)</option>
          <option value="3">3 (high)</option>
        </select>
      </label>
    </div>
    <div class="note">
      Keys entered here are stored strictly in <code>sessionStorage</code> (never <code>localStorage</code> or code). Get official API credentials at <a href="https://api.copyleaks.com" target="_blank" rel="noopener noreferrer">api.copyleaks.com</a>.
    </div>
  </section>

  <main>
    <section class="telemetry" aria-label="Live Telemetry">
      <div class="tcard"><div class="tlbl">Words</div><div class="tval" id="telWords">—</div><div class="tsub" id="telWordsSub">orig → out</div></div>
      <div class="tcard"><div class="tlbl">Paragraphs</div><div class="tval" id="telParas">—</div><div class="tsub" id="telParasSub">orig → out</div></div>
      <div class="tcard"><div class="tlbl">Local Human %</div><div class="tval" id="telHuman">—</div><div class="tsub" id="telVerdict">pre-check</div></div>
      <div class="tcard"><div class="tlbl">Burstiness</div><div class="tval" id="telBurst">—</div><div class="tsub">variance score</div></div>
      <div class="tcard"><div class="tlbl">Lexical TTR</div><div class="tval" id="telLex">—</div><div class="tsub">diversity</div></div>
      <div class="tcard"><div class="tlbl">Perplexity</div><div class="tval" id="telPerp">—</div><div class="tsub">entropy</div></div>
      <div class="tcard"><div class="tlbl">Clichés</div><div class="tval" id="telCliches">—</div><div class="tsub">detected</div></div>
      <div class="tcard"><div class="tlbl">Elapsed</div><div class="tval" id="telMs">—</div><div class="tsub">round-trip</div></div>
    </section>

    <div class="grid">
      <div class="card">
        <div class="card-head">
          <span>Input</span>
          <span id="inCount">0 words • 0 paras</span>
        </div>
        <textarea id="inputText" placeholder="Paste original AI text here, or load a Sample Preset above..."></textarea>
        <div class="card-foot">
          <div class="actions">
            <button id="btnHumanize" class="primary" type="button">Humanize</button>
            <button id="btnRunAll" type="button">Humanize + Scan Copyleaks</button>
          </div>
          <button id="btnClear" type="button">Clear</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="tabs" role="tablist" aria-label="Output views">
            <button class="tab-btn active" data-tab="output" type="button">Output</button>
            <button class="tab-btn" data-tab="diff" type="button">Word Diff</button>
            <button class="tab-btn" data-tab="heatmap" type="button">Sentence Heatmap</button>
            <button class="tab-btn" data-tab="raw" type="button">Raw JSON</button>
          </div>
          <span id="outMeta">0 words • 0 paras</span>
        </div>

        <div id="paneOutput" class="pane active">
          <textarea id="outputText" placeholder="Humanized output will appear here..."></textarea>
        </div>

        <div id="paneDiff" class="pane">
          <div id="diffView" class="pane-scroll">
            <div class="empty-msg">Run Humanize to see the token-level Word Diff.</div>
          </div>
        </div>

        <div id="paneHeatmap" class="pane">
          <div id="heatmapView" class="pane-scroll">
            <div class="empty-msg">Run Humanize to inspect the Sentence Heatmap.</div>
          </div>
        </div>

        <div id="paneRaw" class="pane">
          <div class="pane-scroll">
            <pre id="rawJsonView" class="raw-json">{}</pre>
          </div>
        </div>

        <div class="card-foot">
          <div class="actions">
            <button id="btnCopy" type="button">Copy</button>
            <button id="btnUseAsInput" type="button">Use as Input</button>
            <button id="btnCopyJson" type="button">Copy JSON</button>
            <button id="btnScanOut" type="button">Scan Output on Copyleaks</button>
            <button id="btnOpenWeb" type="button">Copy &amp; Open Copyleaks Web</button>
          </div>
        </div>
      </div>
    </div>

    <div id="status" class="status"></div>
    <div id="errorBox" class="error-box"></div>

    <section id="comparePanel" class="panel hidden">
      <div class="card-head">
        <span>Compare 3× Variants</span>
        <button id="btnCloseCompare" class="sm" type="button">Close</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Preset</th>
              <th>Local Human %</th>
              <th>Burstiness</th>
              <th>Clichés</th>
              <th>Words</th>
              <th>ms</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="compareBody"></tbody>
        </table>
      </div>
    </section>

    <section id="report" class="panel hidden">
      <div class="card-head">
        <span>Copyleaks Report</span>
        <span id="repMeta"></span>
      </div>
      <div class="metrics-row">
        <div class="metric"><span class="lbl">AI Text</span><span class="val" id="repAiPct">—</span></div>
        <div class="metric"><span class="lbl">Human Text</span><span class="val" id="repHumanPct">—</span></div>
        <div class="metric"><span class="lbl">AI Words</span><span class="val" id="repAiWords">—</span></div>
        <div class="metric"><span class="lbl">Human Words</span><span class="val" id="repHumanWords">—</span></div>
        <div class="metric"><span class="lbl">AI Phrases</span><span class="val" id="repPhraseCount">—</span></div>
      </div>
      <div id="repPhrases" class="phrases"></div>
      <div id="repPreview" class="preview"></div>
    </section>

    <section id="csvBatchPanel" class="panel hidden">
      <div class="card-head">
        <span>CSV Batch Processor (auto IT/EN · preserves IDs &amp; columns)</span>
        <button id="btnDevCsvClose" class="sm" type="button">Close</button>
      </div>
      <div class="drawer-grid" style="padding:10px 12px; margin-top:0; border-bottom:1px solid var(--border);">
        <input id="devCsvFile" type="file" accept=".csv,text/csv" />
        <label>Text col <select id="devCsvCol" disabled><option>—</option></select></label>
        <label>Mode
          <select id="devCsvMode">
            <option value="append" selected>append</option>
            <option value="replace">replace</option>
          </select>
        </label>
        <label>Chunk
          <select id="devCsvChunk">
            <option value="5">5</option>
            <option value="10" selected>10</option>
            <option value="20">20</option>
          </select>
        </label>
        <label><input id="devCsvMeta" type="checkbox" checked /> lang &amp; scores</label>
        <button id="btnDevCsvRun" class="primary sm" type="button" disabled>Process CSV</button>
        <button id="btnDevCsvExport" class="sm" type="button" disabled>Export CSV</button>
        <span id="devCsvStats" class="badge">No CSV</span>
      </div>
      <div id="devCsvPreview" class="table-wrap">
        <div class="empty-msg">Select a .csv file to run chunked batch humanization with IT/EN detection.</div>
      </div>
    </section>

    <section id="historyPanel" class="panel">
      <div class="card-head">
        <span>Run History (last 10)</span>
        <div class="actions">
          <button id="btnExportHistory" class="sm" type="button">Export JSON</button>
          <button id="btnClearHistory" class="sm" type="button">Clear History</button>
        </div>
      </div>
      <div id="historyWrap" class="table-wrap">
        <div class="empty-msg">No runs recorded in this session yet.</div>
      </div>
    </section>
  </main>

  <script>
    (function() {
      const HAS_SERVER_CREDS = ${credsFlag};
      const PRESETS = {
        en_cliche: "It is important to remember that in today's ever-evolving digital landscape, artificial intelligence plays a pivotal role in transforming modern workflows. Furthermore, this technology represents a constant challenge while laying the groundwork for new opportunities, allowing teams to optimize operations and ensuring faster outcomes. However, it is not only about adopting advanced tools, but also about fostering a clear strategic vision. In conclusion, it is worth noting that a balanced and forward-looking approach is essential to navigate the complexities of the future.",
        it_cliche: "È importante ricordare che nel panorama digitale in continua evoluzione l'intelligenza artificiale svolge un ruolo cruciale nella trasformazione dei processi aziendali. Inoltre, questa tecnologia permette di ottimizzare le operazioni, garantendo risultati più rapidi e favorendo l'innovazione. Tuttavia, non si tratta solo di adottare strumenti avanzati, ma anche di promuovere una chiara visione strategica. In conclusione, vale la pena sottolineare che un approccio equilibrato e lungimirante è fondamentale per affrontare le sfide del futuro.",
        en_essay: "Remote work has fundamentally changed how technology companies organize their teams and daily workflows across different regions. Using digital collaboration tools, managers coordinate distributed projects for the improvement of team output, ensuring steady communication throughout the week.\\n\\nFurthermore, employees appreciate greater flexibility when balancing personal obligations and professional deadlines during demanding quarters. The adoption of asynchronous documentation allows engineers to review technical specifications without interrupting focused coding sessions.\\n\\nHowever, building informal mentorship remains difficult when colleagues rarely share the same physical office space. Without intentional onboarding habits, new hires often feel disconnected from broader company goals, underscoring the need for clear written handbooks.\\n\\nIn conclusion, modern workplaces succeed when managers combine flexible schedules with meticulous documentation and practical review rituals. By leveraging simple processes instead of heavy bureaucracy, distributed teams sustain high quality output and stronger retention over the long term.",
        it_essay: "Negli ultimi anni la diffusione del lavoro a distanza ha modificato profondamente le abitudini quotidiane di moltissime imprese europee. Utilizzando piattaforme digitali moderne, i team coordinano progetti complessi per il miglioramento della produttività, garantendo uno scambio continuo anche tra città diverse.\\n\\nInoltre, molti lavoratori apprezzano la maggiore autonomia nella gestione degli impegni familiari e delle scadenze professionali più pressanti. La riduzione degli spostamenti giornalieri permette di recuperare tempo prezioso e abbassa notevolmente la stanchezza accumulata durante la settimana.\\n\\nTuttavia, costruire un solido rapporto di fiducia tra colleghi diventa più complesso quando mancano occasioni spontanee di confronto in ufficio. Senza percorsi strutturati di inserimento, i nuovi assunti faticano a comprendere le priorità comuni, evidenziando quanto sia utile una documentazione scritta precisa.\\n\\nInfine, una cultura aziendale equilibrata bilancia flessibilità individuale e responsabilità condivisa senza creare burocrazia eccessiva. Quando ogni gruppo sa con precisione chi gestisce ciascuna attività, le decisioni arrivano prima e gli errori ripetitivi calano in modo evidente."
      };

      let provider = 'heuristic';
      let lastResponse = null;
      let lastRunId = null;
      let compareVariants = [];
      let runHistory = [];

      const $ = (id) => document.getElementById(id);
      const inputEl = $('inputText');
      const outputEl = $('outputText');
      const statusEl = $('status');
      const errorBox = $('errorBox');
      const reportEl = $('report');

      function wordCount(s) {
        const m = (s || '').trim().match(/\\S+/g);
        return m ? m.length : 0;
      }

      function paraCount(s) {
        const t = (s || '').trim();
        if (!t) return 0;
        return t.split(/\\n\\s*\\n/).filter((p) => p.trim().length > 0).length;
      }

      function escapeHtml(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function showError(msg) {
        if (!msg) {
          errorBox.textContent = '';
          errorBox.classList.remove('show');
          return;
        }
        errorBox.textContent = msg;
        errorBox.classList.add('show');
      }

      function updateCounts() {
        $('inCount').textContent = wordCount(inputEl.value) + ' words • ' + paraCount(inputEl.value) + ' paras';
        $('outMeta').textContent = wordCount(outputEl.value) + ' words • ' + paraCount(outputEl.value) + ' paras';
      }

      function switchTab(name) {
        document.querySelectorAll('.tab-btn').forEach((btn) => {
          btn.classList.toggle('active', btn.getAttribute('data-tab') === name);
        });
        $('paneOutput').classList.toggle('active', name === 'output');
        $('paneDiff').classList.toggle('active', name === 'diff');
        $('paneHeatmap').classList.toggle('active', name === 'heatmap');
        $('paneRaw').classList.toggle('active', name === 'raw');
      }

      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
      });

      function tokenizeForDiff(text) {
        return (text || '').match(/\\S+|\\n+/g) || [];
      }

      function renderWordDiff(origText, outText) {
        const view = $('diffView');
        if (!outText) {
          view.innerHTML = '<div class="empty-msg">Run Humanize to see the token-level Word Diff.</div>';
          return;
        }
        const a = tokenizeForDiff(origText);
        const b = tokenizeForDiff(outText);
        let ops = [];
        let changed = 0;

        if (a.length <= 600 && b.length <= 600) {
          const m = a.length;
          const n = b.length;
          const dp = new Array(m + 1);
          for (let i = 0; i <= m; i++) dp[i] = new Int32Array(n + 1);
          for (let i = m - 1; i >= 0; i--) {
            for (let j = n - 1; j >= 0; j--) {
              dp[i][j] = a[i] === b[j]
                ? dp[i + 1][j + 1] + 1
                : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
          }
          let i = 0;
          let j = 0;
          while (i < m && j < n) {
            if (a[i] === b[j]) {
              ops.push({ t: 'eq', v: a[i] });
              i++; j++;
            } else if (dp[i + 1][j] >= dp[i][j + 1]) {
              ops.push({ t: 'del', v: a[i] });
              changed++;
              i++;
            } else {
              ops.push({ t: 'ins', v: b[j] });
              changed++;
              j++;
            }
          }
          while (i < m) { ops.push({ t: 'del', v: a[i++] }); changed++; }
          while (j < n) { ops.push({ t: 'ins', v: b[j++] }); changed++; }
        } else {
          // Fast linear fallback for very large documents (>600 tokens)
          const maxL = Math.max(a.length, b.length);
          for (let k = 0; k < maxL; k++) {
            if (a[k] === b[k]) {
              ops.push({ t: 'eq', v: a[k] });
            } else {
              if (a[k] !== undefined) { ops.push({ t: 'del', v: a[k] }); changed++; }
              if (b[k] !== undefined) { ops.push({ t: 'ins', v: b[k] }); changed++; }
            }
          }
        }

        const total = Math.max(1, a.length + b.length);
        const pct = Math.round((changed / total) * 100);
        const parts = [];
        for (const op of ops) {
          const v = op.v;
          if (/^\\n+$/.test(v)) {
            parts.push(v);
            continue;
          }
          const esc = escapeHtml(v);
          if (op.t === 'del') parts.push('<del class="diff-del">' + esc + '</del>');
          else if (op.t === 'ins') parts.push('<ins class="diff-ins">' + esc + '</ins>');
          else parts.push(esc);
        }
        view.innerHTML =
          '<div class="diff-summary">' +
          changed + ' token changes (~' + pct + '% diff) • ' +
          a.filter((x) => !/^\\n+$/.test(x)).length + ' orig → ' +
          b.filter((x) => !/^\\n+$/.test(x)).length + ' out words' +
          '</div><div class="diff-box">' + parts.join(' ').replace(/ \\n+ /g, '\\n\\n') + '</div>';
      }

      function renderHeatmap(detection) {
        const view = $('heatmapView');
        const sents = detection && Array.isArray(detection.sentences) ? detection.sentences : [];
        if (sents.length === 0) {
          view.innerHTML = '<div class="empty-msg">No sentence-level heatmap data available.</div>';
          return;
        }
        view.innerHTML = sents.map((s, idx) => {
          const cls = s.classification === 'human' ? 'human' : s.classification === 'ai' ? 'ai' : 'mixed';
          const reasons = Array.isArray(s.reasons) && s.reasons.length > 0
            ? '<div class="hm-reasons">' + s.reasons.map((r) => '<span class="reason-chip">' + escapeHtml(r) + '</span>').join('') + '</div>'
            : '';
          return '<div class="hm-row">' +
            '<div class="hm-top">' +
            '<span class="pill ' + cls + '">' + s.aiProbability + '% AI</span>' +
            '<span>#' + (idx + 1) + ' • ' + s.wordCount + ' words</span>' +
            '</div>' +
            '<div>' + escapeHtml(s.text) + '</div>' +
            reasons +
            '</div>';
        }).join('');
      }

      function renderTelemetry(origText, outText, data, elapsedMs) {
        const origW = wordCount(origText);
        const outW = wordCount(outText);
        const ratio = origW > 0 ? Math.round((outW / origW) * 100) : 100;
        const origP = paraCount(origText);
        const outP = paraCount(outText);
        const od = data && data.originalDetection ? data.originalDetection : null;
        const nd = data && data.detection ? data.detection : null;

        $('telWords').textContent = origW + ' → ' + outW;
        $('telWordsSub').textContent = ratio + '% length';
        $('telParas').textContent = origP + ' → ' + outP;
        $('telParasSub').textContent = outP === origP ? 'unchanged' : (outP < origP ? 'consolidated' : 'expanded');

        if (od && nd) {
          $('telHuman').textContent = od.humanScore + '% → ' + nd.humanScore + '%';
          $('telVerdict').textContent = nd.verdict || 'pre-check';
          $('telBurst').textContent = od.burstinessScore + '% → ' + nd.burstinessScore + '%';
          $('telLex').textContent = od.lexicalDiversity + '% → ' + nd.lexicalDiversity + '%';
          $('telPerp').textContent = od.perplexityScore + '% → ' + nd.perplexityScore + '%';
          const oc = Array.isArray(od.clichesDetected) ? od.clichesDetected.length : 0;
          const nc = Array.isArray(nd.clichesDetected) ? nd.clichesDetected.length : 0;
          $('telCliches').textContent = oc + ' → ' + nc;
        }
        $('telMs').textContent = typeof elapsedMs === 'number' ? elapsedMs + 'ms' : '—';
      }

      function renderHistory() {
        const wrap = $('historyWrap');
        if (runHistory.length === 0) {
          wrap.innerHTML = '<div class="empty-msg">No runs recorded in this session yet.</div>';
          return;
        }
        const rows = runHistory.map((h, idx) => {
          const cl = typeof h.copyleaksAiPct === 'number' ? h.copyleaksAiPct.toFixed(1) + '% AI' : '—';
          return '<tr>' +
            '<td>' + escapeHtml(h.time) + '</td>' +
            '<td>' + escapeHtml(h.provider + ' / ' + h.mode + ' / ' + h.aggression + (h.expLabel ? ' [' + h.expLabel + ']' : '')) + '</td>' +
            '<td>' + (h.seed !== '' ? escapeHtml(h.seed) : 'rand') + '</td>' +
            '<td>' + escapeHtml(h.origHuman + '% → ' + h.outHuman + '%') + '</td>' +
            '<td>' + escapeHtml(h.origWords + ' → ' + h.outWords) + '</td>' +
            '<td>' + h.elapsedMs + 'ms</td>' +
            '<td>' + escapeHtml(cl) + '</td>' +
            '<td><button class="sm" type="button" data-restore="' + idx + '">Restore</button></td>' +
            '</tr>';
        }).join('');
        wrap.innerHTML =
          '<table><thead><tr>' +
          '<th>Time</th><th>Config</th><th>Seed</th><th>Local %</th><th>Words</th><th>ms</th><th>Copyleaks</th><th>Action</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table>';

        wrap.querySelectorAll('[data-restore]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-restore'));
            const item = runHistory[idx];
            if (!item) return;
            inputEl.value = item.input;
            outputEl.value = item.output;
            lastResponse = item.response;
            lastRunId = item.id;
            updateCounts();
            renderTelemetry(item.input, item.output, item.response, item.elapsedMs);
            renderWordDiff(item.input, item.output);
            renderHeatmap(item.response.detection);
            $('rawJsonView').textContent = JSON.stringify(item.response, null, 2);
            statusEl.textContent = 'Restored run from ' + item.time + '.';
          });
        });
      }

      function applyRunResult(origText, data, elapsedMs, cfg, record) {
        outputEl.value = data.humanizedText;
        lastResponse = data;
        updateCounts();
        renderTelemetry(origText, data.humanizedText, data, elapsedMs);
        renderWordDiff(origText, data.humanizedText);
        renderHeatmap(data.detection);
        $('rawJsonView').textContent = JSON.stringify(data, null, 2);

        if (record) {
          const entry = {
            id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            time: new Date().toLocaleTimeString(),
            provider: cfg.provider,
            mode: cfg.mode,
            aggression: cfg.aggression,
            seed: cfg.seed === undefined ? '' : String(cfg.seed),
            expLabel: cfg.experimental
              ? [
                  cfg.experimental.dropTransitions ? 'drop' : '',
                  cfg.experimental.injectPersonality ? 'voice' : '',
                  cfg.experimental.typoLevel && cfg.experimental.typoLevel !== 'off' ? 'slips:' + cfg.experimental.typoLevel : ''
                ].filter(Boolean).join(',')
              : '',
            origHuman: data.originalDetection ? data.originalDetection.humanScore : 0,
            outHuman: data.detection ? data.detection.humanScore : 0,
            origWords: wordCount(origText),
            outWords: wordCount(data.humanizedText),
            elapsedMs,
            copyleaksAiPct: null,
            input: origText,
            output: data.humanizedText,
            response: data,
          };
          lastRunId = entry.id;
          runHistory.unshift(entry);
          if (runHistory.length > 10) runHistory = runHistory.slice(0, 10);
          renderHistory();
        }
      }

      // Restore session-only Copyleaks settings
      $('clEmail').value = sessionStorage.getItem('skew_dev_cl_email') || '';
      $('clKey').value = sessionStorage.getItem('skew_dev_cl_key') || '';
      $('clSandbox').checked = sessionStorage.getItem('skew_dev_cl_sandbox') === '1';
      $('clEmail').addEventListener('input', (e) => sessionStorage.setItem('skew_dev_cl_email', e.target.value));
      $('clKey').addEventListener('input', (e) => sessionStorage.setItem('skew_dev_cl_key', e.target.value));
      $('clSandbox').addEventListener('change', (e) => sessionStorage.setItem('skew_dev_cl_sandbox', e.target.checked ? '1' : '0'));

      inputEl.addEventListener('input', updateCounts);
      outputEl.addEventListener('input', updateCounts);

      $('tempRange').addEventListener('input', (e) => {
        $('tempVal').textContent = Number(e.target.value).toFixed(2);
      });

      $('presetSelect').addEventListener('change', (e) => {
        const key = e.target.value;
        if (!key || !PRESETS[key]) return;
        inputEl.value = PRESETS[key];
        updateCounts();
        statusEl.textContent = 'Loaded preset: ' + key;
        e.target.value = '';
      });

      $('engHeuristic').addEventListener('click', () => {
        provider = 'heuristic';
        $('engHeuristic').classList.add('active');
        $('engAi').classList.remove('active');
      });
      $('engAi').addEventListener('click', () => {
        provider = 'cf-ai';
        $('engAi').classList.add('active');
        $('engHeuristic').classList.remove('active');
      });
      $('btnConfig').addEventListener('click', () => $('configDrawer').classList.toggle('open'));
      $('btnTheme').addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
      });
      $('btnClear').addEventListener('click', () => {
        inputEl.value = '';
        outputEl.value = '';
        lastResponse = null;
        lastRunId = null;
        reportEl.classList.add('hidden');
        $('comparePanel').classList.add('hidden');
        $('diffView').innerHTML = '<div class="empty-msg">Run Humanize to see the token-level Word Diff.</div>';
        $('heatmapView').innerHTML = '<div class="empty-msg">Run Humanize to inspect the Sentence Heatmap.</div>';
        $('rawJsonView').textContent = '{}';
        showError('');
        statusEl.textContent = '';
        updateCounts();
      });
      $('btnCopy').addEventListener('click', async () => {
        if (!outputEl.value) return;
        await navigator.clipboard.writeText(outputEl.value);
        statusEl.textContent = 'Output copied to clipboard.';
      });
      $('btnCopyJson').addEventListener('click', async () => {
        if (!lastResponse) return;
        await navigator.clipboard.writeText(JSON.stringify(lastResponse, null, 2));
        statusEl.textContent = 'Raw JSON copied to clipboard.';
      });
      $('btnUseAsInput').addEventListener('click', () => {
        if (!outputEl.value.trim()) return;
        inputEl.value = outputEl.value;
        updateCounts();
        statusEl.textContent = 'Output moved to Input for multi-pass testing.';
      });
      $('btnOpenWeb').addEventListener('click', async () => {
        if (outputEl.value) {
          await navigator.clipboard.writeText(outputEl.value);
          statusEl.textContent = 'Copied output — opening Copyleaks web detector...';
        }
        window.open('https://copyleaks.com/ai-detector', '_blank', 'noopener,noreferrer');
      });
      $('btnCloseCompare').addEventListener('click', () => $('comparePanel').classList.add('hidden'));
      $('btnClearHistory').addEventListener('click', () => {
        runHistory = [];
        lastRunId = null;
        renderHistory();
      });
      $('btnExportHistory').addEventListener('click', () => {
        if (runHistory.length === 0) return;
        const blob = new Blob([JSON.stringify(runHistory, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skew-dev-history.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });

      function setBusy(busy) {
        $('btnHumanize').disabled = busy;
        $('btnRunAll').disabled = busy;
        $('btnScanOut').disabled = busy;
        $('btnCompare').disabled = busy;
      }

      function renderHighlighted(text, spans) {
        if (!Array.isArray(spans) || spans.length === 0) {
          return escapeHtml(text);
        }
        const sorted = spans.slice().sort((a, b) => a.start - b.start);
        const merged = [];
        for (const sp of sorted) {
          const s = Math.max(0, Math.min(text.length, sp.start));
          const e = Math.max(s, Math.min(text.length, sp.start + sp.length));
          if (e <= s) continue;
          const prev = merged[merged.length - 1];
          if (prev && s <= prev.e) {
            prev.e = Math.max(prev.e, e);
          } else {
            merged.push({ s, e });
          }
        }
        let html = '';
        let cursor = 0;
        for (const seg of merged) {
          if (seg.s > cursor) html += escapeHtml(text.slice(cursor, seg.s));
          html += '<mark class="ai-span">' + escapeHtml(text.slice(seg.s, seg.e)) + '</mark>';
          cursor = seg.e;
        }
        if (cursor < text.length) html += escapeHtml(text.slice(cursor));
        return html;
      }

      function renderReport(text, res) {
        $('repAiPct').textContent = res.aiPercentage.toFixed(1) + '%';
        $('repHumanPct').textContent = res.humanPercentage.toFixed(1) + '%';
        $('repAiWords').textContent = String(res.aiWords);
        $('repHumanWords').textContent = String(res.humanWords);
        $('repPhraseCount').textContent = String((res.aiPhrases || []).length);
        $('repMeta').textContent =
          'Model ' + res.modelVersion +
          (res.sandbox ? ' • SANDBOX' : ' • LIVE') +
          ' • sens ' + res.sensitivity + '/3 • ' + res.elapsedMs + 'ms';

        const phrasesEl = $('repPhrases');
        if (Array.isArray(res.aiPhrases) && res.aiPhrases.length > 0) {
          phrasesEl.innerHTML = res.aiPhrases
            .map((p) => '<span class="chip">' + escapeHtml(p) + '</span>')
            .join('');
          phrasesEl.style.display = 'flex';
        } else {
          phrasesEl.innerHTML = '';
          phrasesEl.style.display = 'none';
        }
        $('repPreview').innerHTML = renderHighlighted(text, res.aiSpans || []);
        reportEl.classList.remove('hidden');

        if (lastRunId) {
          const item = runHistory.find((h) => h.id === lastRunId);
          if (item) {
            item.copyleaksAiPct = res.aiPercentage;
            renderHistory();
          }
        }
      }

      function buildHumanizePayload(text, overrideMode, overrideAgg) {
        const seedRaw = $('seedInput').value.trim();
        const seed = seedRaw !== '' ? Number(seedRaw) : undefined;
        const dropTransitions = $('expDropTransitions').checked;
        const injectPersonality = $('expInjectPersonality').checked;
        const typoLevel = $('expTypoLevel').value;
        const payload = {
          text,
          provider,
          mode: overrideMode || $('modeSelect').value,
          aggression: overrideAgg || $('aggSelect').value,
          autoRefine: $('autoRefineCheck').checked || provider === 'cf-ai',
          temperature: Number($('tempRange').value),
        };
        if (seed !== undefined && Number.isFinite(seed)) payload.seed = Math.floor(seed);
        if (dropTransitions || injectPersonality || typoLevel !== 'off') {
          payload.experimental = { dropTransitions, injectPersonality, typoLevel };
        }
        return payload;
      }

      async function callHumanize(text, overrideMode, overrideAgg) {
        const cfg = buildHumanizePayload(text, overrideMode, overrideAgg);
        const t0 = performance.now();
        const res = await fetch('/api/humanize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cfg),
        });
        const data = await res.json();
        const elapsedMs = Math.round(performance.now() - t0);
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Humanize failed.');
        }
        return { data, elapsedMs, cfg };
      }

      async function runHumanize() {
        const text = inputEl.value.trim();
        if (!text) throw new Error('Paste some input text first.');
        statusEl.textContent = 'Running SKEW (' + provider + ' / ' + $('modeSelect').value + ' / ' + $('aggSelect').value + ')...';
        const { data, elapsedMs, cfg } = await callHumanize(text);
        applyRunResult(text, data, elapsedMs, cfg, true);
        const score = data.detection && typeof data.detection.humanScore === 'number'
          ? ' • local pre-check ' + data.detection.humanScore + '%'
          : '';
        statusEl.textContent = 'Done in ' + elapsedMs + 'ms (' + wordCount(data.humanizedText) + ' words)' + score;
        return data.humanizedText;
      }

      async function runCompare3() {
        const text = inputEl.value.trim();
        if (!text) throw new Error('Paste some input text first.');
        const specs = [
          { label: 'natural / medium', mode: 'natural', agg: 'medium' },
          { label: 'natural / aggressive', mode: 'natural', agg: 'aggressive' },
          { label: 'editorial / aggressive', mode: 'editorial', agg: 'aggressive' },
        ];
        statusEl.textContent = 'Running 3× comparison in parallel...';
        const results = await Promise.all(specs.map(async (sp) => {
          const r = await callHumanize(text, sp.mode, sp.agg);
          return { spec: sp, text, data: r.data, elapsedMs: r.elapsedMs, cfg: r.cfg };
        }));
        compareVariants = results;
        const body = $('compareBody');
        body.innerHTML = results.map((r, idx) => {
          const d = r.data.detection || {};
          const cliches = Array.isArray(d.clichesDetected) ? d.clichesDetected.length : 0;
          return '<tr>' +
            '<td><strong>' + escapeHtml(r.spec.label) + '</strong></td>' +
            '<td>' + (typeof d.humanScore === 'number' ? d.humanScore + '%' : '—') + '</td>' +
            '<td>' + (typeof d.burstinessScore === 'number' ? d.burstinessScore + '%' : '—') + '</td>' +
            '<td>' + cliches + '</td>' +
            '<td>' + wordCount(r.data.humanizedText) + '</td>' +
            '<td>' + r.elapsedMs + 'ms</td>' +
            '<td><button class="sm" type="button" data-load-cmp="' + idx + '">Load</button></td>' +
            '</tr>';
        }).join('');
        body.querySelectorAll('[data-load-cmp]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-load-cmp'));
            const item = compareVariants[idx];
            if (!item) return;
            applyRunResult(item.text, item.data, item.elapsedMs, item.cfg, true);
            statusEl.textContent = 'Loaded variant: ' + item.spec.label;
          });
        });
        $('comparePanel').classList.remove('hidden');
        statusEl.textContent = 'Compare 3× ready — click Load on any variant.';
      }

      async function runCopyleaks(text) {
        if (!text || !text.trim()) throw new Error('No output text to scan.');
        const email = $('clEmail').value.trim();
        const apiKey = $('clKey').value.trim();
        if (!HAS_SERVER_CREDS && (!email || !apiKey)) {
          $('configDrawer').classList.add('open');
          throw new Error('Copyleaks API credentials missing. Add them in .dev.vars or Copyleaks Config above, or use "Copy & Open Copyleaks Web".');
        }
        statusEl.textContent = 'Scanning with Copyleaks Writer Detector API v2...';
        const res = await fetch('/api/dev/copyleaks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            email: email || undefined,
            apiKey: apiKey || undefined,
            sandbox: $('clSandbox').checked,
            sensitivity: Number($('clSens').value),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Copyleaks scan failed.');
        }
        renderReport(text, data.result);
        statusEl.textContent = 'Copyleaks: ' + data.result.aiPercentage.toFixed(1) + '% AI • ' + data.result.humanPercentage.toFixed(1) + '% Human';
      }

      $('btnHumanize').addEventListener('click', async () => {
        showError('');
        setBusy(true);
        try {
          await runHumanize();
        } catch (err) {
          showError(err.message || String(err));
          statusEl.textContent = '';
        } finally {
          setBusy(false);
        }
      });

      $('btnCompare').addEventListener('click', async () => {
        showError('');
        setBusy(true);
        try {
          await runCompare3();
        } catch (err) {
          showError(err.message || String(err));
          statusEl.textContent = '';
        } finally {
          setBusy(false);
        }
      });

      $('btnScanOut').addEventListener('click', async () => {
        showError('');
        setBusy(true);
        try {
          await runCopyleaks(outputEl.value.trim());
        } catch (err) {
          showError(err.message || String(err));
          statusEl.textContent = '';
        } finally {
          setBusy(false);
        }
      });

      $('btnRunAll').addEventListener('click', async () => {
        showError('');
        setBusy(true);
        try {
          const out = await runHumanize();
          await runCopyleaks(out);
        } catch (err) {
          showError(err.message || String(err));
          statusEl.textContent = '';
        } finally {
          setBusy(false);
        }
      });

      // --- CSV Batch Panel (reuses shared RFC-4180 helper) ---
      ${CSV_CLIENT_HELPER_JS}
      let devCsv = { parsed: null, fileName: 'skew_dev.csv', idCol: -1, results: [] };
      const devCsvPanel = $('csvBatchPanel');
      $('btnCsvToggle').addEventListener('click', () => devCsvPanel.classList.toggle('hidden'));
      $('btnDevCsvClose').addEventListener('click', () => devCsvPanel.classList.add('hidden'));

      function renderDevCsvPreview() {
        const wrap = $('devCsvPreview');
        if (!devCsv.parsed || devCsv.parsed.rows.length === 0) {
          wrap.innerHTML = '<div class="empty-msg">Select a .csv file to run chunked batch humanization with IT/EN detection.</div>';
          return;
        }
        const colIdx = Number($('devCsvCol').value) || 0;
        const byIdx = new Map();
        for (const r of devCsv.results) if (r) byIdx.set(r.index, r);
        const lim = Math.min(40, devCsv.parsed.rows.length);
        let html = '<table><thead><tr><th>#</th><th>ID</th><th>Lang</th><th>Original</th><th>Humanized</th><th>Score</th></tr></thead><tbody>';
        for (let i = 0; i < lim; i++) {
          const row = devCsv.parsed.rows[i];
          const idVal = devCsv.idCol >= 0 ? row[devCsv.idCol] : String(i + 1);
          const res = byIdx.get(i);
          const sc = res && typeof res.originalScore === 'number' ? res.originalScore + '% → ' + res.humanScore + '%' : '—';
          html += '<tr><td>' + (i + 1) + '</td><td>' + escapeHtml(String(idVal).slice(0, 20)) + '</td><td>' +
            escapeHtml(res && res.lang ? res.lang.toUpperCase() : '—') + '</td><td>' +
            escapeHtml(String(row[colIdx] || '').replace(/\\s+/g, ' ').slice(0, 70)) + '</td><td>' +
            escapeHtml(res ? String(res.humanizedText || '').replace(/\\s+/g, ' ').slice(0, 70) : '') + '</td><td>' +
            escapeHtml(sc) + '</td></tr>';
        }
        html += '</tbody></table>';
        wrap.innerHTML = html;
      }

      $('devCsvFile').addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const parsed = SkewCsv.parse(String(reader.result || ''));
          if (!parsed.headers.length || !parsed.rows.length) return showError('Empty or invalid CSV file.');
          devCsv = { parsed, fileName: f.name, idCol: SkewCsv.guessIdCol(parsed.headers), results: [] };
          const guess = SkewCsv.guessTextCol(parsed.headers, parsed.rows);
          $('devCsvCol').innerHTML = parsed.headers.map((h, i) => '<option value="' + i + '"' + (i === guess ? ' selected' : '') + '>' + escapeHtml(h) + '</option>').join('');
          $('devCsvCol').disabled = false;
          $('btnDevCsvRun').disabled = false;
          $('btnDevCsvExport').disabled = true;
          $('devCsvStats').textContent = parsed.rows.length + ' rows · ' + parsed.headers.length + ' cols';
          renderDevCsvPreview();
        };
        reader.readAsText(f, 'utf-8');
      });

      $('btnDevCsvRun').addEventListener('click', async () => {
        if (!devCsv.parsed) return;
        showError('');
        const colIdx = Number($('devCsvCol').value) || 0;
        const reqChunk = Number($('devCsvChunk').value) || 10;
        const chunkSize = provider === 'cf-ai' ? Math.min(4, reqChunk) : Math.min(25, reqChunk);
        const total = devCsv.parsed.rows.length;
        const batches = Math.ceil(total / chunkSize);
        devCsv.results = [];
        $('btnDevCsvRun').disabled = true;
        $('btnDevCsvExport').disabled = true;
        let itC = 0, enC = 0;
        try {
          for (let b = 0; b < batches; b++) {
            const s = b * chunkSize, end = Math.min(total, s + chunkSize);
            const rows = [];
            for (let i = s; i < end; i++) {
              rows.push({ index: i, id: devCsv.idCol >= 0 ? devCsv.parsed.rows[i][devCsv.idCol] : undefined, text: devCsv.parsed.rows[i][colIdx] || '' });
            }
            $('devCsvStats').textContent = 'batch ' + (b + 1) + '/' + batches + '…';
            const res = await fetch('/api/humanize-batch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                rows,
                provider,
                mode: $('modeSelect').value,
                aggression: $('aggSelect').value,
                autoRefine: $('autoRefineCheck').checked || provider === 'cf-ai',
                temperature: Number($('tempRange').value)
              })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'CSV batch failed');
            for (const it of data.results) devCsv.results.push(it);
            itC += (data.stats && data.stats.itCount) || 0;
            enC += (data.stats && data.stats.enCount) || 0;
            renderDevCsvPreview();
          }
          $('devCsvStats').textContent = total + ' rows · IT:' + itC + ' EN:' + enC;
          $('btnDevCsvExport').disabled = false;
        } catch (err) {
          showError(err.message || String(err));
        } finally {
          $('btnDevCsvRun').disabled = false;
        }
      });

      $('btnDevCsvExport').addEventListener('click', () => {
        if (!devCsv.parsed || !devCsv.results.length) return;
        const built = SkewCsv.buildOutput(devCsv.parsed, devCsv.results, {
          textColIndex: Number($('devCsvCol').value) || 0,
          writeMode: $('devCsvMode').value === 'replace' ? 'replace' : 'append',
          includeMeta: $('devCsvMeta').checked
        });
        const blob = new Blob([built.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = devCsv.fileName.replace(/\\.csv$/i, '') + '_skew.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    })();
  </script>
</body>
</html>`;
}
