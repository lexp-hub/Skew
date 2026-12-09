/**
 * SKEW - Minimalist Editorial Workspace UI
 * Embedded directly in the Cloudflare Worker with zero external runtime dependencies.
 */

import { ALL_AUDIT_CLICHES } from './lexicon';

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 36" width="76" height="24" aria-label="SKEW">
  <rect width="118" height="36" fill="var(--accent)" rx="7"/>
  <text x="59" y="24" fill="var(--accent-text)" font-family="'JetBrains Mono', ui-monospace, Menlo, monospace" font-size="18" font-weight="800" letter-spacing="2.4" text-anchor="middle">SKEW</text>
</svg>`;

export function renderDashboardHTML(): string {
  const clientClichesJson = JSON.stringify(ALL_AUDIT_CLICHES.map(c => c.phrase));
  return `<!DOCTYPE html>
<html lang="en" class="dark" id="htmlRoot">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#1e222a" id="metaThemeColor">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>SKEW — Text Humanizer</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }

    :root {
      --bg: #1e222a;
      --surface: #252a34;
      --surface-2: #2e3440;
      --surface-hover: #363d4b;
      --border: rgba(216, 222, 233, 0.09);
      --border-strong: rgba(216, 222, 233, 0.16);
      --text: #e5e9f0;
      --text-secondary: #b8c2d1;
      --muted: #7f8b9f;
      --accent: #88c0d0;
      --accent-hover: #9bcdd9;
      --accent-soft: rgba(136, 192, 208, 0.12);
      --accent-text: #1a1e26;
      --ok: #a3be8c;
      --ok-soft: rgba(163, 190, 140, 0.14);
      --warn: #ebcb8b;
      --warn-soft: rgba(235, 203, 139, 0.14);
      --danger: #bf616a;
      --danger-soft: rgba(191, 97, 106, 0.16);
      --radius-lg: 12px;
      --radius-md: 8px;
      --radius-sm: 6px;
      --sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.18);
      --shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.42);
    }

    html.light {
      --bg: #f3f5f8;
      --surface: #ffffff;
      --surface-2: #e9edf3;
      --surface-hover: #dfe5ee;
      --border: rgba(30, 34, 42, 0.09);
      --border-strong: rgba(30, 34, 42, 0.16);
      --text: #1f2430;
      --text-secondary: #434c5e;
      --muted: #6c778a;
      --accent: #4c7499;
      --accent-hover: #3f6385;
      --accent-soft: rgba(76, 116, 153, 0.11);
      --accent-text: #ffffff;
      --ok: #4d7c4f;
      --ok-soft: rgba(77, 124, 79, 0.12);
      --warn: #b4742a;
      --warn-soft: rgba(180, 116, 42, 0.12);
      --danger: #b84a54;
      --danger-soft: rgba(184, 74, 84, 0.12);
      --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.05);
      --shadow-lg: 0 16px 40px rgba(15, 23, 42, 0.14);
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
    ::-webkit-scrollbar-thumb:hover { background: var(--muted); }

    /* Top Bar */
    header {
      background: var(--bg);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 40;
      user-select: none;
    }
    .header-inner {
      max-width: 1320px;
      margin: 0 auto;
      height: 54px;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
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
      border-radius: 999px;
      color: var(--text-secondary);
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 220px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      transition: border-color 0.15s, color 0.15s, background 0.15s;
      touch-action: manipulation;
    }
    .engine-pill:hover {
      border-color: var(--border-strong);
      color: var(--text);
      background: var(--surface-2);
    }
    .engine-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      flex-shrink: 0;
    }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Segmented control */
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
      padding: 5px 10px;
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
    .seg-group.strength button.active {
      background: var(--accent-soft);
      color: var(--accent);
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
      padding: 6px 26px 6px 10px;
      cursor: pointer;
      outline: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237f8b9f' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 8px center;
      transition: border-color 0.15s, color 0.15s;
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
      width: 32px;
      height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
      touch-action: manipulation;
    }
    .icon-btn:hover {
      background: var(--surface-2);
      border-color: var(--border-strong);
      color: var(--text);
    }

    /* Main Workspace */
    main {
      flex: 1;
      width: 100%;
      max-width: 1320px;
      margin: 0 auto;
      padding: 18px 24px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* Error & subtle progress */
    .error-banner {
      display: none;
      background: var(--danger-soft);
      border: 1px solid rgba(191, 97, 106, 0.35);
      border-radius: var(--radius-md);
      color: var(--danger);
      padding: 10px 14px;
      font-size: 13px;
      font-weight: 500;
    }

    .progress-strip {
      display: none;
      align-items: center;
      gap: 12px;
      padding: 8px 14px;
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
      color: var(--accent);
      white-space: nowrap;
    }
    .progress-track {
      flex: 1;
      height: 3px;
      background: var(--surface-2);
      border-radius: 999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--accent);
      border-radius: 999px;
      transition: width 0.3s ease;
    }

    .workspace {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      min-height: clamp(420px, 62dvh, 720px);
    }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .panel-input:focus-within {
      border-color: rgba(136, 192, 208, 0.45);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    .panel-header {
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 44px;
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
      gap: 4px;
      flex-wrap: wrap;
    }

    .ghost-btn {
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      color: var(--muted);
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 500;
      padding: 4px 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      transition: background 0.12s, color 0.12s, border-color 0.12s;
      touch-action: manipulation;
    }
    .ghost-btn:hover {
      background: var(--surface-2);
      color: var(--text);
    }
    .ghost-btn.subtle-accent { color: var(--accent); }
    .ghost-btn.subtle-accent:hover { background: var(--accent-soft); }

    .badge-cliche {
      display: none;
      background: var(--danger-soft);
      color: var(--danger);
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
    }

    .editor-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      position: relative;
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
      line-height: 1.7;
      padding: 16px 18px;
      resize: none;
    }
    textarea::placeholder { color: var(--muted); opacity: 0.72; }

    .panel-footer {
      padding: 8px 16px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
      flex-wrap: wrap;
    }
    .stat-group {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .stat-sep { opacity: 0.4; }

    /* Output Tabs */
    .tab-bar {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      background: var(--bg);
      padding: 2px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
    }
    .tab-btn {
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
    .tab-btn:hover { color: var(--text); }
    .tab-btn.active {
      background: var(--surface-2);
      color: var(--text);
      font-weight: 600;
    }

    /* Diff View */
    .diff-container {
      padding: 16px 18px;
      overflow-y: auto;
      font-family: var(--sans);
      font-size: 14.5px;
      line-height: 1.75;
      white-space: pre-wrap;
      flex: 1;
      color: var(--text);
    }
    .diff-ins {
      background: var(--ok-soft);
      color: var(--ok);
      border-radius: 4px;
      padding: 1px 3px;
    }
    .diff-del {
      background: var(--danger-soft);
      color: var(--danger);
      text-decoration: line-through;
      border-radius: 4px;
      padding: 1px 3px;
      opacity: 0.85;
    }

    /* Unified Check View */
    .check-container {
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
      font-size: 13px;
    }
    .check-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .check-card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 14px;
    }
    .check-card-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--muted);
      letter-spacing: 0.3px;
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .score-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin: 2px 0 6px;
    }
    .score-big {
      font-family: var(--mono);
      font-size: 26px;
      font-weight: 700;
      color: var(--accent);
    }
    .score-before {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--muted);
    }
    .verdict-pill {
      display: inline-block;
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
    }
    .signal-item { margin-top: 6px; }
    .signal-item:first-of-type { margin-top: 2px; }
    .signal-head {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--text-secondary);
      margin-bottom: 4px;
    }
    .signal-head span:last-child { font-family: var(--mono); font-size: 11px; color: var(--text); }
    .bar-track {
      height: 5px;
      background: var(--surface-2);
      border-radius: 999px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 999px;
      transition: width 0.35s ease;
    }

    .findings-list {
      color: var(--text-secondary);
      font-size: 12.5px;
      line-height: 1.55;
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
      margin-top: 8px;
    }
    .cliche-chip {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 2px 8px;
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--text-secondary);
      text-decoration: line-through;
      opacity: 0.85;
    }

    .heat-legend {
      display: flex;
      gap: 12px;
      font-size: 11px;
      color: var(--muted);
      margin-bottom: 8px;
      flex-wrap: wrap;
    }
    .heat-dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-right: 4px;
      vertical-align: middle;
    }
    .heat-text {
      line-height: 1.8;
      font-size: 13.5px;
      color: var(--text);
    }
    .heat-sent {
      padding: 1px 4px;
      border-radius: 4px;
      cursor: help;
    }
    .heat-sent.human { background: var(--ok-soft); border-bottom: 1.5px solid var(--ok); }
    .heat-sent.mixed { background: var(--warn-soft); border-bottom: 1.5px solid var(--warn); }
    .heat-sent.ai { background: var(--danger-soft); border-bottom: 1.5px solid var(--danger); }

    .ext-note {
      display: none;
      margin-bottom: 8px;
      padding: 7px 10px;
      background: var(--warn-soft);
      border-radius: var(--radius-sm);
      color: var(--warn);
      font-size: 11.5px;
      line-height: 1.45;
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
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: border-color 0.14s, color 0.14s, background 0.14s;
      touch-action: manipulation;
    }
    .ext-pill:hover {
      border-color: var(--accent);
      color: var(--accent);
      background: var(--accent-soft);
    }

    /* Action Bar */
    .action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 2px 0;
    }
    .action-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .action-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .kbd-hint {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .kbd-hint kbd {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 2px 6px;
      font-family: inherit;
      font-size: 10.5px;
      color: var(--text-secondary);
    }

    .toggle-pill {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      color: var(--muted);
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 500;
      padding: 5px 11px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.14s ease;
      touch-action: manipulation;
    }
    .toggle-pill:hover { border-color: var(--border-strong); color: var(--text); }
    .toggle-pill.active {
      background: var(--accent-soft);
      border-color: rgba(136, 192, 208, 0.35);
      color: var(--accent);
    }
    .toggle-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.85;
    }

    .btn-secondary {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-family: var(--sans);
      font-size: 13px;
      font-weight: 500;
      padding: 9px 14px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.14s, border-color 0.14s, color 0.14s;
      touch-action: manipulation;
    }
    .btn-secondary:hover {
      background: var(--surface-2);
      border-color: var(--border-strong);
      color: var(--text);
    }

    .btn-primary {
      background: var(--accent);
      color: var(--accent-text);
      border: none;
      border-radius: var(--radius-md);
      font-family: var(--sans);
      font-size: 13.5px;
      font-weight: 600;
      padding: 9px 22px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      transition: background 0.14s ease, transform 0.12s ease, opacity 0.14s ease;
      touch-action: manipulation;
    }
    .btn-primary:hover { background: var(--accent-hover); transform: translateY(-0.5px); }
    .btn-primary:active { transform: translateY(0); }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

    /* Minimal Footer */
    footer {
      border-top: 1px solid var(--border);
      padding: 10px 24px;
    }
    .footer-inner {
      max-width: 1320px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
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
      background: rgba(15, 18, 24, 0.65);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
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
      box-shadow: var(--shadow-lg);
      max-width: 540px;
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
      font-size: 14px;
      font-weight: 600;
    }
    .modal-body {
      padding: 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-size: 13px;
    }
    .modal-foot {
      padding: 12px 18px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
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
    .form-group input[type="password"],
    .form-group select {
      width: 100%;
      background: var(--bg);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: var(--sans);
      font-size: 13px;
      padding: 9px 12px;
      outline: none;
      transition: border-color 0.14s;
    }
    .form-group input:focus, .form-group select:focus { border-color: var(--accent); }
    .form-group input[type="range"] { width: 100%; accent-color: var(--accent); cursor: pointer; }

    .provider-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .provider-btn {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: var(--sans);
      font-size: 12px;
      padding: 10px;
      cursor: pointer;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: border-color 0.14s, background 0.14s;
      touch-action: manipulation;
    }
    .provider-btn:hover { border-color: var(--border-strong); background: var(--surface-2); }
    .provider-btn b { font-weight: 600; font-size: 12px; }
    .provider-btn small { color: var(--muted); font-size: 11px; }
    .provider-btn.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .provider-btn.selected b { color: var(--accent); }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: var(--surface-2);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      color: var(--text);
      padding: 9px 14px;
      font-size: 12.5px;
      font-weight: 500;
      z-index: 200;
      opacity: 0;
      transform: translateY(6px);
      pointer-events: none;
      transition: opacity 0.16s ease, transform 0.16s ease;
    }
    .toast.show { opacity: 1; transform: translateY(0); }

    .mobile-only { display: none; }
    .mobile-pane-switch { display: none; }

    /* Responsive Mobile & Narrow Windows (<= 860px) */
    @media (max-width: 860px) {
      .header-inner { padding: 0 14px; height: 50px; }
      .desktop-only { display: none !important; }
      .engine-pill { max-width: 130px; font-size: 10.5px; }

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
        background: var(--accent-soft);
        color: var(--accent);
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
      #btnTestIt, #btnTestEn, #btnDownload { display: none; }

      textarea {
        min-height: clamp(240px, 50dvh, 480px);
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
      .action-left, #btnVerifyScan, #btnRepass { display: none !important; }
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
        padding: 10px 12px;
        cursor: pointer;
      }
      .btn-primary {
        width: 100%;
        padding: 11px 16px;
        font-size: 14px;
      }

      footer { display: none; }

      .modal-overlay { padding: 0; align-items: flex-end; }
      .modal-card {
        border-left: none;
        border-right: none;
        border-bottom: none;
        border-radius: 16px 16px 0 0;
        max-height: 88dvh;
      }
      .provider-grid { grid-template-columns: 1fr 1fr; }
      .check-grid { grid-template-columns: 1fr; }
      .toast { right: 14px; left: 14px; text-align: center; }
    }
  </style>
