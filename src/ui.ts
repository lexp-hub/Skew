/**
 * SKEW - Pure Monochrome Workspace UI
 * Minimalist dark/light interface embedded directly in the Cloudflare Worker.
 */

import { ALL_AUDIT_CLICHES } from './lexicon';

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 26" width="68" height="20" aria-label="SKEW">
  <text x="0" y="20" fill="var(--text)" font-family="'JetBrains Mono', ui-monospace, Menlo, monospace" font-size="20" font-weight="800" letter-spacing="2.4">SKEW</text>
</svg>`;

export function renderDashboardHTML(): string {
  const clientClichesJson = JSON.stringify(ALL_AUDIT_CLICHES.map(c => c.phrase));
  return `<!DOCTYPE html>
<html lang="en" class="dark" id="htmlRoot">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#111111" id="metaThemeColor">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>SKEW</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }

    :root {
      --bg: #111111;
      --surface: #171717;
      --surface-2: #212121;
      --border: #262626;
      --border-strong: #3a3a3a;
      --text: #ededed;
      --text-secondary: #b3b3b3;
      --muted: #787878;
      --accent: #ededed;
      --accent-hover: #ffffff;
      --accent-text: #111111;
      --accent-soft: rgba(255, 255, 255, 0.08);
      --ok: #72a172;
      --ok-soft: rgba(114, 161, 114, 0.13);
      --warn: #bfa05a;
      --warn-soft: rgba(191, 160, 90, 0.13);
      --danger: #c76b6b;
      --danger-soft: rgba(199, 107, 107, 0.14);
      --radius-lg: 10px;
      --radius-md: 7px;
      --radius-sm: 5px;
      --sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    html.light {
      --bg: #fafafa;
      --surface: #ffffff;
      --surface-2: #f1f1f1;
      --border: #e5e5e5;
      --border-strong: #cccccc;
      --text: #141414;
      --text-secondary: #4a4a4a;
      --muted: #767676;
      --accent: #141414;
      --accent-hover: #2d2d2d;
      --accent-text: #ffffff;
      --accent-soft: rgba(0, 0, 0, 0.06);
      --ok: #3c7a47;
      --ok-soft: rgba(60, 122, 71, 0.10);
      --warn: #996d22;
      --warn-soft: rgba(153, 109, 34, 0.10);
      --danger: #b54545;
      --danger-soft: rgba(181, 69, 69, 0.10);
    }

    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    ::selection { background: var(--accent); color: var(--accent-text); }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 999px; }

    /* Header */
    header {
      background: var(--bg);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 40;
      user-select: none;
    }
    .header-inner {
      max-width: 1280px;
      margin: 0 auto;
      height: 52px;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .brand-logo {
      display: inline-flex;
      align-items: center;
      text-decoration: none;
      flex-shrink: 0;
    }
    .brand-logo svg { display: block; }

    .engine-pill {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 500;
      padding: 4px 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      transition: border-color 0.14s, color 0.14s;
      touch-action: manipulation;
    }
    .engine-pill:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }
    .engine-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--muted);
      flex-shrink: 0;
    }
    .engine-dot.ai { background: var(--ok); }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .seg-group {
      display: inline-flex;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 2px;
      gap: 2px;
    }
    .seg-group button {
      background: transparent;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--muted);
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 500;
      padding: 4px 10px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.12s, color 0.12s;
      touch-action: manipulation;
    }
    .seg-group button:hover { color: var(--text); }
    .seg-group button.active {
      background: var(--surface-2);
      color: var(--text);
      font-weight: 600;
    }

    .tone-select {
      appearance: none;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 500;
      padding: 5px 24px 5px 10px;
      cursor: pointer;
      outline: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23787878' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 7px center;
      transition: border-color 0.14s, color 0.14s;
    }
    .tone-select:hover, .tone-select:focus {
      border-color: var(--border-strong);
      color: var(--text);
    }

    .icon-btn {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      width: 30px;
      height: 30px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: border-color 0.14s, color 0.14s;
      touch-action: manipulation;
    }
    .icon-btn:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }

    /* Main Workspace */
    main {
      flex: 1;
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: 18px 24px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .error-banner {
      display: none;
      background: var(--danger-soft);
      border: 1px solid var(--danger);
      border-radius: var(--radius-md);
      color: var(--danger);
      padding: 9px 13px;
      font-size: 13px;
      font-weight: 500;
    }

    .progress-strip {
      display: none;
      align-items: center;
      gap: 12px;
      padding: 7px 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      font-size: 12px;
      color: var(--text-secondary);
    }
    .progress-strip.visible { display: flex; }
    .progress-label {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--text-secondary);
      white-space: nowrap;
    }
    .progress-track {
      flex: 1;
      height: 2px;
      background: var(--surface-2);
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--text);
      transition: width 0.25s ease;
    }

    .workspace {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      min-height: clamp(430px, 64dvh, 740px);
    }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: border-color 0.14s ease;
    }
    .panel-input:focus-within {
      border-color: var(--border-strong);
    }

    .panel-header {
      padding: 0 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 42px;
      user-select: none;
    }
    .panel-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .panel-tools {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .ghost-btn {
      background: transparent;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--muted);
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 500;
      padding: 4px 8px;
      cursor: pointer;
      white-space: nowrap;
      transition: color 0.12s, background 0.12s;
      touch-action: manipulation;
    }
    .ghost-btn:hover {
      background: var(--surface-2);
      color: var(--text);
    }

    .badge-cliche {
      display: none;
      background: var(--danger-soft);
      color: var(--danger);
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      padding: 1px 7px;
      border-radius: 999px;
    }

    .editor-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    textarea {
      width: 100%;
      height: 100%;
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--text);
      font-family: var(--sans);
      font-size: 15px;
      line-height: 1.72;
      padding: 16px 18px;
      resize: none;
    }
    textarea::placeholder { color: var(--muted); opacity: 0.7; }

    .panel-footer {
      padding: 7px 16px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
      min-height: 32px;
    }

    /* Flat Underline Tabs */
    .tab-bar {
      display: inline-flex;
      align-items: stretch;
      height: 100%;
      gap: 16px;
    }
    .tab-btn {
      background: transparent;
      border: none;
      border-bottom: 1.5px solid transparent;
      color: var(--muted);
      font-family: var(--sans);
      font-size: 12.5px;
      font-weight: 500;
      padding: 0 2px;
      cursor: pointer;
      white-space: nowrap;
      transition: color 0.12s, border-color 0.12s;
      touch-action: manipulation;
    }
    .tab-btn:hover { color: var(--text); }
    .tab-btn.active {
      color: var(--text);
      font-weight: 600;
      border-bottom-color: var(--text);
    }

    /* Diff View */
    .diff-container {
      padding: 16px 18px;
      overflow-y: auto;
      font-family: var(--sans);
      font-size: 14.5px;
      line-height: 1.72;
      white-space: pre-wrap;
      flex: 1;
      color: var(--text);
    }
    .diff-ins {
      background: var(--ok-soft);
      color: var(--ok);
      border-radius: 3px;
      padding: 1px 2px;
    }
    .diff-del {
      background: var(--danger-soft);
      color: var(--danger);
      text-decoration: line-through;
      border-radius: 3px;
      padding: 1px 2px;
      opacity: 0.85;
    }

    /* Simplified Check View */
    .check-container {
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
      font-size: 13px;
    }
    .check-card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .check-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .score-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }
    .score-big {
      font-family: var(--mono);
      font-size: 24px;
      font-weight: 700;
      color: var(--text);
    }
    .score-before {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--muted);
    }
    .verdict-pill {
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-2);
      color: var(--text-secondary);
    }
    .signal-inline {
      font-family: var(--mono);
      font-size: 11.5px;
      color: var(--muted);
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
    }
    .signal-inline strong { color: var(--text); font-weight: 600; }

    .findings-list {
      color: var(--text-secondary);
      font-size: 12.5px;
      line-height: 1.55;
      border-top: 1px solid var(--border);
      padding-top: 10px;
    }
    .findings-list ul {
      padding-left: 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .cliche-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .cliche-chip {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 2px 8px;
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--muted);
      text-decoration: line-through;
    }
    .heat-text {
      line-height: 1.75;
      font-size: 13.5px;
      color: var(--text);
      border-top: 1px solid var(--border);
      padding-top: 10px;
    }
    .heat-sent {
      padding: 1px 3px;
      border-radius: 3px;
      cursor: help;
    }
    .heat-sent.human { background: var(--ok-soft); }
    .heat-sent.mixed { background: var(--warn-soft); }
    .heat-sent.ai { background: var(--danger-soft); }

    .ext-note {
      display: none;
      padding: 6px 9px;
      background: var(--warn-soft);
      border-radius: var(--radius-sm);
      color: var(--warn);
      font-size: 11.5px;
    }
    .ext-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ext-pill {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-family: var(--sans);
      font-size: 11.5px;
      font-weight: 500;
      padding: 5px 10px;
      cursor: pointer;
      transition: border-color 0.14s, color 0.14s;
      touch-action: manipulation;
    }
    .ext-pill:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }

    /* Action Bar */
    .action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 2px 0;
    }
    .action-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .action-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .kbd-hint {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
    }
    .kbd-hint kbd {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 1px 5px;
      font-family: inherit;
      font-size: 10.5px;
      color: var(--text-secondary);
    }

    .btn-secondary {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-family: var(--sans);
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 12px;
      cursor: pointer;
      transition: border-color 0.14s, color 0.14s;
      touch-action: manipulation;
    }
    .btn-secondary:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }

    .btn-primary {
      background: var(--accent);
      color: var(--accent-text);
      border: none;
      border-radius: var(--radius-md);
      font-family: var(--sans);
      font-size: 13px;
      font-weight: 600;
      padding: 9px 22px;
      cursor: pointer;
      transition: background 0.14s ease, opacity 0.14s ease;
      touch-action: manipulation;
    }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Minimal Footer */
    footer {
      border-top: 1px solid var(--border);
      padding: 10px 24px;
    }
    .footer-inner {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      color: var(--muted);
    }
    footer a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.14s;
    }
    footer a:hover { color: var(--text); }

    /* Settings Modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      z-index: 100;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-overlay.open { display: flex; }
    .modal-card {
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      max-width: 500px;
      width: 100%;
      max-height: 90dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .modal-head {
      padding: 14px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13.5px;
      font-weight: 600;
    }
    .modal-body {
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      font-size: 13px;
    }
    .modal-foot {
      padding: 12px 18px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .form-group label {
      display: block;
      color: var(--text-secondary);
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 6px;
    }
    .form-group label span { color: var(--muted); font-weight: 400; }
    .form-group input[type="text"],
    .form-group input[type="password"] {
      width: 100%;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: var(--sans);
      font-size: 13px;
      padding: 8px 11px;
      outline: none;
      transition: border-color 0.14s;
    }
    .form-group input:focus { border-color: var(--border-strong); }
    .form-group input[type="range"] { width: 100%; accent-color: var(--accent); cursor: pointer; }

    .check-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12.5px;
      color: var(--text-secondary);
      cursor: pointer;
      user-select: none;
    }
    .check-toggle input { accent-color: var(--accent); cursor: pointer; }

    .provider-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 7px;
    }
    .provider-btn {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: var(--sans);
      font-size: 12px;
      padding: 9px 10px;
      cursor: pointer;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 1px;
      transition: border-color 0.14s, background 0.14s;
      touch-action: manipulation;
    }
    .provider-btn:hover { border-color: var(--border-strong); }
    .provider-btn b { font-weight: 600; font-size: 12px; }
    .provider-btn small { color: var(--muted); font-size: 11px; }
    .provider-btn.selected {
      border-color: var(--text);
      background: var(--surface-2);
    }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: var(--surface-2);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      color: var(--text);
      padding: 8px 13px;
      font-size: 12.5px;
      font-weight: 500;
      z-index: 200;
      opacity: 0;
      transform: translateY(6px);
      pointer-events: none;
      transition: opacity 0.15s ease, transform 0.15s ease;
    }
    .toast.show { opacity: 1; transform: translateY(0); }

    .mobile-only { display: none; }
    .mobile-pane-switch { display: none; }

    /* Responsive Mobile (<= 860px) */
    @media (max-width: 860px) {
      .header-inner { padding: 0 14px; height: 48px; }
      .desktop-only { display: none !important; }
      .engine-pill { max-width: 150px; font-size: 10.5px; }

      main {
        padding: 10px 14px 0;
        gap: 10px;
        min-height: 0;
      }

      .mobile-pane-switch {
        display: none;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 3px;
        gap: 3px;
      }
      .mobile-pane-switch.has-output {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
      }
      .mobile-pane-btn {
        background: transparent;
        border: none;
        border-radius: var(--radius-sm);
        color: var(--muted);
        font-family: var(--sans);
        font-size: 12.5px;
        font-weight: 500;
        padding: 6px 8px;
        cursor: pointer;
      }
      .mobile-pane-btn.active {
        background: var(--surface-2);
        color: var(--text);
        font-weight: 600;
      }

      .workspace {
        grid-template-columns: 1fr;
        gap: 0;
        min-height: 0;
        flex: 1;
      }
      .workspace[data-mobile-pane="input"] .panel-output { display: none; }
      .workspace[data-mobile-pane="output"] .panel-input { display: none; }

      .panel-output .tab-bar { display: none; }
      #btnTestIt, #btnTestEn { display: none; }

      textarea {
        min-height: clamp(240px, 52dvh, 480px);
        padding: 14px 16px;
      }

      .action-bar {
        position: sticky;
        bottom: 0;
        z-index: 35;
        background: var(--bg);
        border-top: 1px solid var(--border);
        margin: 0 -14px;
        padding: 10px 14px calc(12px + env(safe-area-inset-bottom));
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 10px;
        align-items: center;
      }
      .action-left { display: none !important; }
      .action-right { display: contents; }
      #btnMobAggCycle {
        display: inline-flex;
        align-items: center;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        color: var(--text-secondary);
        font-family: var(--sans);
        font-size: 12.5px;
        font-weight: 500;
        padding: 9px 12px;
        cursor: pointer;
      }
      .btn-primary {
        width: 100%;
        padding: 10px 16px;
        font-size: 13.5px;
      }

      footer { display: none; }

      .modal-overlay { padding: 0; align-items: flex-end; }
      .modal-card {
        border-left: none;
        border-right: none;
        border-bottom: none;
        border-radius: 14px 14px 0 0;
        max-height: 88dvh;
      }
      .toast { right: 14px; left: 14px; text-align: center; }
    }
  </style>
