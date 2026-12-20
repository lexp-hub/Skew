/**
 * SKEW Dev Edition - Isolated Local Testing UI (/dev)
 *
 * Strictly rendered only when SKEW_DEV=1.
 * Provides 1-click Humanize -> Official Copyleaks Writer Detector API v2 scanning
 * plus a zero-credential "Copy & Open Copyleaks Web" fallback.
 */

export function renderDevDashboardHTML(hasServerCreds: boolean): string {
  const credsFlag = hasServerCreds ? 'true' : 'false';
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SKEW // DEV — Copyleaks Lab</title>
  <style>
    :root {
      --bg: #0c0c0c;
      --surface: #141414;
      --surface-2: #1c1c1c;
      --border: #2a2a2a;
      --text: #f2f2f2;
      --muted: #9a9a9a;
      --btn-bg: #f2f2f2;
      --btn-fg: #0c0c0c;
      --ai-hl: rgba(168, 85, 247, 0.28);
      --ai-border: rgba(168, 85, 247, 0.55);
      --err-bg: rgba(239, 68, 68, 0.12);
      --err-fg: #fca5a5;
    }
    [data-theme="light"] {
      --bg: #f7f7f7;
      --surface: #ffffff;
      --surface-2: #efefef;
      --border: #d8d8d8;
      --text: #111111;
      --muted: #5a5a5a;
      --btn-bg: #111111;
      --btn-fg: #f7f7f7;
      --ai-hl: rgba(147, 51, 234, 0.18);
      --ai-border: rgba(147, 51, 234, 0.45);
      --err-bg: rgba(220, 38, 38, 0.08);
      --err-fg: #991b1b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      line-height: 1.5;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 18px;
      border-bottom: 1px solid var(--border);
      background: var(--surface);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      letter-spacing: 0.04em;
      font-size: 14px;
    }
    .badge {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.08em;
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
      gap: 8px;
    }
    select, input[type="text"], input[type="email"], input[type="password"] {
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 9px;
      font-size: 12px;
    }
    button {
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { opacity: 0.9; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    button.primary {
      background: var(--btn-bg);
      color: var(--btn-fg);
      border-color: var(--btn-bg);
    }
    .seg {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }
    .seg button {
      border: none;
      border-radius: 0;
      background: transparent;
      color: var(--muted);
      padding: 6px 10px;
    }
    .seg button.active {
      background: var(--btn-bg);
      color: var(--btn-fg);
    }
    .drawer {
      display: none;
      padding: 12px 18px;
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
      max-width: 1320px;
      margin: 0 auto;
      padding: 16px 18px 40px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    @media (max-width: 860px) {
      .grid { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 12px;
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: var(--muted);
      text-transform: uppercase;
    }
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
      line-height: 1.55;
      font-family: inherit;
    }
    .card-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 12px;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }
    .actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .status {
      font-size: 12px;
      color: var(--muted);
      margin-top: 10px;
      min-height: 18px;
    }
    .error-box {
      display: none;
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--err-bg);
      color: var(--err-fg);
      border: 1px solid rgba(239, 68, 68, 0.3);
      font-size: 12.5px;
    }
    .error-box.show { display: block; }
    .report {
      display: none;
      margin-top: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }
    .report.show { display: block; }
    .metrics-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
    }
    .metric {
      display: flex;
      flex-direction: column;
      min-width: 96px;
    }
    .metric .lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .metric .val { font-size: 20px; font-weight: 700; }
    .phrases {
      padding: 10px 14px;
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
      padding: 14px;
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
    <div class="grid">
      <div class="card">
        <div class="card-head">
          <span>Input</span>
          <span id="inCount">0 words</span>
        </div>
        <textarea id="inputText" placeholder="Paste original AI text here..."></textarea>
        <div class="card-foot">
          <div class="actions">
            <button id="btnHumanize" type="button">Humanize</button>
            <button id="btnRunAll" class="primary" type="button">Humanize + Scan Copyleaks</button>
          </div>
          <button id="btnClear" type="button">Clear</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <span>Output</span>
          <span id="outMeta">0 words</span>
        </div>
        <textarea id="outputText" placeholder="Humanized output will appear here..."></textarea>
        <div class="card-foot">
          <div class="actions">
            <button id="btnCopy" type="button">Copy</button>
            <button id="btnScanOut" type="button">Scan Output on Copyleaks</button>
            <button id="btnOpenWeb" type="button">Copy &amp; Open Copyleaks Web</button>
          </div>
        </div>
      </div>
    </div>

    <div id="status" class="status"></div>
    <div id="errorBox" class="error-box"></div>

    <section id="report" class="report">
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
  </main>

  <script>
    (function() {
      const HAS_SERVER_CREDS = ${credsFlag};
      let provider = 'heuristic';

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
        $('inCount').textContent = wordCount(inputEl.value) + ' words';
        $('outMeta').textContent = wordCount(outputEl.value) + ' words';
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
        reportEl.classList.remove('show');
        showError('');
        statusEl.textContent = '';
        updateCounts();
      });
      $('btnCopy').addEventListener('click', async () => {
        if (!outputEl.value) return;
        await navigator.clipboard.writeText(outputEl.value);
        statusEl.textContent = 'Output copied to clipboard.';
      });
      $('btnOpenWeb').addEventListener('click', async () => {
        if (outputEl.value) {
          await navigator.clipboard.writeText(outputEl.value);
          statusEl.textContent = 'Copied output — opening Copyleaks web detector...';
        }
        window.open('https://copyleaks.com/ai-detector', '_blank', 'noopener,noreferrer');
      });

      function setBusy(busy) {
        $('btnHumanize').disabled = busy;
        $('btnRunAll').disabled = busy;
        $('btnScanOut').disabled = busy;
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
        reportEl.classList.add('show');
      }

      async function runHumanize() {
        const text = inputEl.value.trim();
        if (!text) throw new Error('Paste some input text first.');
        statusEl.textContent = 'Running SKEW (' + provider + ' / ' + $('modeSelect').value + ' / ' + $('aggSelect').value + ')...';
        const res = await fetch('/api/humanize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            provider,
            mode: $('modeSelect').value,
            aggression: $('aggSelect').value,
            autoRefine: provider === 'cf-ai',
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Humanize failed.');
        }
        outputEl.value = data.humanizedText;
        updateCounts();
        const score = data.detection && typeof data.detection.humanScore === 'number'
          ? ' • local pre-check ' + data.detection.humanScore + '%'
          : '';
        statusEl.textContent = 'Humanized (' + wordCount(data.humanizedText) + ' words)' + score;
        return data.humanizedText;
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
        statusEl.textContent = 'Done: ' + data.result.aiPercentage.toFixed(1) + '% AI • ' + data.result.humanPercentage.toFixed(1) + '% Human';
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
    })();
  </script>
</body>
</html>`;
}