</head>
<body>

  <header>
    <div class="header-inner">
      <div class="brand">
        <a href="/" class="brand-logo" title="SKEW">${BRAND_SVG}</a>
        <button class="engine-pill" id="pillConfig" title="Configure engine [F2]">
          <span class="engine-dot"></span>
          <span id="pillProviderLabel">Offline · Heuristic</span>
        </button>
      </div>

      <div class="toolbar">
        <div class="seg-group strength desktop-only" id="aggressionGroup" role="group" aria-label="Rewrite strength">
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
          <svg id="themeIconSun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          <svg id="themeIconMoon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>

        <button class="icon-btn" id="btnOpenSettings" title="Engine settings [F2]" aria-label="Engine settings">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main>
    <div id="errorBanner" class="error-banner"></div>

    <div id="progressWrapper" class="progress-strip">
      <span id="progressStepTitle" class="progress-label">Processing...</span>
      <div class="progress-track">
        <div class="progress-fill" id="progressBar"></div>
      </div>
      <span id="progressPercent" class="progress-label">0%</span>
    </div>

    <div class="mobile-pane-switch" id="mobilePaneSwitch">
      <button class="mobile-pane-btn active" data-pane="input">Original</button>
      <button class="mobile-pane-btn" data-pane="output">Result</button>
      <button class="mobile-pane-btn" data-pane="audit">Check</button>
    </div>

    <div class="workspace" id="workspaceGrid" data-mobile-pane="input">
      <!-- Original Input Panel -->
      <section class="panel panel-input">
        <div class="panel-header">
          <div class="panel-title">
            <span>Original</span>
            <span id="inputClicheBadge" class="badge-cliche">0 clichés</span>
          </div>
          <div class="panel-tools">
            <button class="ghost-btn" id="btnTestIt">Sample IT</button>
            <button class="ghost-btn" id="btnTestEn">Sample EN</button>
            <button class="ghost-btn" id="btnPaste">Paste</button>
            <button class="ghost-btn" id="btnClear">Clear</button>
          </div>
        </div>
        <div class="editor-container">
          <textarea id="inputText" placeholder="Paste text to humanize..."></textarea>
        </div>
        <div class="panel-footer">
          <span class="stat-group">
            <span><span id="inWords">0</span> words</span>
            <span class="stat-sep">·</span>
            <span><span id="inChars">0</span> chars</span>
          </span>
          <span class="stat-group">
            <span>Rhythm <span id="inBurst">0%</span></span>
            <span class="stat-sep">·</span>
            <span>Score <span id="inScore">--%</span></span>
          </span>
        </div>
      </section>

      <!-- Result Output Panel -->
      <section class="panel panel-output">
        <div class="panel-header">
          <div class="tab-bar" role="tablist">
            <button class="tab-btn active" data-tab="text" role="tab">Result</button>
            <button class="tab-btn" data-tab="diff" role="tab">Diff</button>
            <button class="tab-btn" data-tab="check" role="tab">Check</button>
          </div>
          <div class="panel-tools">
            <button class="ghost-btn subtle-accent" id="btnCopy">Copy</button>
            <button class="ghost-btn" id="btnDownload" title="Export Markdown">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
          </div>
        </div>

        <div class="editor-container">
          <textarea id="outputText" placeholder="Humanized text appears here..." readonly></textarea>
          <div id="diffView" class="diff-container" style="display:none;"></div>

          <div id="checkView" class="check-container" style="display:none;">
            <div class="check-grid">
              <div class="check-card">
                <div class="check-card-label">Human Style Estimate</div>
                <div class="score-row">
                  <span class="score-big" id="detHumanScore">--%</span>
                  <span class="score-before" id="auditScoreBeforeWrap" style="display:none;">from <span id="auditScoreBefore">--%</span></span>
                </div>
                <span id="detVerdictBadge" class="verdict-pill">Ready</span>
              </div>

              <div class="check-card">
                <div class="check-card-label">Key Signals</div>
                <div class="signal-item">
                  <div class="signal-head">
                    <span>Sentence rhythm</span>
                    <span id="auditBurstDiff">--</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill" id="auditBurstBar" style="width:0%;"></div></div>
                </div>
                <div class="signal-item">
                  <div class="signal-head">
                    <span>Lexical variety</span>
                    <span id="auditLexDiff">--</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill" id="auditLexBar" style="width:0%;"></div></div>
                </div>
              </div>
            </div>

            <div id="neuralDetectorBox" class="check-card" style="display:none;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="check-card-label" style="margin:0;">Neural Detector (RoBERTa)</span>
                <span id="neuralDetBadge" style="font-family:var(--mono); font-size:12px; font-weight:700; color:var(--accent);">--</span>
              </div>
              <div id="neuralDetSub" style="color:var(--muted); font-size:12px; margin-top:4px;"></div>
            </div>

            <div class="check-card">
              <div class="check-card-label">Local Pre-Check Findings</div>
              <div id="detIssuesList" class="findings-list">Run Humanize or Check to inspect pacing, lexical variety, and AI phrasing.</div>
              <div id="auditClichesList" class="cliche-tags" style="display:none;"></div>
              <div id="iterationHistoryBox" style="display:none; margin-top:10px; padding-top:8px; border-top:1px solid var(--border);">
                <div class="check-card-label" style="margin-bottom:4px;">Auto-Refine Passes</div>
                <div id="iterationHistoryList" style="font-size:12px; color:var(--text-secondary);"></div>
              </div>
            </div>

            <div class="check-card">
              <div class="check-card-label">Sentence Heatmap</div>
              <div class="heat-legend">
                <span><span class="heat-dot" style="background:var(--ok);"></span>Natural</span>
                <span><span class="heat-dot" style="background:var(--warn);"></span>Mixed</span>
                <span><span class="heat-dot" style="background:var(--danger);"></span>Likely AI</span>
              </div>
              <div id="detHeatmapContainer" class="heat-text" style="color:var(--muted);">Hover any sentence after running a check for details.</div>
            </div>

            <div class="check-card">
              <div class="check-card-label">Verify Externally (Copy + Open)</div>
              <div id="extCharWarning" class="ext-note"></div>
              <div class="ext-row">
                <button class="ext-pill" data-detector-url="https://copyleaks.com/ai-content-detector" data-detector-name="Copyleaks">Copyleaks ↗</button>
                <button class="ext-pill" data-detector-url="https://gptzero.me/" data-detector-name="GPTZero">GPTZero ↗</button>
                <button class="ext-pill" data-detector-url="https://www.zerogpt.com/" data-detector-name="ZeroGPT">ZeroGPT ↗</button>
                <button class="ext-pill" data-detector-url="https://quillbot.com/ai-content-detector" data-detector-name="QuillBot">QuillBot ↗</button>
                <button class="ext-pill" data-detector-url="https://sapling.ai/ai-content-detector" data-detector-name="Sapling">Sapling ↗</button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-footer">
          <span class="stat-group">
            <span><span id="outWords">0</span> words</span>
            <span class="stat-sep">·</span>
            <span><span id="outChars">0</span> chars</span>
          </span>
          <span class="stat-group">
            <span>Rhythm <span id="outBurst">0%</span></span>
            <span class="stat-sep">·</span>
            <span id="latencyTag">Ready</span>
          </span>
        </div>
      </section>
    </div>

    <!-- Action Bar -->
    <div class="action-bar">
      <div class="action-left">
        <span class="kbd-hint"><kbd>Ctrl</kbd> + <kbd>Enter</kbd></span>
        <button class="toggle-pill active" id="btnToggleAutoRefine" title="Run multiple passes until quality target is met">
          <span class="toggle-dot"></span>
          <span id="autoRefineLabel">Auto-Refine: On</span>
        </button>
      </div>
      <div class="action-right">
        <button class="mobile-only" id="btnMobAggCycle" title="Switch strength">Balanced ▾</button>
        <button class="btn-secondary" id="btnRepass" style="display:none;">Re-pass</button>
        <button class="btn-secondary" id="btnVerifyScan"><span id="verifyScanLabel">Check</span></button>
        <button class="btn-primary" id="btnRun">
          <span>Humanize</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>
        </button>
      </div>
    </div>
  </main>

  <footer>
    <div class="footer-inner">
      ${getArrowHintHTML()}
      <a href="/privacy">Privacy</a>
    </div>
  </footer>

  <div id="toast" class="toast"></div>

  <!-- Engine Settings Modal -->
  <div class="modal-overlay" id="settingsModal">
    <div class="modal-card">
      <div class="modal-head">
        <span>Engine Configuration</span>
        <button class="icon-btn" id="btnCloseSettings" aria-label="Close" style="width:28px; height:28px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Engine <span>— where rewriting runs</span></label>
          <div class="provider-grid">
            <button class="provider-btn selected" data-prov="heuristic"><b>Offline</b><small>Heuristic NLP</small></button>
            <button class="provider-btn" data-prov="cf-ai"><b>Cloudflare AI</b><small>Workers GPU</small></button>
            <button class="provider-btn" data-prov="ollama"><b>Ollama</b><small>Local 127.0.0.1</small></button>
            <button class="provider-btn" data-prov="groq"><b>Groq</b><small>Llama 3.3 70B</small></button>
            <button class="provider-btn" data-prov="gemini"><b>Gemini</b><small>Google API</small></button>
            <button class="provider-btn" data-prov="openrouter"><b>OpenRouter</b><small>Multi-model</small></button>
          </div>
        </div>

        <div class="form-group" id="cfgModelGroup">
          <label>Model <span>— model identifier</span></label>
          <input type="text" id="cfgModel" list="modelSuggestions" value="@cf/mistralai/mistral-small-3.1-24b-instruct" placeholder="Model name...">
          <datalist id="modelSuggestions">
            <option value="@cf/mistralai/mistral-small-3.1-24b-instruct">CF: Mistral Small 3.1 24B</option>
            <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">CF: Llama 3.3 70B Fast</option>
            <option value="@cf/openai/gpt-oss-120b">CF: GPT-OSS 120B</option>
            <option value="@cf/meta/llama-4-scout-17b-16e-instruct">CF: Llama 4 Scout 17B</option>
            <option value="gemma2:9b">Ollama: Gemma 2 9B</option>
            <option value="qwen2.5:7b">Ollama: Qwen 2.5 7B</option>
            <option value="gemma3:12b">Ollama: Gemma 3 12B</option>
            <option value="llama-3.3-70b-versatile">Groq: Llama 3.3 70B</option>
            <option value="gemini-2.0-flash">Gemini: 2.0 Flash</option>
          </datalist>
        </div>

        <div class="form-group" id="cfgOllamaGroup" style="display:none;">
          <label>Ollama URL</label>
          <input type="text" id="cfgOllamaUrl" value="http://localhost:11434" placeholder="http://localhost:11434">
        </div>

        <div class="form-group" id="cfgApiKeyGroup" style="display:none;">
          <label>API Key <span>— stored only in your browser</span></label>
          <input type="password" id="cfgApiKey" value="" placeholder="Paste provider API key...">
        </div>

        <div class="form-group" id="cfgTempGroup">
          <label>Temperature (<span id="tempVal">0.8</span>) <span>— LLM variation</span></label>
          <input type="range" id="cfgTemp" min="0.2" max="1.2" step="0.05" value="0.8">
        </div>

        <div class="form-group">
          <label>Hugging Face Token <span>— optional for RoBERTa check</span></label>
          <input type="password" id="cfgHfToken" value="" placeholder="hf_... (optional)">
        </div>
      </div>
      <div class="modal-foot">
        <a href="/privacy" style="color:var(--muted); font-size:12px; text-decoration:none;">Data &amp; Privacy</a>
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

    // Theme management
    const htmlRoot = document.getElementById('htmlRoot');
    const metaTheme = document.getElementById('metaThemeColor');
    const iconSun = document.getElementById('themeIconSun');
    const iconMoon = document.getElementById('themeIconMoon');

    function applyTheme(theme) {
      if (theme === 'light') {
        htmlRoot.classList.remove('dark');
        htmlRoot.classList.add('light');
        if (metaTheme) metaTheme.content = '#f3f5f8';
        if (iconSun) iconSun.style.display = 'block';
        if (iconMoon) iconMoon.style.display = 'none';
      } else {
        htmlRoot.classList.remove('light');
        htmlRoot.classList.add('dark');
        if (metaTheme) metaTheme.content = '#1e222a';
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
      showToast(isLight ? 'Dark theme' : 'Light theme');
    });

    let toastTimer = null;
    function showToast(msg) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.innerText = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
    }

    // Application state
    const state = {
      mode: 'natural',
      aggression: 'medium',
      activeTab: 'text',
      provider: 'heuristic',
      model: 'precision-nlp-engine',
      apiKey: '',
      hfToken: '',
      ollamaUrl: 'http://localhost:11434',
      temperature: 0.8,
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

    const ALLOWED_PROVIDERS = ['heuristic', 'cf-ai', 'ollama', 'groq', 'gemini', 'openrouter'];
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

    try {
      const saved = localStorage.getItem('desynt_cf_cfg');
      if (saved) Object.assign(state, JSON.parse(saved));
      if (!ALLOWED_PROVIDERS.includes(state.provider)) {
        state.provider = 'heuristic';
        state.model = 'precision-nlp-engine';
      }
      if (!ALLOWED_MODES.includes(state.mode)) state.mode = 'natural';
      if (!ALLOWED_AGG.includes(state.aggression)) state.aggression = 'medium';
    } catch {}

    function updatePill() {
      const el = document.getElementById('pillProviderLabel');
      if (!el) return;
      if (state.provider === 'heuristic') {
        el.innerText = 'Offline · Heuristic';
        return;
      }
      const shortModel = (state.model || '').split('/').pop() || state.model;
      const names = { 'cf-ai': 'CF-AI', ollama: 'Ollama', groq: 'Groq', gemini: 'Gemini', openrouter: 'OpenRouter' };
      el.innerText = (names[state.provider] || state.provider) + ' · ' + shortModel;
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
      const autoBtn = document.getElementById('btnToggleAutoRefine');
      const autoLbl = document.getElementById('autoRefineLabel');
      if (autoBtn) autoBtn.classList.toggle('active', !!state.autoRefine);
      if (autoLbl) autoLbl.innerText = state.autoRefine ? 'Auto-Refine: On' : 'Auto-Refine: Off';
    }
    syncToolbarState();

    // Escaped word diff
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
      const val = str || '';
      const wEl = document.getElementById('outWords');
      const cEl = document.getElementById('outChars');
      if (wEl) wEl.innerText = countWords(val);
      if (cEl) cEl.innerText = val.length;
    }

    const CLICHES = ${clientClichesJson};
    function updateInputStats() {
      const val = inputText.value || '';
      document.getElementById('inWords').innerText = countWords(val);
      document.getElementById('inChars').innerText = val.length;

      const lower = val.toLowerCase().replace(/[\\u2018\\u2019]/g, "'");
      const found = CLICHES.filter(c => lower.includes(c));
      const badge = document.getElementById('inputClicheBadge');
      if (found.length > 0) {
        badge.style.display = 'inline-block';
        badge.innerText = found.length + (found.length === 1 ? ' cliché' : ' clichés');
      } else {
        badge.style.display = 'none';
      }

      const sentences = val.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
      let burst = 0;
      if (sentences.length > 1) {
        const lens = sentences.map(s => countWords(s)).filter(n => n > 0);
        if (lens.length > 1) {
          const avg = lens.reduce((a, b) => a + b, 0) / lens.length;
          const vari = lens.reduce((acc, l) => acc + Math.pow(l - avg, 2), 0) / lens.length;
          burst = avg > 0 ? Math.min(95, Math.round((Math.sqrt(vari) / avg) * 100)) : 0;
        }
      }
      document.getElementById('inBurst').innerText = burst + '%';

      const inScoreEl = document.getElementById('inScore');
      if (inScoreEl) {
        if (!val.trim()) {
          inScoreEl.innerText = '--%';
          inScoreEl.style.color = 'var(--muted)';
        } else {
          const est = Math.max(5, Math.min(95, 65 + Math.round(burst * 0.25) - found.length * 14));
          inScoreEl.innerText = est + '%';
          inScoreEl.style.color = est >= 70 ? 'var(--ok)' : (est >= 40 ? 'var(--warn)' : 'var(--danger)');
        }
      }
    }
    ['input', 'keyup', 'change', 'compositionend'].forEach(ev => inputText.addEventListener(ev, updateInputStats));
    inputText.addEventListener('paste', () => setTimeout(updateInputStats, 10));
    updateInputStats();

    // Strength & Tone controls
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

    // Tabs (Result | Diff | Check)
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
      if (tab === 'check' && !outputText.value.trim() && inputText.value.trim()) {
        runDetectorScan();
      }
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        switchOutputTab(tab);
        if (tab === 'check') runDetectorScan();
      });
    });

    // Mobile pane switcher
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

    // External detectors (Copy + Open)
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
          showToast('Copied text — paste it into ' + name);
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
        warnEl.innerText = 'Short text (' + len + '/300 chars): Copyleaks requires at least 300 characters to scan.';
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
        scoreEl.style.color = 'var(--ok)';
      } else if (det.humanScore >= 45) {
        badge.innerText = 'Mixed';
        badge.style.color = 'var(--warn)';
        badge.style.background = 'var(--warn-soft)';
        scoreEl.style.color = 'var(--warn)';
      } else {
        badge.innerText = 'Likely AI';
        badge.style.color = 'var(--danger)';
        badge.style.background = 'var(--danger-soft)';
        scoreEl.style.color = 'var(--danger)';
      }

      const bDiff = document.getElementById('auditBurstDiff');
      const bBar = document.getElementById('auditBurstBar');
      const lDiff = document.getElementById('auditLexDiff');
      const lBar = document.getElementById('auditLexBar');

      if (origMetrics && humMetrics) {
        bDiff.innerText = origMetrics.burstinessScore + '% → ' + det.burstinessScore + '%';
        lDiff.innerText = origMetrics.lexicalDiversity + '% → ' + det.lexicalDiversity + '%';
      } else {
        bDiff.innerText = det.burstinessScore + '%';
        lDiff.innerText = det.lexicalDiversity + '%';
      }
      bBar.style.width = det.burstinessScore + '%';
      lBar.style.width = det.lexicalDiversity + '%';

      const issuesEl = document.getElementById('detIssuesList');
      if (Array.isArray(det.issues) && det.issues.length > 0) {
        issuesEl.innerHTML = '<ul>' + det.issues.map(iss => '<li>' + escapeHtml(iss) + '</li>').join('') + '</ul>';
      } else {
        issuesEl.innerHTML = '<span style="color:var(--ok); font-weight:500;">No obvious AI markers flagged by the local pre-check.</span>';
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
        heatContainer.style.color = 'var(--text)';
        heatContainer.innerHTML = det.sentences.map(s => {
          const reasonsText = s.reasons && s.reasons.length > 0 ? ' — ' + s.reasons.join(', ') : '';
          const title = escapeHtml('AI risk: ' + s.aiProbability + '%' + reasonsText);
          const cls = ['human', 'mixed', 'ai'].includes(s.classification) ? s.classification : 'mixed';
          return '<span class="heat-sent ' + cls + '" title="' + title + '">' + escapeHtml(s.text) + '</span> ';
        }).join('');
      } else {
        heatContainer.innerText = 'No sentences detected.';
      }

      const neuralBox = document.getElementById('neuralDetectorBox');
      const neuralBadge = document.getElementById('neuralDetBadge');
      const neuralSub = document.getElementById('neuralDetSub');
      if (det.neuralDetector && det.neuralDetector.available) {
        neuralBox.style.display = 'block';
        const ns = det.neuralDetector.humanScore;
        neuralBadge.innerText = ns + '% human (' + det.neuralDetector.verdict + ')';
        neuralBadge.style.color = ns >= 75 ? 'var(--ok)' : ns >= 45 ? 'var(--warn)' : 'var(--danger)';
        neuralSub.innerText = det.neuralDetector.model + ' · AI probability: ' + det.neuralDetector.aiScore + '%';
      } else {
        neuralBox.style.display = 'none';
      }
    }

    async function runDetectorScan() {
      const textToScan = outputText.value.trim() || inputText.value.trim();
      updateExternalCharWarning(textToScan);
      if (!textToScan) return;

      const scanLabel = document.getElementById('verifyScanLabel');
      if (scanLabel) scanLabel.innerText = 'Checking...';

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
      } finally {
        if (scanLabel) scanLabel.innerText = 'Check';
      }
    }

    document.getElementById('btnVerifyScan').addEventListener('click', () => {
      switchOutputTab('check');
      setMobilePane('audit', true);
      runDetectorScan();
    });

    // Auto-Refine toggle
    document.getElementById('btnToggleAutoRefine').addEventListener('click', () => {
      state.autoRefine = !state.autoRefine;
      syncToolbarState();
      persistConfig();
    });

    // Quick input actions
    document.getElementById('btnTestIt').addEventListener('click', () => { inputText.value = SAMPLE_IT; updateInputStats(); });
    document.getElementById('btnTestEn').addEventListener('click', () => { inputText.value = SAMPLE_EN; updateInputStats(); });
    document.getElementById('btnClear').addEventListener('click', () => { inputText.value = ''; updateInputStats(); });
    document.getElementById('btnPaste').addEventListener('click', async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (t) { inputText.value = t; updateInputStats(); }
      } catch {
        showToast('Clipboard access unavailable');
      }
    });

    // Copy & Export
    document.getElementById('btnCopy').addEventListener('click', async () => {
      if (!outputText.value) return;
      try {
        await navigator.clipboard.writeText(outputText.value);
        const b = document.getElementById('btnCopy');
        b.innerText = 'Copied';
        showToast('Copied to clipboard');
        setTimeout(() => { b.innerText = 'Copy'; }, 1500);
      } catch {
        showToast('Copy failed');
      }
    });

    document.getElementById('btnDownload').addEventListener('click', () => {
      if (!outputText.value) return;
      const blob = new Blob([outputText.value], { type: 'text/markdown' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'skew-humanized.md';
      a.click();
    });

    // Re-pass
    document.getElementById('btnRepass').addEventListener('click', () => {
      if (!outputText.value) return;
      inputText.value = outputText.value;
      outputText.value = '';
      updateInputStats();
      updateOutputStats('');
      document.getElementById('outBurst').innerText = '0%';
      document.getElementById('btnRepass').style.display = 'none';
      switchOutputTab('text');
      showToast('Moved output back to input');
    });

    // Run Humanizer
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
      progressStepTitle.innerText = state.autoRefine ? 'Refining text...' : 'Rewriting text...';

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
        document.getElementById('latencyTag').innerText = latency + 'ms';

        if (!res.ok) throw new Error(data.error || 'Processing error');

        clearInterval(progressTimer);
        progressBar.style.width = '100%';
        progressPercent.innerText = '100%';
        const finalScore = data.detection?.humanScore || data.humanizedMetrics?.humanScore || 85;
        progressStepTitle.innerText = 'Done · ' + finalScore + '% natural (' + latency + 'ms)';
        setTimeout(() => progressWrapper.classList.remove('visible'), 1600);

        outputText.value = data.humanizedText;
        updateOutputStats(data.humanizedText);
        if (window.innerWidth <= 860) {
          setMobilePane('output', true);
        }
        if (data.detection) {
          document.getElementById('outBurst').innerText = data.detection.burstinessScore + '%';
        }
        document.getElementById('btnRepass').style.display = 'inline-flex';

        updateExternalCharWarning(data.humanizedText);
        if (data.detection) {
          renderDetectorUI(data.detection, data.originalMetrics, data.humanizedMetrics, data.originalDetection);

          const iterBox = document.getElementById('iterationHistoryBox');
          const iterList = document.getElementById('iterationHistoryList');
          if (data.iterations && data.iterations.length > 1) {
            iterBox.style.display = 'block';
            iterList.innerHTML = data.iterations.map(it => {
              const color = it.humanScore >= 75 ? 'var(--ok)' : it.humanScore >= 45 ? 'var(--warn)' : 'var(--danger)';
              return '<div style="display:flex; justify-content:space-between; padding:3px 0;">' +
                '<span>Pass ' + Number(it.pass) + '</span>' +
                '<span style="font-family:var(--mono); color:' + color + ';">' + Number(it.humanScore) + '% natural · rhythm ' + Number(it.burstinessScore) + '%</span>' +
              '</div>';
            }).join('');
          } else {
            iterBox.style.display = 'none';
          }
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
        btnRun.innerHTML = '<span>Humanize</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>';
      }
    }
    btnRun.addEventListener('click', runHumanize);

    // Keyboard shortcuts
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

    // Settings Modal
    function toggleModelGroup(prov) {
      const isHeuristic = prov === 'heuristic';
      const grp = document.getElementById('cfgModelGroup');
      const tempGrp = document.getElementById('cfgTempGroup');
      const ollamaGrp = document.getElementById('cfgOllamaGroup');
      const keyGrp = document.getElementById('cfgApiKeyGroup');
      if (grp) grp.style.display = isHeuristic ? 'none' : 'block';
      if (tempGrp) tempGrp.style.display = isHeuristic ? 'none' : 'block';
      if (ollamaGrp) ollamaGrp.style.display = prov === 'ollama' ? 'block' : 'none';
      if (keyGrp) keyGrp.style.display = ['groq', 'gemini', 'openrouter'].includes(prov) ? 'block' : 'none';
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
      toggleModelGroup(state.provider);
    }

    document.getElementById('pillConfig').addEventListener('click', openModal);
    document.getElementById('btnOpenSettings').addEventListener('click', openModal);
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
          'cf-ai': '@cf/mistralai/mistral-small-3.1-24b-instruct',
          ollama: 'gemma2:9b',
          groq: 'llama-3.3-70b-versatile',
          gemini: 'gemini-2.0-flash',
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
      persistConfig();
      updatePill();
      settingsModal.classList.remove('open');
      showToast('Configuration saved');
    });
  </script>
  ${getGravityEasterEggScript('.panel, .action-bar, header, footer')}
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
  <meta name="theme-color" content="#1e222a" id="metaThemeColor">
  <title>SKEW — Data &amp; Privacy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #1e222a;
      --surface: #252a34;
      --surface-2: #2e3440;
      --border: rgba(216, 222, 233, 0.09);
      --border-strong: rgba(216, 222, 233, 0.16);
      --accent: #88c0d0;
      --accent-text: #1a1e26;
      --text: #e5e9f0;
      --text-secondary: #b8c2d1;
      --muted: #7f8b9f;
      --sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    html.light {
      --bg: #f3f5f8;
      --surface: #ffffff;
      --surface-2: #e9edf3;
      --border: rgba(30, 34, 42, 0.09);
      --border-strong: rgba(30, 34, 42, 0.16);
      --accent: #4c7499;
      --accent-text: #ffffff;
      --text: #1f2430;
      --text-secondary: #434c5e;
      --muted: #6c778a;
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
      max-width: 780px;
      margin: 0 auto;
      height: 54px;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
    .btn-back {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-secondary);
      padding: 6px 12px;
      font-size: 12.5px;
      font-weight: 500;
      text-decoration: none;
      transition: border-color 0.15s, color 0.15s;
    }
    .btn-back:hover { border-color: var(--border-strong); color: var(--text); }
    main {
      max-width: 780px;
      width: 100%;
      margin: 32px auto;
      padding: 0 20px;
      flex: 1;
    }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 6px; letter-spacing: -0.3px; }
    .subtitle { color: var(--muted); font-size: 13.5px; margin-bottom: 24px; }
    .section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
      margin-bottom: 12px;
    }
    .section h2 {
      font-size: 14px;
      font-weight: 600;
      color: var(--accent);
      margin-bottom: 8px;
    }
    .section p, .section li {
      font-size: 13.5px;
      color: var(--text-secondary);
    }
    .section ul { padding-left: 18px; display: flex; flex-direction: column; gap: 6px; }
    code {
      font-family: var(--mono);
      color: var(--accent);
      background: var(--surface-2);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 12px;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 14px 20px;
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
      <a href="/" class="btn-back">← Back to SKEW</a>
    </div>
  </header>

  <main>
    <h1>Data Handling &amp; Privacy</h1>
    <p class="subtitle">How SKEW processes text, stores local preferences, and handles optional third-party engines.</p>

    <div class="section">
      <h2>Zero Server-Side Text Retention</h2>
      <p>SKEW does not maintain a database, user accounts, or analytics logs of submitted or rewritten text. Every request is processed transiently in memory and returned directly to your browser or terminal.</p>
    </div>

    <div class="section">
      <h2>Where Your Text Is Processed</h2>
      <ul>
        <li><b>Offline Engine (<code>heuristic</code>):</b> Runs deterministic NLP transformations with zero external network requests.</li>
        <li><b>Cloudflare Workers AI (<code>cf-ai</code>):</b> Text is sent over TLS to Cloudflare's Workers AI inference endpoint and discarded after response.</li>
        <li><b>Ollama Local (<code>ollama</code>):</b> Requests go exclusively to your local endpoint (<code>http://localhost:11434</code>). No text leaves your machine.</li>
        <li><b>External API Providers (<code>groq</code>, <code>gemini</code>, <code>openrouter</code>):</b> Text is transmitted directly to the selected provider using your API key, subject to that provider's privacy policy.</li>
      </ul>
    </div>

    <div class="section">
      <h2>Browser &amp; Local Storage</h2>
      <p>The web app uses browser <code>localStorage</code> (<code>desynt_cf_cfg</code> and <code>skew_theme</code>) only to remember your selected engine, tone, strength, theme, and any API key you enter. The CLI stores settings in <code>~/.skew-cli.json</code>. No tracking cookies or telemetry scripts are used.</p>
    </div>

    <div class="section">
      <h2>Local Pre-Check vs. External Detectors</h2>
      <p>SKEW's built-in check computes local stylistic heuristics (sentence rhythm, lexical variety, cliché density). It does not call Copyleaks, GPTZero, Turnitin, or Sapling APIs. Clicking an external detector button copies your text to the clipboard and opens that site in a new tab.</p>
    </div>
  </main>

  <footer>SKEW · Zero-Retention Text Humanizer</footer>
  <script>
    try {
      const t = localStorage.getItem('skew_theme') || 'dark';
      const root = document.getElementById('htmlRoot');
      const meta = document.getElementById('metaThemeColor');
      if (t === 'light') {
        root.classList.remove('dark');
        root.classList.add('light');
        if (meta) meta.content = '#f3f5f8';
      }
    } catch {}
  </script>
</body>
</html>`;
}

function getArrowHintHTML(): string {
  const arrow = (d: string) =>
    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const up = arrow('M12 19V5M5 12l7-7 7 7');
  const down = arrow('M12 5v14M5 12l7 7 7-7');
  const right = arrow('M5 12h14M12 5l7 7-7 7');
  const left = arrow('M19 12H5M12 5l-7 7 7 7');
  return `<span style="display:inline-flex;align-items:center;gap:5px;opacity:0.45;" title="Try the arrows">${up}${up}${down}${down}${right}${left}${right}${left}</span>`;
}

function getGravityEasterEggScript(selector: string): string {
  return `<script>
    (function() {
      const seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowRight','ArrowLeft','ArrowRight','ArrowLeft'];
      let idx = 0;
      let active = false;

      window.addEventListener('keydown', (e) => {
        if (active) {
          if (e.key === 'Escape') location.reload();
          return;
        }
        if (e.key === seq[idx]) {
          idx++;
          if (idx === seq.length) {
            idx = 0;
            startGravity();
          }
        } else {
          idx = e.key === seq[0] ? 1 : 0;
        }
      });

      function startGravity() {
        active = true;

        const els = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
        const bodies = els.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            el,
            x: r.left,
            y: r.top,
            w: r.width,
            h: r.height,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 2,
            rot: 0,
            vrot: (Math.random() - 0.5) * 0.08,
            dragging: false
          };
        });

        bodies.forEach((b) => {
          b.el.style.position = 'fixed';
          b.el.style.left = '0px';
          b.el.style.top = '0px';
          b.el.style.width = b.w + 'px';
          b.el.style.height = b.h + 'px';
          b.el.style.margin = '0';
          b.el.style.zIndex = '999';
          b.el.style.opacity = '0.32';
          b.el.style.pointerEvents = 'none';
          b.el.style.transition = 'opacity 0.5s ease';
        });

        const resetBtn = document.createElement('button');
        resetBtn.innerText = 'EXIT GAME [ESC]';
        resetBtn.style.cssText = 'position:fixed;top:14px;right:14px;z-index:2000;background:#88c0d0;color:#1a1e26;border:none;border-radius:8px;padding:8px 14px;font-family:var(--mono);font-size:11px;font-weight:700;cursor:pointer;';
        resetBtn.onclick = () => location.reload();
        document.body.appendChild(resetBtn);

        const hud = document.createElement('div');
        hud.style.cssText =
          'position:fixed;top:14px;left:20px;right:150px;z-index:2000;' +
          'display:flex;justify-content:space-between;align-items:center;' +
          'font-family:var(--mono);font-size:12px;font-weight:700;color:#d8dee9;pointer-events:none;';
        hud.innerHTML =
          '<span style="color:#88c0d0;">SKEW JUMP // A / D OR ARROWS TO STEER</span>' +
          '<span id="skewGameScore">SCORE 0000 · HI 0000</span>';
        document.body.appendChild(hud);

        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1650;pointer-events:auto;';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        const scoreEl = document.getElementById('skewGameScore');

        function resizeCanvas() {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let hi = Number(localStorage.getItem('skew_jump_hi') || 0);
        let score = 0;
        let gameOver = false;
        const keys = { left: false, right: false };

        const player = { x: 0, y: 0, w: 28, h: 30, vx: 0, vy: -12 };
        const platforms = [];
        const clouds = [
          { x: 120, y: 110, w: 52 },
          { x: 480, y: 180, w: 64 },
          { x: 860, y: 95, w: 48 },
          { x: 1180, y: 150, w: 56 }
        ];

        function laneBounds() {
          const laneW = Math.min(440, canvas.width - 32);
          const left = Math.round((canvas.width - laneW) / 2);
          return { left, right: left + laneW, width: laneW };
        }

        function spawnPlatform(y, prevX) {
          const lane = laneBounds();
          const w = 72 + Math.floor(Math.random() * 22);
          const boost = Math.random() < 0.15;
          const moving = !boost && Math.random() < Math.min(0.4, 0.12 + score * 0.0002);
          const maxShift = 180;
          const minX = Math.max(lane.left + 8, prevX - maxShift);
          const maxX = Math.min(lane.right - w - 8, prevX + maxShift);
          const x = minX + Math.random() * Math.max(10, maxX - minX);
          return {
            x,
            y,
            w,
            h: 10,
            boost,
            vx: moving ? (Math.random() < 0.5 ? 1.8 : -1.8) : 0
          };
        }

        function initGame() {
          score = 0;
          gameOver = false;
          platforms.length = 0;
          const cx = canvas.width / 2;
          platforms.push({ x: cx - 48, y: canvas.height - 140, w: 96, h: 10, boost: false, vx: 0 });
          let prevX = cx - 40;
          let y = canvas.height - 210;
          while (y > -60) {
            const p = spawnPlatform(y, prevX);
            platforms.push(p);
            prevX = p.x;
            y -= 58 + Math.random() * 26;
          }
          player.x = cx - player.w / 2;
          player.y = canvas.height - 175;
          player.vx = 0;
          player.vy = -12.6;
        }
        initGame();

        window.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') keys.left = true;
          if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') keys.right = true;
          if (gameOver && (ev.code === 'Space' || ev.key === 'ArrowUp')) {
            ev.preventDefault();
            initGame();
          }
        });
        window.addEventListener('keyup', (ev) => {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') keys.left = false;
          if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') keys.right = false;
        });
        canvas.addEventListener('touchmove', (ev) => {
          if (ev.touches[0]) {
            player.x = ev.touches[0].clientX - player.w / 2;
          }
        }, { passive: true });
        canvas.addEventListener('mousedown', () => { if (gameOver) initGame(); });

        function drawPixelJumper(x, y, vy) {
          const px = Math.round(x);
          const py = Math.round(y);
          const u = 4;
          ctx.fillStyle = '#88c0d0';
          ctx.fillRect(px + u, py, 5 * u, 4 * u);
          ctx.fillRect(px, py + 2 * u, 7 * u, 3 * u);
          ctx.fillStyle = '#1e222a';
          ctx.fillRect(px + 2 * u, py + u, u, u);
          ctx.fillRect(px + 4 * u, py + u, u, u);
          ctx.fillStyle = '#88c0d0';
          const legH = vy < 0 ? u : 2 * u;
          ctx.fillRect(px + u, py + 5 * u, u, legH);
          ctx.fillRect(px + 5 * u, py + 5 * u, u, legH);
        }

        function stepGame() {
          const lane = laneBounds();
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          ctx.fillStyle = 'rgba(216, 222, 233, 0.10)';
          for (const c of clouds) {
            c.x += 0.3;
            if (c.x > canvas.width + 20) c.x = -c.w - 20;
            ctx.fillRect(Math.round(c.x), c.y, c.w, 8);
            ctx.fillRect(Math.round(c.x) + 10, c.y - 6, c.w - 20, 6);
          }

          ctx.strokeStyle = 'rgba(67, 76, 94, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lane.left, 0);
          ctx.lineTo(lane.left, canvas.height);
          ctx.moveTo(lane.right, 0);
          ctx.lineTo(lane.right, canvas.height);
          ctx.stroke();

          if (!gameOver) {
            if (keys.left) player.vx = Math.max(-3.8, player.vx - 0.65);
            else if (keys.right) player.vx = Math.min(3.8, player.vx + 0.65);
            else player.vx *= 0.72;

            player.x += player.vx;
            if (player.x + player.w < lane.left) player.x = lane.right;
            if (player.x > lane.right) player.x = lane.left - player.w;

            player.vy += 0.43;
            player.y += player.vy;

            for (const p of platforms) {
              if (p.vx !== 0) {
                p.x += p.vx;
                if (p.x <= lane.left + 6 || p.x + p.w >= lane.right - 6) p.vx *= -1;
              }
              if (
                player.vy > 0 &&
                player.x + player.w - 4 > p.x &&
                player.x + 4 < p.x + p.w &&
                player.y + player.h >= p.y &&
                player.y + player.h <= p.y + p.h + 12
              ) {
                player.y = p.y - player.h;
                player.vy = p.boost ? -17.5 : -12.6;
              }
            }

            const scrollLine = canvas.height * 0.44;
            if (player.y < scrollLine) {
              const dy = scrollLine - player.y;
              player.y = scrollLine;
              score += dy * 0.15;
              if (Math.floor(score) > hi) {
                hi = Math.floor(score);
                try { localStorage.setItem('skew_jump_hi', String(hi)); } catch {}
              }
              for (const p of platforms) p.y += dy;

              for (let i = platforms.length - 1; i >= 0; i--) {
                if (platforms[i].y > canvas.height + 20) platforms.splice(i, 1);
              }
              let topPlat = platforms.reduce((a, b) => (a.y < b.y ? a : b));
              while (topPlat.y > -40) {
                const nextP = spawnPlatform(topPlat.y - (58 + Math.random() * 28), topPlat.x);
                platforms.push(nextP);
                topPlat = nextP;
              }
            }

            if (player.y > canvas.height + 40) {
              gameOver = true;
            }
          }

          for (const p of platforms) {
            ctx.fillStyle = p.boost ? '#88c0d0' : '#434c5e';
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
            ctx.fillStyle = '#d8dee9';
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, 2);
          }

          drawPixelJumper(player.x, player.y, player.vy);

          const sStr = String(Math.floor(score)).padStart(4, '0');
          const hStr = String(hi).padStart(4, '0');
          if (scoreEl) scoreEl.innerText = 'SCORE ' + sStr + ' · HI ' + hStr;

          if (gameOver) {
            ctx.fillStyle = '#d8dee9';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('FELL BELOW THE NOISE — SPACE OR CLICK TO RETRY', canvas.width / 2, canvas.height * 0.48);
          }

          requestAnimationFrame(stepGame);
        }
        requestAnimationFrame(stepGame);

        function step() {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          for (const b of bodies) {
            if (b.dragging) {
              b.el.style.transform = 'translate(' + b.x + 'px,' + b.y + 'px) rotate(' + b.rot + 'rad)';
              continue;
            }
            b.vy += 0.62;
            b.x += b.vx;
            b.y += b.vy;
            b.rot += b.vrot;
            b.vx *= 0.992;
            b.vrot *= 0.985;

            if (b.y + b.h > vh) {
              b.y = vh - b.h;
              b.vy *= -0.42;
              b.vx *= 0.86;
              b.vrot *= 0.7;
              if (Math.abs(b.vy) < 1) b.vy = 0;
            }
            if (b.x < 0) { b.x = 0; b.vx *= -0.6; }
            if (b.x + b.w > vw) { b.x = vw - b.w; b.vx *= -0.6; }

            b.el.style.transform = 'translate(' + b.x + 'px,' + b.y + 'px) rotate(' + b.rot + 'rad)';
          }
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }
    })();
  </script>`;
}