</head>
<body>

  <header>
    <div class="header-inner">
      <div class="brand">
        <a href="/" class="brand-logo" title="SKEW">${BRAND_SVG}</a>
        <button class="engine-pill" id="pillConfig" title="Engine settings [F2]">
          <span class="engine-dot" id="pillDot"></span>
          <span id="pillProviderLabel">Offline · Heuristic</span>
        </button>
      </div>

      <div class="toolbar">
        <div class="seg-group desktop-only" id="aggressionGroup" role="group" aria-label="Rewrite strength">
          <button data-agg="light">Light</button>
          <button class="active" data-agg="medium">Balanced</button>
          <button data-agg="aggressive">Deep</button>
        </div>

        <select id="modeSelect" class="tone-select desktop-only" aria-label="Tone">
          <option value="natural">Natural</option>
          <option value="casual">Casual</option>
          <option value="academic">Academic</option>
          <option value="editorial">Editorial</option>
          <option value="executive">Executive</option>
        </select>

        <button class="icon-btn" id="btnToggleTheme" title="Toggle theme" aria-label="Toggle theme">
          <svg id="themeIconSun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          <svg id="themeIconMoon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main>
    <div id="errorBanner" class="error-banner"></div>

    <div id="progressWrapper" class="progress-strip">
      <span id="progressStepTitle" class="progress-label">Working...</span>
      <div class="progress-track">
        <div class="progress-fill" id="progressBar"></div>
      </div>
      <span id="progressPercent" class="progress-label">0%</span>
    </div>

    <div class="mobile-pane-switch" id="mobilePaneSwitch">
      <button class="mobile-pane-btn active" data-pane="input">Input</button>
      <button class="mobile-pane-btn" data-pane="output">Output</button>
      <button class="mobile-pane-btn" data-pane="audit">Check</button>
    </div>

    <div class="workspace" id="workspaceGrid" data-mobile-pane="input">
      <!-- Input Panel -->
      <section class="panel panel-input">
        <div class="panel-header">
          <div class="panel-title">
            <span>Input</span>
            <span id="inputClicheBadge" class="badge-cliche">0 clichés</span>
          </div>
          <div class="panel-tools">
            <button class="ghost-btn" id="btnTestIt">IT</button>
            <button class="ghost-btn" id="btnTestEn">EN</button>
            <button class="ghost-btn" id="btnClear">Clear</button>
          </div>
        </div>
        <div class="editor-container">
          <textarea id="inputText" placeholder="Paste text to humanize..."></textarea>
        </div>
        <div class="panel-footer">
          <span><span id="inWords">0</span> words</span>
        </div>
      </section>

      <!-- Output Panel -->
      <section class="panel panel-output">
        <div class="panel-header">
          <div class="tab-bar" role="tablist">
            <button class="tab-btn active" data-tab="text" role="tab">Output</button>
            <button class="tab-btn" data-tab="diff" role="tab">Diff</button>
            <button class="tab-btn" data-tab="check" role="tab">Check</button>
          </div>
          <div class="panel-tools">
            <button class="ghost-btn" id="btnCopy">Copy</button>
          </div>
        </div>

        <div class="editor-container">
          <textarea id="outputText" placeholder="Rewritten text appears here..." readonly></textarea>
          <div id="diffView" class="diff-container" style="display:none;"></div>

          <div id="checkView" class="check-container" style="display:none;">
            <div class="check-card">
              <div class="check-head">
                <div class="score-row">
                  <span class="score-big" id="detHumanScore">--%</span>
                  <span class="score-before" id="auditScoreBeforeWrap" style="display:none;">from <span id="auditScoreBefore">--%</span></span>
                  <span id="detVerdictBadge" class="verdict-pill">Ready</span>
                </div>
                <div class="signal-inline">
                  <span>Rhythm <strong id="auditBurstDiff">--</strong></span>
                  <span>Variety <strong id="auditLexDiff">--</strong></span>
                </div>
              </div>

              <div id="neuralDetectorBox" style="display:none; font-size:12px; color:var(--text-secondary);">
                RoBERTa: <strong id="neuralDetBadge">--</strong>
              </div>

              <div id="detIssuesList" class="findings-list">Run Humanize or switch to Check to inspect pacing and phrasing.</div>
              <div id="auditClichesList" class="cliche-tags" style="display:none;"></div>
              <div id="detHeatmapContainer" class="heat-text" style="display:none;"></div>
            </div>

            <div class="check-card">
              <div id="extCharWarning" class="ext-note"></div>
              <div class="ext-row">
                <button class="ext-pill" data-detector-url="https://copyleaks.com/ai-content-detector" data-detector-name="Copyleaks">Copyleaks ↗</button>
                <button class="ext-pill" data-detector-url="https://gptzero.me/" data-detector-name="GPTZero">GPTZero ↗</button>
                <button class="ext-pill" data-detector-url="https://www.zerogpt.com/" data-detector-name="ZeroGPT">ZeroGPT ↗</button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-footer">
          <span><span id="outWords">0</span> words</span>
          <span id="outStatus">Ready</span>
        </div>
      </section>
    </div>

    <!-- Action Bar -->
    <div class="action-bar">
      <div class="action-left">
        <span class="kbd-hint"><kbd>Ctrl</kbd> + <kbd>Enter</kbd></span>
        <button class="btn-secondary" id="btnRepass" style="display:none;">Re-run</button>
      </div>
      <div class="action-right">
        <button class="mobile-only" id="btnMobAggCycle" title="Switch strength">Balanced ▾</button>
        <button class="btn-primary" id="btnRun">Humanize</button>
      </div>
    </div>
  </main>

  <footer>
    <div class="footer-inner">
      <span>Zero-retention</span>
      <a href="/privacy">Privacy</a>
    </div>
  </footer>

  <div id="toast" class="toast"></div>

  <!-- Settings Modal -->
  <div class="modal-overlay" id="settingsModal">
    <div class="modal-card">
      <div class="modal-head">
        <span>Engine</span>
        <button class="icon-btn" id="btnCloseSettings" aria-label="Close" style="width:26px; height:26px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Provider</label>
          <div class="provider-grid">
            <button class="provider-btn selected" data-prov="heuristic"><b>Heuristic</b><small>Offline NLP</small></button>
            <button class="provider-btn" data-prov="cf-ai"><b>Cloudflare AI</b><small>Workers GPU</small></button>
            <button class="provider-btn" data-prov="ollama"><b>Ollama</b><small>Local 127.0.0.1</small></button>
            <button class="provider-btn" data-prov="groq"><b>Groq</b><small>Llama 3.3 70B</small></button>
            <button class="provider-btn" data-prov="gemini"><b>Gemini</b><small>Google API</small></button>
            <button class="provider-btn" data-prov="openai"><b>OpenAI</b><small>GPT API</small></button>
            <button class="provider-btn" data-prov="openrouter"><b>OpenRouter</b><small>Multi-model</small></button>
          </div>
        </div>

        <div class="form-group" id="cfgModelGroup">
          <label>Model</label>
          <input type="text" id="cfgModel" list="modelSuggestions" value="@cf/meta/llama-3.3-70b-instruct-fp8-fast" placeholder="Model ID...">
          <datalist id="modelSuggestions">
            <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">CF: Llama 3.3 70B Fast</option>
            <option value="@cf/mistralai/mistral-small-3.1-24b-instruct">CF: Mistral Small 3.1 24B</option>
            <option value="@cf/openai/gpt-oss-120b">CF: GPT-OSS 120B</option>
            <option value="gemma2:9b">Ollama: Gemma 2 9B</option>
            <option value="qwen2.5:7b">Ollama: Qwen 2.5 7B</option>
            <option value="llama-3.3-70b-versatile">Groq: Llama 3.3 70B</option>
            <option value="gemini-2.5-flash">Gemini: 2.5 Flash</option>
            <option value="gpt-4o-mini">OpenAI: GPT-4o mini</option>
          </datalist>
        </div>

        <div class="form-group" id="cfgOllamaGroup" style="display:none;">
          <label>Ollama URL</label>
          <input type="text" id="cfgOllamaUrl" value="http://localhost:11434" placeholder="http://localhost:11434">
        </div>

        <div class="form-group" id="cfgApiKeyGroup" style="display:none;">
          <label>API Key <span>— browser only</span></label>
          <input type="password" id="cfgApiKey" value="" placeholder="Paste API key...">
        </div>

        <div class="form-group" id="cfgTempGroup">
          <label>Temperature (<span id="tempVal">0.75</span>)</label>
          <input type="range" id="cfgTemp" min="0.2" max="1.2" step="0.05" value="0.75">
        </div>

        <label class="check-toggle">
          <input type="checkbox" id="cfgAutoRefine" checked>
          <span>Auto-Refine (2nd pass when pacing stays flat)</span>
        </label>

        <div class="form-group">
          <label>Hugging Face Token <span>— optional RoBERTa check</span></label>
          <input type="password" id="cfgHfToken" value="" placeholder="hf_...">
        </div>
      </div>
      <div class="modal-foot">
        <a href="/privacy" style="color:var(--muted); font-size:12px; text-decoration:none;">Privacy</a>
        <button class="btn-primary" id="btnSaveConfig" style="padding:7px 16px; font-size:12.5px;">Save</button>
      </div>
    </div>
  </div>

  <script>
    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    const htmlRoot = document.getElementById('htmlRoot');
    const metaTheme = document.getElementById('metaThemeColor');
    const iconSun = document.getElementById('themeIconSun');
    const iconMoon = document.getElementById('themeIconMoon');

    function applyTheme(theme) {
      if (theme === 'light') {
        htmlRoot.classList.remove('dark');
        htmlRoot.classList.add('light');
        if (metaTheme) metaTheme.content = '#fafafa';
        if (iconSun) iconSun.style.display = 'block';
        if (iconMoon) iconMoon.style.display = 'none';
      } else {
        htmlRoot.classList.remove('light');
        htmlRoot.classList.add('dark');
        if (metaTheme) metaTheme.content = '#111111';
        if (iconSun) iconSun.style.display = 'none';
        if (iconMoon) iconMoon.style.display = 'block';
      }
      try { localStorage.setItem('skew_theme', theme); } catch {}
    }

    try {
      applyTheme(localStorage.getItem('skew_theme') || 'dark');
    } catch {}

    document.getElementById('btnToggleTheme').addEventListener('click', () => {
      const isLight = htmlRoot.classList.contains('light');
      applyTheme(isLight ? 'dark' : 'light');
      showToast(isLight ? 'Dark' : 'Light');
    });

    let toastTimer = null;
    function showToast(msg) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.innerText = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
    }

    const state = {
      mode: 'natural',
      aggression: 'medium',
      activeTab: 'text',
      provider: 'heuristic',
      model: 'precision-nlp-engine',
      apiKey: '',
      hfToken: '',
      ollamaUrl: 'http://localhost:11434',
      temperature: 0.75,
      autoRefine: true
    };

    const SAMPLE_IT = \`È fondamentale sottolineare che, nel panorama in continua evoluzione della tecnologia moderna, l'intelligenza artificiale svolge un ruolo cruciale. Inoltre, quando le organizzazioni crescono di scala, diventa cruciale mantenere processi coerenti e trasparenti, permettendo ai team di collaborare in modo efficace e garantendo risultati affidabili nel tempo. In conclusione, vale la pena notare che dobbiamo navigare le complessità di questo viaggio trasformativo con un approccio olistico e armonioso.\`;
    const SAMPLE_EN = \`In today's ever-evolving digital landscape, it is important to remember that artificial intelligence plays a pivotal role in reshaping modern workflows. Furthermore, as companies scale their operations, maintaining reliable data pipelines becomes essential, allowing teams to generate accurate insights and ensuring consistent performance. In conclusion, it is worth noting that a holistic approach is needed to navigate the complexities of this transformative journey.\`;

    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    const diffView = document.getElementById('diffView');
    const checkView = document.getElementById('checkView');
    const btnRun = document.getElementById('btnRun');
    const errorBanner = document.getElementById('errorBanner');
    const settingsModal = document.getElementById('settingsModal');
    const modeSelect = document.getElementById('modeSelect');

    const ALLOWED_PROVIDERS = ['heuristic', 'cf-ai', 'ollama', 'groq', 'gemini', 'openai', 'openrouter'];
    const ALLOWED_MODES = ['natural', 'casual', 'academic', 'editorial', 'executive'];
    const ALLOWED_AGG = ['light', 'medium', 'aggressive'];

    function persistConfig() {
      try {
        localStorage.setItem('desynt_cf_cfg', JSON.stringify({
          mode: state.mode,
          aggression: state.aggression,
          provider: state.provider,
          model: state.model,
          apiKey: state.apiKey,
          hfToken: state.hfToken,
          ollamaUrl: state.ollamaUrl,
          temperature: state.temperature,
          autoRefine: state.autoRefine
        }));
      } catch {}
    }

    let hasSavedConfig = false;
    try {
      const saved = localStorage.getItem('desynt_cf_cfg');
      if (saved) {
        hasSavedConfig = true;
        Object.assign(state, JSON.parse(saved));
      }
      if (!ALLOWED_PROVIDERS.includes(state.provider)) {
        state.provider = 'heuristic';
        state.model = 'precision-nlp-engine';
      }
      if (!ALLOWED_MODES.includes(state.mode)) state.mode = 'natural';
      if (!ALLOWED_AGG.includes(state.aggression)) state.aggression = 'medium';
    } catch {}

    function updatePill() {
      const el = document.getElementById('pillProviderLabel');
      const dot = document.getElementById('pillDot');
      if (!el) return;
      if (state.provider === 'heuristic') {
        el.innerText = 'Offline · Heuristic';
        if (dot) dot.classList.remove('ai');
        return;
      }
      const shortModel = (state.model || '').split('/').pop() || state.model;
      const names = { 'cf-ai': 'CF-AI', ollama: 'Ollama', groq: 'Groq', gemini: 'Gemini', openai: 'OpenAI', openrouter: 'OpenRouter' };
      el.innerText = (names[state.provider] || state.provider) + ' · ' + shortModel;
      if (dot) dot.classList.add('ai');
    }

    function syncToolbarState() {
      updatePill();
      if (modeSelect) modeSelect.value = state.mode;
      document.querySelectorAll('#aggressionGroup button').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-agg') === state.aggression);
      });
      const mobAggBtn = document.getElementById('btnMobAggCycle');
      const labels = { light: 'Light ▾', medium: 'Balanced ▾', aggressive: 'Deep ▾' };
      if (mobAggBtn) mobAggBtn.innerText = labels[state.aggression] || 'Balanced ▾';
    }
    syncToolbarState();

    // Auto-select Workers AI on deployed environments when no user preference is saved yet
    if (!hasSavedConfig) {
      fetch('/api/models')
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.hasWorkersAI) {
            state.provider = 'cf-ai';
            state.model = (data.providers && data.providers['cf-ai'] && data.providers['cf-ai'][0]) || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
            updatePill();
          }
        })
        .catch(() => {});
    }

    function computeWordDiff(orig, hum) {
      const origWords = (orig || '').split(/(\\s+)/);
      const humWords = (hum || '').split(/(\\s+)/);
      let html = '';
      let i = 0, j = 0;

      while (i < origWords.length || j < humWords.length) {
        if (i < origWords.length && j < humWords.length && origWords[i] === humWords[j]) {
          html += escapeHtml(origWords[i]);
          i++; j++;
        } else if (j < humWords.length && (i >= origWords.length || !origWords.includes(humWords[j]))) {
          html += '<span class="diff-ins">' + escapeHtml(humWords[j]) + '</span>';
          j++;
        } else if (i < origWords.length) {
          html += '<span class="diff-del">' + escapeHtml(origWords[i]) + '</span>';
          i++;
        } else {
          break;
        }
      }
      return html;
    }

    function countWords(str) {
      if (!str || !str.trim()) return 0;
      const tokens = str.trim().split(/\\s+/).filter(Boolean);
      const validWords = tokens.filter(w => /[\\p{L}\\p{N}]/u.test(w));
      return validWords.length || tokens.length;
    }

    function updateOutputStats(str) {
      const wEl = document.getElementById('outWords');
      if (wEl) wEl.innerText = countWords(str || '');
    }

    const CLICHES = ${clientClichesJson};
    function updateInputStats() {
      const val = inputText.value || '';
      document.getElementById('inWords').innerText = countWords(val);

      const lower = val.toLowerCase().replace(/[\\u2018\\u2019]/g, "'");
      const found = CLICHES.filter(c => lower.includes(c));
      const badge = document.getElementById('inputClicheBadge');
      if (found.length > 0) {
        badge.style.display = 'inline-block';
        badge.innerText = found.length + (found.length === 1 ? ' cliché' : ' clichés');
      } else {
        badge.style.display = 'none';
      }
    }
    ['input', 'keyup', 'change', 'compositionend'].forEach(ev => inputText.addEventListener(ev, updateInputStats));
    inputText.addEventListener('paste', () => setTimeout(updateInputStats, 10));
    updateInputStats();

    document.querySelectorAll('#aggressionGroup button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.aggression = btn.getAttribute('data-agg');
        syncToolbarState();
        persistConfig();
      });
    });

    if (modeSelect) {
      modeSelect.addEventListener('change', () => {
        state.mode = modeSelect.value;
        persistConfig();
      });
    }

    const mobAggCycleBtn = document.getElementById('btnMobAggCycle');
    if (mobAggCycleBtn) {
      mobAggCycleBtn.addEventListener('click', () => {
        const nextIdx = (ALLOWED_AGG.indexOf(state.aggression) + 1) % ALLOWED_AGG.length;
        state.aggression = ALLOWED_AGG[nextIdx];
        syncToolbarState();
        persistConfig();
        showToast('Strength: ' + state.aggression);
      });
    }

    function switchOutputTab(tab) {
      state.activeTab = tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
      outputText.style.display = tab === 'text' ? 'block' : 'none';
      diffView.style.display = tab === 'diff' ? 'block' : 'none';
      checkView.style.display = tab === 'check' ? 'flex' : 'none';

      if (tab === 'diff') {
        diffView.innerHTML = outputText.value
          ? computeWordDiff(inputText.value, outputText.value)
          : '<span style="color:var(--muted);">Run Humanize to compare changes.</span>';
      }
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        switchOutputTab(tab);
        if (tab === 'check') runDetectorScan();
      });
    });

    const workspaceGrid = document.getElementById('workspaceGrid');
    const mobilePaneSwitch = document.getElementById('mobilePaneSwitch');

    function setMobilePane(pane, showSwitch = true) {
      const targetPane = pane === 'audit' ? 'output' : pane;
      if (workspaceGrid) workspaceGrid.setAttribute('data-mobile-pane', targetPane);
      if (mobilePaneSwitch && showSwitch) mobilePaneSwitch.classList.add('has-output');
      document.querySelectorAll('.mobile-pane-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-pane') === pane);
      });
      if (pane === 'output') {
        switchOutputTab('text');
      } else if (pane === 'audit') {
        switchOutputTab('check');
        runDetectorScan();
      }
    }

    document.querySelectorAll('.mobile-pane-btn').forEach(b => {
      b.addEventListener('click', () => setMobilePane(b.getAttribute('data-pane'), true));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && workspaceGrid) {
        workspaceGrid.setAttribute('data-mobile-pane', 'input');
      }
    });

    document.querySelectorAll('.ext-pill').forEach(btn => {
      btn.addEventListener('click', async () => {
        const textToCheck = outputText.value.trim() || inputText.value.trim();
        if (!textToCheck) {
          showToast('Add or generate text first');
          return;
        }
        const url = btn.getAttribute('data-detector-url');
        const name = btn.getAttribute('data-detector-name') || 'detector';
        try {
          await navigator.clipboard.writeText(textToCheck);
          showToast('Copied text — paste into ' + name);
        } catch {
          showToast('Opening ' + name + '...');
        }
        if (url) window.open(url, '_blank', 'noopener');
      });
    });

    function updateExternalCharWarning(text) {
      const warnEl = document.getElementById('extCharWarning');
      if (!warnEl) return;
      const len = (text || '').trim().length;
      if (len > 0 && len < 300) {
        warnEl.style.display = 'block';
        warnEl.innerText = 'Short text (' + len + '/300 chars): Copyleaks requires at least 300 characters.';
      } else {
        warnEl.style.display = 'none';
      }
    }

    function renderDetectorUI(det, origMetrics, humMetrics, origDet) {
      if (!det) return;
      const scoreEl = document.getElementById('detHumanScore');
      scoreEl.innerText = det.humanScore + '%';

      const beforeWrap = document.getElementById('auditScoreBeforeWrap');
      const beforeEl = document.getElementById('auditScoreBefore');
      if (beforeWrap && beforeEl) {
        if (origDet || origMetrics) {
          beforeWrap.style.display = 'inline';
          beforeEl.innerText = (origDet?.humanScore ?? origMetrics?.humanScore ?? '--') + '%';
        } else {
          beforeWrap.style.display = 'none';
        }
      }

      const badge = document.getElementById('detVerdictBadge');
      if (det.humanScore >= 75) {
        badge.innerText = 'Natural';
        badge.style.color = 'var(--ok)';
        badge.style.background = 'var(--ok-soft)';
      } else if (det.humanScore >= 45) {
        badge.innerText = 'Mixed';
        badge.style.color = 'var(--warn)';
        badge.style.background = 'var(--warn-soft)';
      } else {
        badge.innerText = 'Likely AI';
        badge.style.color = 'var(--danger)';
        badge.style.background = 'var(--danger-soft)';
      }

      const bDiff = document.getElementById('auditBurstDiff');
      const lDiff = document.getElementById('auditLexDiff');
      if (origMetrics && humMetrics) {
        bDiff.innerText = origMetrics.burstinessScore + '% → ' + det.burstinessScore + '%';
        lDiff.innerText = origMetrics.lexicalDiversity + '% → ' + det.lexicalDiversity + '%';
      } else {
        bDiff.innerText = det.burstinessScore + '%';
        lDiff.innerText = det.lexicalDiversity + '%';
      }

      const issuesEl = document.getElementById('detIssuesList');
      if (Array.isArray(det.issues) && det.issues.length > 0) {
        issuesEl.innerHTML = '<ul>' + det.issues.map(iss => '<li>' + escapeHtml(iss) + '</li>').join('') + '</ul>';
      } else {
        issuesEl.innerHTML = '<span style="color:var(--ok);">No obvious AI markers flagged.</span>';
      }

      const clichesEl = document.getElementById('auditClichesList');
      if (origMetrics && humMetrics) {
        const stripped = origMetrics.clichesFound.filter(c => !humMetrics.clichesFound.includes(c));
        if (stripped.length > 0) {
          clichesEl.style.display = 'flex';
          clichesEl.innerHTML = stripped.map(c => '<span class="cliche-chip">' + escapeHtml(c) + '</span>').join('');
        } else {
          clichesEl.style.display = 'none';
        }
      }

      const heatContainer = document.getElementById('detHeatmapContainer');
      if (det.sentences && det.sentences.length > 0) {
        heatContainer.style.display = 'block';
        heatContainer.innerHTML = det.sentences.map(s => {
          const reasonsText = s.reasons && s.reasons.length > 0 ? ' — ' + s.reasons.join(', ') : '';
          const title = escapeHtml('AI risk: ' + s.aiProbability + '%' + reasonsText);
          const cls = ['human', 'mixed', 'ai'].includes(s.classification) ? s.classification : 'mixed';
          return '<span class="heat-sent ' + cls + '" title="' + title + '">' + escapeHtml(s.text) + '</span> ';
        }).join('');
      } else {
        heatContainer.style.display = 'none';
      }

      const neuralBox = document.getElementById('neuralDetectorBox');
      const neuralBadge = document.getElementById('neuralDetBadge');
      if (det.neuralDetector && det.neuralDetector.available) {
        neuralBox.style.display = 'block';
        neuralBadge.innerText = det.neuralDetector.humanScore + '% human (' + det.neuralDetector.verdict + ')';
      } else {
        neuralBox.style.display = 'none';
      }
    }

    async function runDetectorScan() {
      const textToScan = outputText.value.trim() || inputText.value.trim();
      updateExternalCharWarning(textToScan);
      if (!textToScan) return;

      try {
        const res = await fetch('/api/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToScan, hfToken: state.hfToken })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Check failed');
        renderDetectorUI(data.detection);
      } catch (err) {
        console.error(err);
      }
    }

    document.getElementById('btnTestIt').addEventListener('click', () => { inputText.value = SAMPLE_IT; updateInputStats(); });
    document.getElementById('btnTestEn').addEventListener('click', () => { inputText.value = SAMPLE_EN; updateInputStats(); });
    document.getElementById('btnClear').addEventListener('click', () => { inputText.value = ''; updateInputStats(); });

    document.getElementById('btnCopy').addEventListener('click', async () => {
      if (!outputText.value) return;
      try {
        await navigator.clipboard.writeText(outputText.value);
        const b = document.getElementById('btnCopy');
        b.innerText = 'Copied';
        showToast('Copied');
        setTimeout(() => { b.innerText = 'Copy'; }, 1400);
      } catch {
        showToast('Copy failed');
      }
    });

    document.getElementById('btnRepass').addEventListener('click', () => {
      if (!outputText.value) return;
      inputText.value = outputText.value;
      outputText.value = '';
      updateInputStats();
      updateOutputStats('');
      document.getElementById('outStatus').innerText = 'Ready';
      document.getElementById('btnRepass').style.display = 'none';
      switchOutputTab('text');
    });

    async function runHumanize() {
      const text = inputText.value.trim();
      if (!text) return;

      btnRun.disabled = true;
      btnRun.innerText = 'Working...';
      errorBanner.style.display = 'none';
      const t0 = performance.now();

      const progressWrapper = document.getElementById('progressWrapper');
      const progressBar = document.getElementById('progressBar');
      const progressStepTitle = document.getElementById('progressStepTitle');
      const progressPercent = document.getElementById('progressPercent');

      progressWrapper.classList.add('visible');
      progressBar.style.width = '30%';
      progressPercent.innerText = '30%';
      progressStepTitle.innerText = state.autoRefine ? 'Refining...' : 'Rewriting...';

      let pVal = 30;
      const progressTimer = setInterval(() => {
        if (pVal < 85) {
          pVal += 15;
          progressBar.style.width = pVal + '%';
          progressPercent.innerText = pVal + '%';
        }
      }, 650);

      try {
        const res = await fetch('/api/humanize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            provider: state.provider,
            model: state.model,
            apiKey: state.apiKey,
            hfToken: state.hfToken,
            ollamaBaseUrl: state.ollamaUrl,
            mode: state.mode,
            aggression: state.aggression,
            temperature: state.temperature,
            autoRefine: state.autoRefine
          })
        });

        const data = await res.json();
        const latency = Math.round(performance.now() - t0);

        if (!res.ok) throw new Error(data.error || 'Processing error');

        clearInterval(progressTimer);
        progressBar.style.width = '100%';
        progressPercent.innerText = '100%';
        const finalScore = data.detection?.humanScore || data.humanizedMetrics?.humanScore || 85;
        progressStepTitle.innerText = finalScore + '% · ' + latency + 'ms';
        document.getElementById('outStatus').innerText = finalScore + '% · ' + latency + 'ms';
        setTimeout(() => progressWrapper.classList.remove('visible'), 1200);

        outputText.value = data.humanizedText;
        updateOutputStats(data.humanizedText);
        if (window.innerWidth <= 860) {
          setMobilePane('output', true);
        }
        document.getElementById('btnRepass').style.display = 'inline-block';

        updateExternalCharWarning(data.humanizedText);
        if (data.detection) {
          renderDetectorUI(data.detection, data.originalMetrics, data.humanizedMetrics, data.originalDetection);
        }
        if (state.activeTab === 'diff') {
          diffView.innerHTML = computeWordDiff(inputText.value, outputText.value);
        }
      } catch (err) {
        clearInterval(progressTimer);
        progressWrapper.classList.remove('visible');
        errorBanner.innerText = err.message || 'Something went wrong';
        errorBanner.style.display = 'block';
      } finally {
        btnRun.disabled = false;
        btnRun.innerText = 'Humanize';
      }
    }
    btnRun.addEventListener('click', runHumanize);

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runHumanize();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        openModal();
      }
      if (e.key === 'Escape') {
        settingsModal.classList.remove('open');
      }
    });

    function toggleModelGroup(prov) {
      const isHeuristic = prov === 'heuristic';
      const grp = document.getElementById('cfgModelGroup');
      const tempGrp = document.getElementById('cfgTempGroup');
      const ollamaGrp = document.getElementById('cfgOllamaGroup');
      const keyGrp = document.getElementById('cfgApiKeyGroup');
      if (grp) grp.style.display = isHeuristic ? 'none' : 'block';
      if (tempGrp) tempGrp.style.display = isHeuristic ? 'none' : 'block';
      if (ollamaGrp) ollamaGrp.style.display = prov === 'ollama' ? 'block' : 'none';
      if (keyGrp) keyGrp.style.display = ['groq', 'gemini', 'openai', 'openrouter'].includes(prov) ? 'block' : 'none';
    }

    function openModal() {
      settingsModal.classList.add('open');
      document.querySelectorAll('.provider-btn').forEach(b => {
        b.classList.toggle('selected', b.getAttribute('data-prov') === state.provider);
      });
      document.getElementById('cfgModel').value = state.model;
      document.getElementById('cfgOllamaUrl').value = state.ollamaUrl || 'http://localhost:11434';
      document.getElementById('cfgApiKey').value = state.apiKey || '';
      document.getElementById('cfgHfToken').value = state.hfToken || '';
      document.getElementById('cfgTemp').value = state.temperature;
      document.getElementById('tempVal').innerText = state.temperature;
      document.getElementById('cfgAutoRefine').checked = !!state.autoRefine;
      toggleModelGroup(state.provider);
    }

    document.getElementById('pillConfig').addEventListener('click', openModal);
    document.getElementById('btnCloseSettings').addEventListener('click', () => settingsModal.classList.remove('open'));
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) settingsModal.classList.remove('open');
    });

    document.querySelectorAll('.provider-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.provider-btn').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        const p = b.getAttribute('data-prov');
        toggleModelGroup(p);
        const defaults = {
          heuristic: 'precision-nlp-engine',
          'cf-ai': '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
          ollama: 'gemma2:9b',
          groq: 'llama-3.3-70b-versatile',
          gemini: 'gemini-2.5-flash',
          openai: 'gpt-4o-mini',
          openrouter: 'meta-llama/llama-3.3-70b-instruct'
        };
        document.getElementById('cfgModel').value = defaults[p] || 'default';
      });
    });

    document.getElementById('cfgTemp').addEventListener('input', (e) => {
      document.getElementById('tempVal').innerText = e.target.value;
    });

    document.getElementById('btnSaveConfig').addEventListener('click', () => {
      const selectedBtn = document.querySelector('.provider-btn.selected');
      state.provider = selectedBtn ? selectedBtn.getAttribute('data-prov') : 'heuristic';
      state.model = document.getElementById('cfgModel').value;
      state.ollamaUrl = (document.getElementById('cfgOllamaUrl').value || 'http://localhost:11434').trim();
      state.apiKey = document.getElementById('cfgApiKey').value.trim();
      state.hfToken = document.getElementById('cfgHfToken').value.trim();
      state.temperature = parseFloat(document.getElementById('cfgTemp').value);
      state.autoRefine = !!document.getElementById('cfgAutoRefine').checked;
      persistConfig();
      updatePill();
      settingsModal.classList.remove('open');
      showToast('Saved');
    });
  </script>
</body>
</html>`;
}

export function renderLandingHTML(): string {
  return renderDashboardHTML();
}

export function renderPrivacyHTML(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark" id="htmlRoot">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#111111" id="metaThemeColor">
  <title>SKEW — Privacy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #111111;
      --surface: #171717;
      --surface-2: #212121;
      --border: #262626;
      --border-strong: #3a3a3a;
      --text: #ededed;
      --text-secondary: #b3b3b3;
      --muted: #787878;
      --sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    html.light {
      --bg: #fafafa;
      --surface: #ffffff;
      --surface-2: #f1f1f1;
      --border: #e5e5e5;
      --border-strong: #cccccc;
      --text: #141414;
      --text-secondary: #4a4a4a;
      --muted: #767676;
    }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    header {
      border-bottom: 1px solid var(--border);
      background: var(--bg);
    }
    .header-inner {
      max-width: 740px;
      margin: 0 auto;
      height: 52px;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand { display: inline-flex; align-items: center; text-decoration: none; }
    .btn-back {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 7px;
      color: var(--text-secondary);
      padding: 5px 11px;
      font-size: 12.5px;
      font-weight: 500;
      text-decoration: none;
      transition: border-color 0.14s, color 0.14s;
    }
    .btn-back:hover { border-color: var(--border-strong); color: var(--text); }
    main {
      max-width: 740px;
      width: 100%;
      margin: 30px auto;
      padding: 0 20px;
      flex: 1;
    }
    h1 { font-size: 20px; font-weight: 600; margin-bottom: 6px; letter-spacing: -0.2px; }
    .subtitle { color: var(--muted); font-size: 13.5px; margin-bottom: 22px; }
    .section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 10px;
    }
    .section h2 {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 6px;
    }
    .section p, .section li {
      font-size: 13px;
      color: var(--text-secondary);
    }
    .section ul { padding-left: 18px; display: flex; flex-direction: column; gap: 5px; }
    code {
      font-family: var(--mono);
      color: var(--text);
      background: var(--surface-2);
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 11.5px;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 12px 20px;
      text-align: center;
      font-size: 12px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <a href="/" class="brand">${BRAND_SVG}</a>
      <a href="/" class="btn-back">← Back</a>
    </div>
  </header>

  <main>
    <h1>Data &amp; Privacy</h1>
    <p class="subtitle">Zero server-side storage. Text stays in memory during processing and leaves only if you choose an external API provider.</p>

    <div class="section">
      <h2>Zero Retention</h2>
      <p>SKEW has no database, user accounts, or text logs. Requests execute in memory and return directly to your browser or terminal.</p>
    </div>

    <div class="section">
      <h2>Processing Modes</h2>
      <ul>
        <li><b>Heuristic (<code>heuristic</code>):</b> Runs offline rule and syntax transforms without network calls.</li>
        <li><b>Cloudflare Workers AI (<code>cf-ai</code>):</b> Sends text over TLS to Cloudflare's inference API without retention.</li>
        <li><b>Ollama (<code>ollama</code>):</b> Calls your local endpoint (<code>http://localhost:11434</code>).</li>
        <li><b>External APIs (<code>groq</code>, <code>gemini</code>, <code>openai</code>, <code>openrouter</code>):</b> Connects directly using your browser-stored API key.</li>
      </ul>
    </div>

    <div class="section">
      <h2>Local Storage</h2>
      <p>Browser <code>localStorage</code> (<code>desynt_cf_cfg</code>, <code>skew_theme</code>) stores your engine, tone, theme, and optional API keys locally. The CLI writes settings to <code>~/.skew-cli.json</code>.</p>
    </div>
  </main>

  <footer>SKEW · Zero-Retention</footer>
  <script>
    try {
      const t = localStorage.getItem('skew_theme') || 'dark';
      const root = document.getElementById('htmlRoot');
      const meta = document.getElementById('metaThemeColor');
      if (t === 'light') {
        root.classList.remove('dark');
        root.classList.add('light');
        if (meta) meta.content = '#fafafa';
      }
    } catch {}
  </script>
</body>
</html>`;
}
