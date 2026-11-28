/**
 * SKEW - Minimalist Monospace Dashboard
 * Embedded directly in the Cloudflare Worker with zero external runtime dependencies.
 */

import { ALL_AUDIT_CLICHES } from './lexicon';

export function renderDashboardHTML(): string {
  const clientClichesJson = JSON.stringify(ALL_AUDIT_CLICHES.map(c => c.phrase));
  return `<!DOCTYPE html>

<html lang="en" class="dark" id="htmlRoot">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#2e3440" id="metaThemeColor">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>SKEW // AI Text Humanizer</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    :root {
      --bg: #2e3440;
      --surface: #2e3440;
      --card: #3b4252;
      --card-hover: #434c5e;
      --border: #434c5e;
      --border-hover: #88c0d0;
      --accent: #88c0d0;
      --accent-hover: #88c0d0;
      --accent-dim: rgba(136, 192, 208, 0.12);
      --accent-text: #2e3440;
      --text: #d8dee9;
      --text-silver: #d8dee9;
      --muted: rgba(216, 222, 233, 0.6);
      --danger: #d8dee9;
      --danger-bg: rgba(216, 222, 233, 0.08);
      --warning: #d8dee9;
      --info: #88c0d0;
      --radius-lg: 14px;
      --radius-md: 10px;
      --radius-sm: 8px;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    html.light {
      --bg: #eceff4;
      --surface: #e5e9f0;
      --card: #d8dee9;
      --card-hover: #cfd6e3;
      --border: #b8c2d1;
      --border-hover: #8d99ae;
      --accent: #5e81ac;
      --accent-hover: #4c6b94;
      --accent-dim: rgba(94, 129, 172, 0.12);
      --accent-text: #eceff4;
      --text: #2e3440;
      --text-silver: #3b4252;
      --muted: #4c566a;
      --danger: #bf616a;
      --danger-bg: rgba(191, 97, 106, 0.12);
      --warning: #d08770;
      --info: #5e81ac;
    }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--mono);
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }
    ::selection { background: var(--accent); color: #000; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--border); }
    ::-webkit-scrollbar-thumb:hover { background: var(--border-hover); }

    /* Topbar (Squared Monospace) */
    header {
      background: var(--bg);
      border-bottom: 1px solid rgba(216, 222, 233, 0.08);
      padding: 12px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      user-select: none;
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      text-decoration: none;
      flex-shrink: 0;
    }
    .brand-logo svg {
      height: 26px;
      width: auto;
      display: block;
    }
    .provider-pill {
      background: var(--card);
      border: none;
      border-radius: 9999px;
      color: var(--text-silver);
      font-size: 11px;
      font-weight: 600;
      padding: 5px 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      touch-action: manipulation;
    }
    .provider-pill:hover { color: var(--accent); }
    .provider-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      display: inline-block;
      flex-shrink: 0;
    }
    .nav-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .btn-group {
      display: flex;
      border: none;
      border-radius: 9999px;
      background: var(--card);
      padding: 3px;
      gap: 2px;
      overflow: hidden;
    }
    .btn-group button {
      background: transparent;
      border: none;
      border-radius: 9999px;
      color: var(--muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      padding: 5px 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.12s, color 0.12s;
      touch-action: manipulation;
    }
    .btn-group button:hover {
      color: var(--text);
      background: var(--card);
    }
    .btn-group button.active {
      background: var(--text);
      color: var(--bg);
      font-weight: 700;
    }
    .btn-group.aggression button.active {
      background: var(--accent);
      color: var(--accent-text);
      font-weight: 700;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .btn-icon {
      background: var(--card);
      border: none;
      border-radius: 9999px;
      color: var(--text-silver);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      padding: 6px 12px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
      white-space: nowrap;
      touch-action: manipulation;
    }
    .btn-icon:hover { background: var(--card-hover); color: var(--text); }
    .btn-icon.icon-only { padding: 7px 9px; }

    /* Workspace */
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 12px 24px 16px;
      gap: 12px;
      max-width: 1700px;
      width: 100%;
      margin: 0 auto;
    }
    .workspace {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      min-height: 520px;
    }
    .panel {
      background: transparent;
      border: none;
      border-radius: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .panel-output {
      border-left: 1px solid rgba(216, 222, 233, 0.08);
      padding-left: 24px;
    }
    .panel-header {
      background: transparent;
      border-bottom: none;
      padding: 8px 0 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11px;
      user-select: none;
      flex-wrap: wrap;
    }
    .panel-title {
      font-weight: 700;
      letter-spacing: 0.6px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text);
    }
    .panel-tools {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .tabs-scroll {
      display: flex;
      align-items: center;
      gap: 4px;
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      max-width: 100%;
    }
    .tabs-scroll::-webkit-scrollbar { display: none; }

    .tag-sm {
      background: var(--card);
      border: none;
      border-radius: 9999px;
      color: var(--text-silver);
      font-size: 10.5px;
      font-weight: 600;
      padding: 5px 12px;
      cursor: pointer;
      font-family: inherit;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.15s ease;
      white-space: nowrap;
      touch-action: manipulation;
    }
    .tag-sm:hover { color: var(--text); background: var(--card-hover); }
    .tag-cliche {
      background: var(--danger-bg);
      border: 1px solid rgba(239, 68, 68, 0.45);
      border-radius: 9999px;
      color: #fca5a5;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
    }
    html.light .tag-cliche { color: #dc2626; }

    .editor-container {
      flex: 1;
      position: relative;
      display: flex;
      flex-direction: column;
      min-height: clamp(220px, 46dvh, 620px);
    }
    textarea {
      width: 100%;
      height: 100%;
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--text);
      font-family: inherit;
      font-size: 15px;
      line-height: 1.65;
      padding: 8px 0;
      resize: none;
    }
    textarea::placeholder { color: var(--muted); opacity: 0.7; }
    .panel-footer {
      background: transparent;
      border-top: none;
      padding: 8px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      color: var(--muted);
      opacity: 0.75;
      flex-wrap: wrap;
    }

    /* Output Tabs */
    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      color: var(--muted);
      font-family: inherit;
      font-size: 10.5px;
      padding: 5px 10px;
      cursor: pointer;
      font-weight: 700;
      white-space: nowrap;
      transition: all 0.15s ease;
      touch-action: manipulation;
    }
    .tab-btn:hover { color: var(--text); background: rgba(255,255,255,0.03); }
    .tab-btn.active {
      background: var(--accent-dim);
      border-color: rgba(16, 185, 129, 0.35);
      color: var(--accent);
    }

    /* Diff View */
    .diff-container {
      padding: 16px;
      overflow-y: auto;
      font-size: 13.5px;
      line-height: 1.75;
      white-space: pre-wrap;
      flex: 1;
    }
    .diff-ins {
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      border-bottom: 2px solid var(--accent);
      border-radius: 3px;
      padding: 1px 4px;
      margin: 0 1px;
    }
    html.light .diff-ins { color: #047857; }
    .diff-del {
      background: rgba(239, 68, 68, 0.15);
      color: #fca5a5;
      text-decoration: line-through;
      border-bottom: 2px solid #ef4444;
      border-radius: 3px;
      padding: 1px 4px;
      margin: 0 1px;
      opacity: 0.85;
    }
    html.light .diff-del { color: #dc2626; }

    /* Metrics Audit & Detector */
    .metrics-container, .detector-container {
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      font-size: 12px;
      flex: 1;
    }
    .metric-grid, .detector-scorecard {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .metric-box {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 14px;
    }
    .metric-box.after { border-color: rgba(16, 185, 129, 0.5); background: var(--accent-dim); }
    .metric-val {
      font-size: 26px;
      font-weight: 800;
      margin: 4px 0;
    }
    .metric-progress {
      width: 100%;
      height: 7px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 9999px;
      overflow: hidden;
      margin-top: 8px;
    }
    .metric-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 9999px;
      transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .verdict-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      font-weight: 800;
      font-size: 10px;
      letter-spacing: 0.6px;
      border: 1px solid currentColor;
      margin-top: 6px;
    }
    .heat-text {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 14px;
      line-height: 1.85;
      font-size: 13px;
    }
    .heat-sent {
      padding: 2px 5px;
      border-radius: 4px;
      margin: 0 1px;
      transition: background 0.2s;
      cursor: help;
    }
    .heat-sent.ai { background: rgba(239, 68, 68, 0.22); border-bottom: 2px solid #ef4444; }
    .heat-sent.mixed { background: rgba(234, 179, 8, 0.20); border-bottom: 2px solid #eab308; }
    .heat-sent.human { background: rgba(16, 185, 129, 0.18); border-bottom: 2px solid #10b981; }

    /* Progress Bar */
    .progress-bar-container {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 10px 18px;
      display: none;
    }
    .progress-bar-header {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--accent);
      margin-bottom: 6px;
      font-weight: 700;
    }
    .progress-bar-track {
      width: 100%;
      height: 6px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 9999px;
      overflow: hidden;
    }
    .progress-bar-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #10b981, #06b6d4, #10b981);
      background-size: 200% 100%;
      border-radius: 9999px;
      animation: shimmer 1.5s infinite linear;
      transition: width 0.35s ease;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .btn-toggle-active {
      background: var(--accent-dim) !important;
      border-color: rgba(16, 185, 129, 0.45) !important;
      color: var(--accent) !important;
      font-weight: 700;
    }
    .citation-box {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      font-size: 11px;
      color: var(--muted);
      line-height: 1.6;
    }
    .benchmark-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 8px;
      margin-top: 6px;
    }
    .benchmark-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 10px 8px;
      text-align: center;
    }
    .benchmark-val {
      font-size: 18px;
      font-weight: 800;
      margin: 2px 0;
    }

    /* Action Bar */
    .action-bar {
      background: transparent;
      border: none;
      border-top: 1px solid rgba(216, 222, 233, 0.08);
      border-radius: 0;
      padding: 12px 0 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .action-left {
      color: var(--muted);
      font-size: 11px;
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
    .shortcut-hint {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .shortcut-hint code {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 2px 6px;
      color: var(--text);
      font-size: 10px;
    }
    .btn-humanize {
      background: var(--accent);
      color: var(--accent-text);
      border: none;
      border-radius: 9999px;
      font-family: inherit;
      font-weight: 800;
      font-size: 12px;
      letter-spacing: 0.8px;
      padding: 11px 24px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: background 0.12s ease;
      touch-action: manipulation;
    }
    .btn-humanize:hover { background: var(--accent-hover); }
    .btn-humanize:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-scan {
      padding: 9px 14px;
      background: var(--card);
      color: var(--info);
      border: none;
    }
    .btn-scan:hover {
      background: var(--card-hover);
      border-color: var(--info);
      color: var(--info);
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.85);
      z-index: 100;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-overlay.open { display: flex; }
    .modal-card {
      background: var(--surface);
      border: 2px solid var(--border);
      border-radius: var(--radius-lg);
      max-width: 580px;
      width: 100%;
      max-height: 90dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .modal-head {
      background: var(--card);
      border-bottom: 1px solid var(--border);
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 700;
    }
    .modal-body {
      padding: 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-size: 12px;
    }
    .modal-foot {
      background: var(--card);
      border-top: 1px solid var(--border);
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .form-group label {
      display: block;
      color: var(--muted);
      font-size: 10.5px;
      font-weight: 700;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .form-group input, .form-group select {
      width: 100%;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
      padding: 9px 12px;
      outline: none;
      transition: border-color 0.15s;
    }
    .form-group input:focus, .form-group select:focus {
      border-color: var(--accent);
    }
    .provider-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .provider-btn {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: inherit;
      font-size: 11px;
      padding: 10px;
      cursor: pointer;
      text-align: left;
      transition: border-color 0.12s, background 0.12s;
      touch-action: manipulation;
    }
    .provider-btn:hover { border-color: var(--border-hover); background: var(--card-hover); }
    .provider-btn small { color: var(--muted); font-size: 9.5px; }
    .provider-btn.selected {
      border-color: var(--accent);
      background: var(--accent-dim);
      color: var(--accent);
    }
    .provider-btn.selected small { color: var(--text-silver); }
    .error-banner {
      background: var(--danger-bg);
      border-bottom: 1px solid var(--danger);
      color: #fca5a5;
      padding: 10px 16px;
      font-size: 11.5px;
      font-weight: 600;
      display: none;
    }
    html.light .error-banner { color: #dc2626; }

    /* Toast Notification */
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: var(--card);
      border: 1px solid var(--accent);
      border-radius: var(--radius-md);
      color: var(--text);
      padding: 9px 14px;
      font-size: 11px;
      font-weight: 600;
      z-index: 200;
      display: flex;
      align-items: center;
      gap: 8px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s ease;
    }
    .toast.show {
      opacity: 1;
    }

    /* External Real AI Detectors */
    .ext-tools-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
      margin-top: 8px;
    }
    .ext-tool-btn {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      padding: 10px 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      text-align: left;
      transition: border-color 0.12s, background 0.12s;
      touch-action: manipulation;
    }
    .ext-tool-btn:hover {
      border-color: var(--accent);
      background: var(--card-hover);
    }
    .ext-tool-btn.primary {
      border-color: var(--accent);
      background: var(--accent-dim);
      color: var(--accent);
    }
    .ext-tool-tag {
      font-size: 9px;
      padding: 1px 5px;
      background: var(--accent);
      color: var(--accent-text);
      font-weight: 800;
    }

    .mobile-only-btn { display: none; }

    /* Global Right-Side Slide-Out Drawer (Desktop & Mobile) */
    .side-drawer-overlay {
      position: fixed;
      inset: 0;
      z-index: 120;
      background: rgba(0, 0, 0, 0.45);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .side-drawer-overlay.open {
      opacity: 1;
      pointer-events: auto;
    }
    .side-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 130;
      width: min(320px, 88vw);
      background: var(--bg);
      border-left: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .side-drawer.open {
      transform: translateX(0);
    }
    .side-drawer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 18px;
      border-bottom: 1px solid var(--border);
    }
    .side-drawer-title {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.8px;
      color: var(--muted);
    }
    .side-drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .drawer-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .drawer-section-label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: var(--muted);
      padding-left: 2px;
    }
    .drawer-agg-group {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      width: 100%;
    }
    .drawer-agg-group button {
      text-align: center;
      padding: 8px 6px;
      font-size: 10.5px;
    }
    .drawer-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      background: var(--card);
      color: var(--text);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      padding: 10px 12px;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    .drawer-item:hover {
      background: var(--card-hover);
      border-color: var(--border-hover);
      color: var(--accent);
    }
    .drawer-item.btn-toggle-active {
      background: var(--accent-dim);
      border-color: var(--accent);
      color: var(--accent);
    }
    .drawer-item-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }
    .drawer-item-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .drawer-pill-btn {
      background: var(--card);
      color: var(--text);
      border: 1px solid transparent;
      border-radius: 9999px;
      padding: 7px 13px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s;
    }
    .drawer-pill-btn:hover {
      border-color: var(--accent);
      color: var(--accent);
    }

    .mobile-pane-switch {
      display: none;
    }

    /* Responsive Single-Pane Layout for Narrow Windows & Mobile (<= 860px) */
    @media (max-width: 860px) {
      body {
        background: var(--bg);
      }
      header {
        padding: 10px 16px;
        background: var(--bg);
        border-bottom: 1px solid rgba(216, 222, 233, 0.08);
        justify-content: space-between;
        flex-wrap: nowrap;
      }
      .brand {
        width: auto;
        gap: 10px;
      }
      .provider-pill {
        max-width: 115px;
        font-size: 10px;
        padding: 4px 10px;
        background: var(--card);
        border: none;
      }
      .nav-controls {
        width: auto;
        gap: 6px;
      }
      .drawer-pill-btn .btn-label { display: none; }
      .drawer-pill-btn { padding: 8px 10px; }

      main {
        padding: 0;
        gap: 0;
        flex: 1;
        min-height: 0;
      }

      .mobile-pane-switch {
        display: none;
        margin: 10px 16px 4px;
        background: var(--card);
        border-radius: 9999px;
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
        border-radius: 9999px;
        color: var(--muted);
        font-family: inherit;
        font-size: 11px;
        font-weight: 700;
        padding: 7px 8px;
        cursor: pointer;
      }
      .mobile-pane-btn.active {
        background: var(--accent);
        color: var(--accent-text);
      }

      .workspace {
        grid-template-columns: 1fr;
        gap: 0;
        min-height: 0;
        flex: 1;
      }
      .workspace[data-mobile-pane="input"] .panel-output { display: none; }
      .workspace[data-mobile-pane="output"] .panel-input { display: none; }

      .panel-output {
        border-left: none;
        padding-left: 0;
      }
      .panel {
        background: transparent;
        border: none;
        border-radius: 0;
        flex: 1;
      }
      .panel-header {
        background: transparent;
        border-bottom: none;
        padding: 12px 16px 4px;
      }
      .panel-title span:first-child {
        font-size: 11px;
        color: var(--muted);
        font-weight: 600;
      }
      .panel-output .tabs-scroll {
        display: none;
      }
      .panel-footer {
        background: transparent;
        border-top: none;
        padding: 6px 16px;
        font-size: 10px;
        opacity: 0.7;
      }

      .editor-container {
        min-height: clamp(200px, 48dvh, 460px);
        flex: 1;
      }
      textarea {
        padding: 10px 16px;
        font-size: 15px;
        line-height: 1.65;
        min-height: clamp(200px, 48dvh, 460px);
      }
      .tag-sm {
        background: var(--card);
        border: none;
        border-radius: 9999px;
        padding: 6px 12px;
        font-size: 10.5px;
      }
      #btnTestIt, #btnTestEn, #btnDownload {
        display: none;
      }

      .action-bar {
        position: sticky;
        bottom: 0;
        z-index: 40;
        background: var(--bg);
        border: none;
        border-top: 1px solid rgba(216, 222, 233, 0.08);
        border-radius: 0;
        padding: 10px 16px calc(12px + env(safe-area-inset-bottom));
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 10px;
        align-items: center;
      }
      .shortcut-hint, .action-left, #btnVerifyScan, #btnMobileOptions, #btnRepass {
        display: none;
      }
      .action-right {
        display: contents;
      }
      #btnMobAggCycle {
        display: inline-flex;
        background: var(--card);
        color: var(--text);
        border: none;
        border-radius: 9999px;
        padding: 12px 14px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .btn-humanize {
        width: 100%;
        border-radius: 9999px;
        padding: 13px 18px;
        font-size: 13px;
        letter-spacing: 0.4px;
      }

      footer {
        display: none !important;
      }
      .modal-overlay {
        padding: 0;
        align-items: flex-end;
      }
      .modal-card {
        border: none;
        border-top: 1px solid var(--border);
        border-radius: 20px 20px 0 0;
        max-height: 88dvh;
      }
      .provider-grid {
        grid-template-columns: 1fr 1fr !important;
      }
      .metric-grid, .detector-scorecard {
        grid-template-columns: 1fr;
      }
    }
        right: 16px;
        left: 16px;
        justify-content: center;
      }
    }
  </style>
</head>
<body>

  <!-- Top Bar -->
  <header>
    <div class="brand">
      <a href="/" class="brand-logo" title="SKEW Home" style="text-decoration:none;">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 52" width="80" height="26">
          <rect width="160" height="52" fill="#88c0d0" rx="4"/>
          <text x="80" y="34" fill="#242933" font-family="'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Monaco, Consolas, monospace" font-size="24" font-weight="900" letter-spacing="3" text-anchor="middle">SKEW</text>
        </svg>
      </a>
      <button class="provider-pill" id="pillConfig" title="Configure AI Engine">
        <span class="provider-dot"></span>
        <span id="pillProviderLabel">CF-AI (MISTRAL SMALL 3.1)</span>
      </button>
    </div>

    <div class="nav-controls">
      <button class="drawer-pill-btn" id="btnOpenDrawer" title="Preferences &amp; Settings">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        <span class="btn-label">MENU</span>
      </button>
    </div>
  </header>

  <!-- Error banner -->
  <div id="errorBanner" class="error-banner"></div>

  <!-- Progress Bar & Multi-detector status -->
  <div id="progressWrapper" class="progress-bar-container">
    <div class="progress-bar-header">
      <span id="progressStepTitle">// AUTO-REFINING TEXT...</span>
      <span id="progressPercent">0%</span>
    </div>
    <div class="progress-bar-track">
      <div class="progress-bar-fill" id="progressBar"></div>
    </div>
  </div>

  <!-- Workspace -->
  <main>
    <div class="mobile-pane-switch" id="mobilePaneSwitch">
      <button class="mobile-pane-btn active" data-pane="input">SOURCE</button>
      <button class="mobile-pane-btn" data-pane="output">RESULT</button>
      <button class="mobile-pane-btn" data-pane="audit">CHECK</button>
    </div>

    <div class="workspace" id="workspaceGrid" data-mobile-pane="input">
      <!-- Left Panel: Input -->
      <div class="panel panel-input">
        <div class="panel-header">
          <div class="panel-title">
            <span>// 01. SOURCE TEXT</span>
            <span id="inputClicheBadge" style="display:none;" class="tag-cliche">0 CLICHÉS</span>
          </div>
          <div class="panel-tools">
            <button class="tag-sm" id="btnTestIt">TEST IT</button>
            <button class="tag-sm" id="btnTestEn">TEST EN</button>
            <button class="tag-sm" id="btnPaste">PASTE</button>
            <button class="tag-sm" id="btnClear">CLEAR</button>
          </div>
        </div>
        <div class="editor-container">
          <textarea id="inputText" placeholder="Paste synthetic AI text here...&#10;&#10;Use TEST EN or TEST IT buttons to load sample text, then press [CTRL + ENTER]."></textarea>
        </div>
        <div class="panel-footer">
          <div>
            WORDS: <span id="inWords">0</span> | CHARS: <span id="inChars">0</span>
          </div>
          <div>
            BURSTINESS: <span id="inBurst">0%</span> | SCORE: <span id="inScore" style="color:var(--accent);">50%</span>
          </div>
        </div>
      </div>

      <!-- Right Panel: Output -->
      <div class="panel panel-output">
        <div class="panel-header">
          <div class="tabs-scroll">
            <button class="tab-btn active" data-tab="text">01. HUMANIZED</button>
            <button class="tab-btn" data-tab="diff">02. DIFF</button>
            <button class="tab-btn" data-tab="metrics">03. METRICS</button>
            <button class="tab-btn" data-tab="detector">04. DETECTOR</button>
          </div>
          <div class="panel-tools">
            <button class="tag-sm" id="btnCopy">COPY</button>
            <button class="tag-sm" id="btnDownload">EXPORT</button>
          </div>
        </div>

        <div class="editor-container">
          <!-- Text View -->
          <textarea id="outputText" placeholder="Humanized text will appear here..." readonly></textarea>

          <!-- Diff View -->
          <div id="diffView" class="diff-container" style="display:none;"></div>

          <!-- Metrics View -->
          <div id="metricsView" class="metrics-container" style="display:none;">
            <div class="metric-grid">
              <div class="metric-box">
                <div style="color:var(--muted); font-size:10px;">BEFORE (ORIGINAL)</div>
                <div class="metric-val" id="auditScoreBefore" style="color:var(--warning);">--%</div>
                <div style="color:var(--muted); font-size:10px;">HUMAN PROBABILITY</div>
              </div>
              <div class="metric-box after">
                <div style="color:var(--accent); font-size:10px;">AFTER (SKEW)</div>
                <div class="metric-val" id="auditScoreAfter" style="color:var(--accent);">--%</div>
                <div style="color:var(--accent); font-size:10px;">HUMAN PROBABILITY</div>
              </div>
            </div>

            <div class="metric-box">
              <div style="display:flex; justify-content:space-between;">
                <b>BURSTINESS INDEX</b>
                <span id="auditBurstDiff">0% → 0%</span>
              </div>
              <div class="metric-progress">
                <div class="metric-fill" id="auditBurstBar" style="width:0%;"></div>
              </div>
            </div>

            <div class="metric-box">
              <div style="display:flex; justify-content:space-between;">
                <b>LEXICAL DIVERSITY (TTR)</b>
                <span id="auditLexDiff">0% → 0%</span>
              </div>
              <div class="metric-progress">
                <div class="metric-fill" id="auditLexBar" style="width:0%; background:#06b6d4;"></div>
              </div>
            </div>

            <div class="metric-box">
              <b style="display:block; margin-bottom:6px;">AI CLICHÉS STRIPPED:</b>
              <div id="auditClichesList" style="color:var(--muted); font-size:11px;">No clichés detected.</div>
            </div>
          </div>

          <!-- AI Detector View -->
          <div id="detectorView" class="detector-container" style="display:none;">
            <!-- Real Online Detectors -->
            <div class="metric-box" style="border-left: 3px solid var(--accent);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <b>VERIFY ON EXTERNAL AI DETECTORS</b>
                <span style="color:var(--accent); font-size:10px; font-weight:700;">1-CLICK COPY + OPEN</span>
              </div>
              <div style="color:var(--muted); font-size:11px; margin-top:4px; line-height:1.5;">
                Click a service below to copy your text to the clipboard and open the official external detector for live scanning.
              </div>
              <div id="extCharWarning" style="display:none; margin-top:8px; padding:7px 10px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.4); color:var(--warning); font-size:11px; line-height:1.4;"></div>
              <div class="ext-tools-grid">
                <button class="ext-tool-btn primary" data-detector-url="https://copyleaks.com/ai-content-detector" data-detector-name="Copyleaks">
                  <span>Copyleaks <span class="ext-tool-tag">MIN 300 CHARS</span></span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </button>
                <button class="ext-tool-btn" data-detector-url="https://gptzero.me/" data-detector-name="GPTZero">
                  <span>GPTZero</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </button>
                <button class="ext-tool-btn" data-detector-url="https://www.zerogpt.com/" data-detector-name="ZeroGPT">
                  <span>ZeroGPT</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </button>
                <button class="ext-tool-btn" data-detector-url="https://quillbot.com/ai-content-detector" data-detector-name="QuillBot">
                  <span>QuillBot</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </button>
                <button class="ext-tool-btn" data-detector-url="https://sapling.ai/ai-content-detector" data-detector-name="Sapling">
                  <span>Sapling</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </button>
              </div>
            </div>

            <!-- Intuitive Local Stylistic Pre-Check -->
            <div class="detector-scorecard">
              <div class="metric-box" style="border-left: 3px solid var(--accent);">
                <div style="color:var(--muted); font-size:10px;">ESTIMATED HUMAN STYLE</div>
                <div class="metric-val" id="detHumanScore" style="color:var(--accent);">--%</div>
                <div id="detVerdictBadge" class="verdict-badge" style="color:var(--accent);">READY</div>
                <div style="color:var(--muted); font-size:10px; margin-top:4px;">Local heuristic only (not Copyleaks API)</div>
              </div>
              <div class="metric-box" style="border-left: 3px solid var(--info);">
                <div style="color:var(--muted); font-size:10px;">KEY SIGNALS</div>
                <div style="color:var(--text); font-size:12px; font-weight:700; margin-top:8px;">
                  Sentence Rhythm: <span id="detBurst" style="color:var(--accent);">--</span>
                </div>
                <div style="color:var(--text); font-size:12px; font-weight:700; margin-top:4px;">
                  Lexical Variety: <span id="detPerp" style="color:var(--info);">--</span>
                </div>
                <div style="color:var(--muted); font-size:10px; margin-top:6px;">
                  AI Risk Estimate: <b id="detAiScore" style="color:var(--text);">--%</b>
                </div>
              </div>
            </div>

            <!-- Real Neural Detector (Hugging Face RoBERTa) -->
            <div id="neuralDetectorBox" class="metric-box" style="display:none; border-left: 3px solid var(--accent);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <b>NEURAL AI DETECTOR (HUGGING FACE ROBERTA)</b>
                <span id="neuralDetBadge" style="color:var(--accent); font-size:11px; font-weight:700;">--</span>
              </div>
              <div id="neuralDetSub" style="color:var(--muted); font-size:11px; margin-top:4px;"></div>
            </div>

            <!-- Plain-Language Issues Summary -->
            <div class="metric-box">
              <b style="display:block; margin-bottom:6px;">LOCAL PRE-CHECK FINDINGS:</b>
              <div id="detIssuesList" style="color:var(--muted); font-size:11px; line-height:1.6;">
                Click "DETECTOR AUDIT" or humanize text to inspect robotic phrasing and sentence rhythm.
              </div>
            </div>

            <!-- Auto-Refine Iterations Box -->
            <div id="iterationHistoryBox" class="metric-box" style="display:none;">
              <b style="display:block; margin-bottom:6px; color:var(--accent);">AUTO-REFINE PASSES:</b>
              <div id="iterationHistoryList" style="font-size:11px;"></div>
            </div>

            <!-- Heatmap -->
            <div class="metric-box">
              <b style="display:block; margin-bottom:6px;">SENTENCE HEATMAP (HOVER FOR DETAILS):</b>
              <div style="color:var(--muted); font-size:10px; margin-bottom:10px;">
                <span style="color:#10b981;">Green: Natural</span> &nbsp;|&nbsp;
                <span style="color:#eab308;">Yellow: Mixed</span> &nbsp;|&nbsp;
                <span style="color:#ef4444;">Red: Likely AI</span>
              </div>
              <div id="detHeatmapContainer" class="heat-text">Click "DETECTOR AUDIT" or humanize text to analyze individual sentences.</div>
            </div>
          </div>
        </div>

        <div class="panel-footer">
          <div>
            WORDS: <span id="outWords">0</span> | CHARS: <span id="outChars">0</span>
          </div>
          <div>
            BURSTINESS: <span id="outBurst">0%</span> | <span id="latencyTag">READY</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Global Right-Side Slide-Out Drawer (Desktop & Mobile) -->
    <div class="side-drawer-overlay" id="sideDrawerOverlay"></div>
    <aside class="side-drawer" id="sideDrawer" aria-hidden="true">
      <div class="side-drawer-header">
        <span class="side-drawer-title">// PREFERENCES &amp; TOOLS</span>
        <button class="btn-icon icon-only" id="btnCloseDrawer" title="Close Menu [Esc]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="side-drawer-body">
        <div class="drawer-section">
          <span class="drawer-section-label">REWRITE STRENGTH</span>
          <div class="btn-group aggression drawer-agg-group" id="aggressionGroup">
            <button data-agg="light">LIGHT</button>
            <button class="active" data-agg="medium">BALANCED</button>
            <button data-agg="aggressive">DEEP</button>
          </div>
          <button class="drawer-item btn-toggle-active" id="btnToggleAutoRefine" title="Auto-refines until human probability meets target">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span id="autoRefineLabel">AUTO-REFINE: ON</span>
            </span>
          </button>
          <button class="drawer-item" id="drawerDetectorAudit">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <span>Detector Audit</span>
            </span>
          </button>
        </div>

        <div class="drawer-section">
          <span class="drawer-section-label">AI ENGINE</span>
          <button class="drawer-item" id="btnOpenSettings" title="Engine Configuration [F2]">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Engine Config</span>
            </span>
            <span style="color:var(--muted); font-size:10px;">[F2]</span>
          </button>
        </div>

        <div class="drawer-section">
          <span class="drawer-section-label">SAMPLES &amp; EXPORT</span>
          <div class="drawer-item-grid">
            <button class="drawer-item" id="drawerSampleIt"><span>Sample IT</span></button>
            <button class="drawer-item" id="drawerSampleEn"><span>Sample EN</span></button>
          </div>
          <button class="drawer-item" id="drawerExport">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Export .md</span>
            </span>
          </button>
        </div>

        <div class="drawer-section">
          <span class="drawer-section-label">APP &amp; PRIVACY</span>
          <button class="drawer-item" id="btnToggleTheme" title="Toggle Dark / Light Theme">
            <span class="drawer-item-left">
              <svg id="themeIconSun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
              <svg id="themeIconMoon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              <span>Appearance</span>
            </span>
            <span style="color:var(--muted); font-size:10px;">THEME</span>
          </button>
          <a href="/" id="btnGoHome" class="drawer-item">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              <span>Home</span>
            </span>
          </a>
          <a href="/privacy" id="btnGoPrivacy" class="drawer-item">
            <span class="drawer-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>Data &amp; Privacy</span>
            </span>
          </a>
        </div>
      </div>
    </aside>

    <!-- Action Bar -->
    <div class="action-bar">
      <div class="action-left">
        <span class="shortcut-hint">SHORTCUT: <code>CTRL + ENTER</code></span>
      </div>
      <div class="action-right">
        <button class="mobile-only-btn" id="btnMobAggCycle" title="Switch strength">BALANCED ▾</button>
        <button class="tag-sm" id="btnRepass" style="display:none; padding:9px 14px;">RE-PASS</button>
        <button class="tag-sm btn-scan" id="btnVerifyScan">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span id="verifyScanLabel">DETECTOR AUDIT</span>
        </button>
        <button class="btn-humanize" id="btnRun">
          <span>HUMANIZE TEXT</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>
        </button>
      </div>
    </div>
  </main>

  <footer style="border-top:1px solid var(--border); background:var(--surface); padding:8px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:11px; color:var(--muted);">
    ${getArrowHintHTML()}
    <a href="/privacy" style="color:var(--accent); text-decoration:none; font-weight:600;">Data Handling &amp; Privacy →</a>
  </footer>

  <div id="toast" class="toast"></div>

  <!-- Settings Modal -->
  <div class="modal-overlay" id="settingsModal">
    <div class="modal-card">
      <div class="modal-head">
        <span>ENGINE CONFIGURATION</span>
        <button id="btnCloseSettings" style="background:none; border:none; color:var(--muted); cursor:pointer; display:flex; align-items:center;" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>SELECT ENGINE <span style="color:var(--muted); font-weight:400;">— Choose where text rewriting runs</span></label>
          <div class="provider-grid" style="grid-template-columns: repeat(3, 1fr);">
            <button class="provider-btn selected" data-prov="heuristic"><b>OFFLINE ENGINE</b><br><small>Recommended / Copyleaks-Safe</small></button>
            <button class="provider-btn" data-prov="cf-ai"><b>CLOUDFLARE AI</b><br><small>Cloud Edge GPU</small></button>
            <button class="provider-btn" data-prov="ollama"><b>OLLAMA LOCAL</b><br><small>Runs on 127.0.0.1</small></button>
            <button class="provider-btn" data-prov="groq"><b>GROQ CLOUD</b><br><small>Llama 3.3 70B Fast</small></button>
            <button class="provider-btn" data-prov="gemini"><b>GEMINI API</b><br><small>Google Gemini Flash</small></button>
            <button class="provider-btn" data-prov="openrouter"><b>OPENROUTER</b><br><small>Multi-Model API</small></button>
          </div>
        </div>

        <div class="form-group" id="cfgModelGroup">
          <label>MODEL <span style="color:var(--muted); font-weight:400;">— Specific LLM identifier used by the selected engine</span></label>
          <input type="text" id="cfgModel" list="modelSuggestions" value="@cf/mistralai/mistral-small-3.1-24b-instruct" placeholder="Model name...">
          <datalist id="modelSuggestions">
            <option value="@cf/mistralai/mistral-small-3.1-24b-instruct">CF: Mistral Small 3.1 24B (Balanced prose &amp; multilingual)</option>
            <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">CF: Llama 3.3 70B Fast (Large flagship model)</option>
            <option value="@cf/openai/gpt-oss-120b">CF: GPT-OSS 120B (Highest capacity on Cloudflare)</option>
            <option value="@cf/meta/llama-4-scout-17b-16e-instruct">CF: Llama 4 Scout 17B</option>
            <option value="gemma2:9b">Ollama: Gemma 2 9B (Recommended for 14GB+ RAM)</option>
            <option value="qwen2.5:7b">Ollama: Qwen 2.5 7B (Fast &amp; instruction-accurate)</option>
            <option value="gemma3:12b">Ollama: Gemma 3 12B (High quality, ~8GB RAM)</option>
            <option value="mistral-nemo:12b">Ollama: Mistral Nemo 12B</option>
            <option value="llama-3.3-70b-versatile">Groq: Llama 3.3 70B Versatile</option>
            <option value="gemini-2.0-flash">Gemini: Gemini 2.0 Flash</option>
          </datalist>
        </div>

        <div class="form-group" id="cfgOllamaGroup" style="display:none;">
          <label>OLLAMA BASE URL <span style="color:var(--muted); font-weight:400;">— Local Ollama server address</span></label>
          <input type="text" id="cfgOllamaUrl" value="http://localhost:11434" placeholder="http://localhost:11434">
        </div>

        <div class="form-group" id="cfgApiKeyGroup" style="display:none;">
          <label>API KEY <span style="color:var(--muted); font-weight:400;">— Stored only in your browser (optional if set in .env)</span></label>
          <input type="password" id="cfgApiKey" value="" placeholder="Paste your provider API key...">
        </div>

        <div class="form-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <label style="margin:0;">TEMPERATURE / VARIANCE (<span id="tempVal">0.8</span>) <span style="color:var(--muted); font-weight:400;">— Higher = more varied phrasing</span></label>
          </div>
          <input type="range" id="cfgTemp" min="0.2" max="1.2" step="0.05" value="0.8" style="accent-color:var(--accent);">
        </div>

        <div class="form-group">
          <label>HUGGING FACE TOKEN <span style="color:var(--muted); font-weight:400;">— Optional free token for real RoBERTa neural AI detection</span></label>
          <input type="password" id="cfgHfToken" value="" placeholder="hf_... (optional, free at huggingface.co/settings/tokens)">
        </div>
      </div>
      <div class="modal-foot">
        <a href="/privacy" style="color:var(--muted); font-size:10px; text-decoration:none;">DATA &amp; PRIVACY</a>
        <button class="btn-humanize" id="btnSaveConfig" style="padding:6px 16px;">SAVE CONFIGURATION</button>
      </div>
    </div>
  </div>

  <script>
    // Theme Management (Relay & Sentry Studio)
    const htmlRoot = document.getElementById('htmlRoot');
    const metaTheme = document.getElementById('metaThemeColor');
    const iconSun = document.getElementById('themeIconSun');
    const iconMoon = document.getElementById('themeIconMoon');

    function applyTheme(theme) {
      if (theme === 'light') {
        htmlRoot.classList.remove('dark');
        htmlRoot.classList.add('light');
        if (metaTheme) metaTheme.content = '#f4f6fa';
        if (iconSun) iconSun.style.display = 'block';
        if (iconMoon) iconMoon.style.display = 'none';
      } else {
        htmlRoot.classList.remove('light');
        htmlRoot.classList.add('dark');
        if (metaTheme) metaTheme.content = '#0c0d12';
        if (iconSun) iconSun.style.display = 'none';
        if (iconMoon) iconMoon.style.display = 'block';
      }
      try { localStorage.setItem('skew_theme', theme); } catch {}
    }

    try {
      const savedTheme = localStorage.getItem('skew_theme') || 'dark';
      applyTheme(savedTheme);
    } catch {}

    document.getElementById('btnToggleTheme').addEventListener('click', () => {
      const isLight = htmlRoot.classList.contains('light');
      applyTheme(isLight ? 'dark' : 'light');
      showToast(isLight ? 'Dark theme enabled' : 'Light theme enabled');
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

    // State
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
      autoRefine: true,
      originalMetrics: null,
      humanizedMetrics: null
    };

    const SAMPLE_IT = \`È fondamentale sottolineare che, nel panorama in continua evoluzione della tecnologia moderna, l'intelligenza artificiale svolge un ruolo cruciale. Inoltre, è un mosaico di innovazione senza precedenti che testimonia il progresso umano. In conclusione, vale la pena notare che dobbiamo navigare le complessità di questo viaggio trasformativo con un approccio olistico e armonioso.\`;
    const SAMPLE_EN = \`In today's ever-evolving digital landscape, it is important to remember that artificial intelligence plays a pivotal role in shaping modern society. Furthermore, delving into this technological revolution reveals a rich tapestry of innovations. Ultimately, this serves as a testament to human ingenuity. In conclusion, we must navigate the complexities of this transformative journey.\`;

    // Elements
    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    const diffView = document.getElementById('diffView');
    const metricsView = document.getElementById('metricsView');
    const btnRun = document.getElementById('btnRun');
    const errorBanner = document.getElementById('errorBanner');
    const settingsModal = document.getElementById('settingsModal');

    // Load config from localStorage
    const ALLOWED_PROVIDERS = ['cf-ai', 'ollama', 'heuristic', 'groq', 'gemini', 'openrouter'];
    try {
      const saved = localStorage.getItem('desynt_cf_cfg');
      if (saved) Object.assign(state, JSON.parse(saved));
      if (!ALLOWED_PROVIDERS.includes(state.provider)) {
        state.provider = 'cf-ai';
        state.model = '@cf/mistralai/mistral-small-3.1-24b-instruct';
      }
    } catch {}

    function updatePill() {
      const lbl = state.provider === 'heuristic' ? 'HEURISTIC' : (state.provider + ' (' + state.model + ')').toUpperCase();
      document.getElementById('pillProviderLabel').innerText = lbl;
    }
    updatePill();

    // Word Diff Algorithm
    function computeWordDiff(orig, hum) {
      const origWords = (orig || '').split(/(\\s+)/);
      const humWords = (hum || '').split(/(\\s+)/);
      let html = '';
      let i = 0, j = 0;

      while (i < origWords.length || j < humWords.length) {
        if (i < origWords.length && j < humWords.length && origWords[i] === humWords[j]) {
          html += origWords[i];
          i++; j++;
        } else if (j < humWords.length && (i >= origWords.length || !origWords.includes(humWords[j]))) {
          html += '<span class="diff-ins">' + humWords[j] + '</span>';
          j++;
        } else if (i < origWords.length) {
          html += '<span class="diff-del">' + origWords[i] + '</span>';
          i++;
        } else {
          break;
        }
      }
      return html;
    }

    // Input & Output word/char counting helpers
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

    // Input stats & Cliches from massive database
    const CLICHES = ${clientClichesJson};
    function updateInputStats() {
      const val = inputText.value || '';
      const words = countWords(val);
      document.getElementById('inWords').innerText = words;
      document.getElementById('inChars').innerText = val.length;

      const lower = val.toLowerCase();
      const found = CLICHES.filter(c => lower.includes(c));
      const badge = document.getElementById('inputClicheBadge');
      if (found.length > 0) {
        badge.style.display = 'inline-block';
        badge.innerText = found.length + ' AI CLICHÉS';
      } else {
        badge.style.display = 'none';
      }

      // Live rhythm & score estimate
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
          inScoreEl.style.color = est >= 70 ? 'var(--accent)' : (est >= 40 ? 'var(--warning)' : 'var(--danger)');
        }
      }
    }
    ['input', 'keyup', 'change', 'compositionend'].forEach(ev => inputText.addEventListener(ev, updateInputStats));
    inputText.addEventListener('paste', () => setTimeout(updateInputStats, 10));
    updateInputStats();

    // Aggression selection (Mode is always 'natural')
    state.mode = 'natural';
    document.querySelectorAll('#aggressionGroup button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#aggressionGroup button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.aggression = btn.getAttribute('data-agg');
      });
    });

    // Output Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.getAttribute('data-tab');
        state.activeTab = tab;
        outputText.style.display = tab === 'text' ? 'block' : 'none';
        diffView.style.display = tab === 'diff' ? 'block' : 'none';
        metricsView.style.display = tab === 'metrics' ? 'flex' : 'none';
        detectorView.style.display = tab === 'detector' ? 'flex' : 'none';

        if (tab === 'diff') {
          diffView.innerHTML = computeWordDiff(inputText.value, outputText.value);
        }
        if (tab === 'detector') {
          runDetectorScan();
        }
      });
    });

    // External Real AI Detectors (1-click Copy + Open)
    document.querySelectorAll('.ext-tool-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const textToCheck = outputText.value.trim() || inputText.value.trim();
        if (!textToCheck) {
          showToast('Inserisci o genera prima un testo da verificare');
          return;
        }
        const url = btn.getAttribute('data-detector-url');
        const name = btn.getAttribute('data-detector-name') || 'Detector';
        try {
          await navigator.clipboard.writeText(textToCheck);
          showToast('Testo copiato! Incollalo su ' + name);
        } catch {
          showToast('Apertura di ' + name + '...');
        }
        if (url) window.open(url, '_blank', 'noopener');
      });
    });

    function renderDetectorUI(det) {
      if (!det) return;
      document.getElementById('detHumanScore').innerText = det.humanScore + '%';
      document.getElementById('detAiScore').innerText = det.aiScore + '%';

      const bEl = document.getElementById('detBurst');
      if (bEl) {
        const bLabel = det.burstinessScore >= 35 ? 'Buono' : (det.burstinessScore >= 18 ? 'Medio' : 'Uniforme');
        bEl.innerText = det.burstinessScore + '% (' + bLabel + ')';
      }
      const pEl = document.getElementById('detPerp');
      if (pEl) {
        pEl.innerText = (det.lexicalDiversity ?? det.perplexityScore ?? 50) + '%';
      }

      const badge = document.getElementById('detVerdictBadge');
      if (det.humanScore >= 75) {
        badge.innerText = 'TESTO NATURALE';
        badge.style.color = 'var(--accent)';
        badge.style.borderColor = 'var(--accent)';
      } else if (det.humanScore >= 45) {
        badge.innerText = 'MISTO / DA RIVEDERE';
        badge.style.color = '#eab308';
        badge.style.borderColor = '#eab308';
      } else {
        badge.innerText = 'STILE MOLTO ROBOTICO';
        badge.style.color = '#ef4444';
        badge.style.borderColor = '#ef4444';
      }

      const issuesEl = document.getElementById('detIssuesList');
      if (issuesEl) {
        if (Array.isArray(det.issues) && det.issues.length > 0) {
          issuesEl.innerHTML = '<ul style="padding-left:16px; margin:0; display:flex; flex-direction:column; gap:4px;">' +
            det.issues.map(iss => '<li>' + iss + '</li>').join('') +
            '</ul>';
        } else {
          issuesEl.innerHTML = '<span style="color:var(--accent); font-weight:700;">No obvious robotic signals flagged by the local pre-check.</span>';
        }
      }

      const heatContainer = document.getElementById('detHeatmapContainer');
      if (det.sentences && det.sentences.length > 0) {
        heatContainer.innerHTML = det.sentences.map((s) => {
          const reasonsText = s.reasons.length > 0 ? ' [ ' + s.reasons.join(', ') + ' ]' : '';
          return '<span class="heat-sent ' + s.classification + '" title="AI Risk: ' + s.aiProbability + '%' + reasonsText + '">' + s.text + '</span> ';
        }).join('');
      } else {
        heatContainer.innerText = 'No sentences detected.';
      }

      const neuralBox = document.getElementById('neuralDetectorBox');
      const neuralBadge = document.getElementById('neuralDetBadge');
      const neuralSub = document.getElementById('neuralDetSub');
      if (neuralBox && neuralBadge && neuralSub) {
        if (det.neuralDetector && det.neuralDetector.available) {
          neuralBox.style.display = 'block';
          const ns = det.neuralDetector.humanScore;
          neuralBadge.innerText = ns + '% HUMAN (' + det.neuralDetector.verdict + ')';
          neuralBadge.style.color = ns >= 75 ? 'var(--accent)' : ns >= 45 ? '#eab308' : '#ef4444';
          neuralSub.innerText = 'Model: ' + det.neuralDetector.model + ' · AI Probability: ' + det.neuralDetector.aiScore + '%';
        } else {
          neuralBox.style.display = 'none';
        }
      }
    }

    // AI Detector Runner
    function updateExternalCharWarning(text) {
      const warnEl = document.getElementById('extCharWarning');
      if (!warnEl) return;
      const len = (text || '').trim().length;
      if (len > 0 && len < 300) {
        warnEl.style.display = 'block';
        warnEl.innerHTML = '<b>Short text (' + len + '/300 chars):</b> Copyleaks requires at least <b>300 characters</b> to scan, and external detectors are unreliable on very short snippets.';
      } else {
        warnEl.style.display = 'none';
      }
    }

    async function runDetectorScan() {
      const textToScan = outputText.value.trim() || inputText.value.trim();
      updateExternalCharWarning(textToScan);
      if (!textToScan) return;

      const scanLabel = document.getElementById('verifyScanLabel');
      if (scanLabel) scanLabel.innerText = 'SCANNING...';

      try {
        const res = await fetch('/api/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToScan, hfToken: state.hfToken })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Scan error');
        renderDetectorUI(data.detection);
      } catch (err) {
        console.error(err);
      } finally {
        if (scanLabel) scanLabel.innerText = 'DETECTOR AUDIT';
      }
    }

    document.getElementById('btnVerifyScan').addEventListener('click', () => {
      // Switch to detector tab and run scan
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === 'detector'));
      state.activeTab = 'detector';
      outputText.style.display = 'none';
      diffView.style.display = 'none';
      metricsView.style.display = 'none';
      detectorView.style.display = 'flex';
      setMobilePane('output', true);
      runDetectorScan();
    });

    // Auto-Refine Toggle
    const btnToggleAutoRefine = document.getElementById('btnToggleAutoRefine');
    if (btnToggleAutoRefine) {
      btnToggleAutoRefine.addEventListener('click', () => {
        state.autoRefine = !state.autoRefine;
        btnToggleAutoRefine.classList.toggle('btn-toggle-active', state.autoRefine);
        const lbl = document.getElementById('autoRefineLabel');
        if (lbl) lbl.innerText = state.autoRefine ? 'AUTO-REFINE: ON' : 'AUTO-REFINE: OFF';
      });
    }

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
        document.querySelector('.tab-btn[data-tab="text"]')?.click();
      } else if (pane === 'audit') {
        document.querySelector('.tab-btn[data-tab="detector"]')?.click();
        runDetectorScan();
      }
    }

    const mobAggCycleBtn = document.getElementById('btnMobAggCycle');
    const AGG_CYCLE = ['light', 'medium', 'aggressive'];
    const AGG_LABELS = { light: 'LIGHT ▾', medium: 'BALANCED ▾', aggressive: 'DEEP ▾' };
    if (mobAggCycleBtn) {
      mobAggCycleBtn.addEventListener('click', () => {
        const nextIdx = (AGG_CYCLE.indexOf(state.aggression) + 1) % AGG_CYCLE.length;
        state.aggression = AGG_CYCLE[nextIdx];
        mobAggCycleBtn.innerText = AGG_LABELS[state.aggression];
        document.querySelectorAll('#aggressionGroup button').forEach(b => b.classList.toggle('active', b.getAttribute('data-agg') === state.aggression));
        showToast('Strength: ' + state.aggression.toUpperCase());
      });
    }

    document.querySelectorAll('.mobile-pane-btn').forEach(b => {
      b.addEventListener('click', () => setMobilePane(b.getAttribute('data-pane'), true));
    });

    // Keep layout synced when resizing between desktop (> 860px) and narrow/mobile (<= 860px)
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && workspaceGrid) {
        workspaceGrid.setAttribute('data-mobile-pane', 'input');
      }
    });

    // Global Right-Side Slide-Out Drawer bindings (Desktop & Mobile)
    const sideDrawer = document.getElementById('sideDrawer');
    const sideDrawerOverlay = document.getElementById('sideDrawerOverlay');
    const btnOpenDrawer = document.getElementById('btnOpenDrawer');
    const btnCloseDrawer = document.getElementById('btnCloseDrawer');

    function setSideDrawerOpen(open) {
      if (!sideDrawer || !sideDrawerOverlay) return;
      sideDrawer.classList.toggle('open', open);
      sideDrawerOverlay.classList.toggle('open', open);
      sideDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    btnOpenDrawer?.addEventListener('click', () => {
      const isOpen = sideDrawer?.classList.contains('open');
      setSideDrawerOpen(!isOpen);
    });
    btnCloseDrawer?.addEventListener('click', () => setSideDrawerOpen(false));
    sideDrawerOverlay?.addEventListener('click', () => setSideDrawerOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sideDrawer?.classList.contains('open')) {
        setSideDrawerOpen(false);
      }
    });

    // Keep mobile aggression pill synced when changed inside drawer
    document.querySelectorAll('#aggressionGroup button').forEach(btn => {
      btn.addEventListener('click', () => {
        const agg = btn.getAttribute('data-agg');
        if (mobAggCycleBtn && AGG_LABELS[agg]) {
          mobAggCycleBtn.innerText = AGG_LABELS[agg];
        }
      });
    });

    document.getElementById('btnOpenSettings')?.addEventListener('click', () => setSideDrawerOpen(false));
    document.getElementById('drawerDetectorAudit')?.addEventListener('click', () => {
      setSideDrawerOpen(false);
      document.getElementById('btnVerifyScan')?.click();
    });
    document.getElementById('drawerSampleIt')?.addEventListener('click', () => {
      document.getElementById('btnTestIt')?.click();
      setSideDrawerOpen(false);
    });
    document.getElementById('drawerSampleEn')?.addEventListener('click', () => {
      document.getElementById('btnTestEn')?.click();
      setSideDrawerOpen(false);
    });
    document.getElementById('drawerExport')?.addEventListener('click', () => {
      document.getElementById('btnDownload')?.click();
      setSideDrawerOpen(false);
    });

    // Sample buttons
    document.getElementById('btnTestIt').addEventListener('click', () => { inputText.value = SAMPLE_IT; updateInputStats(); });
    document.getElementById('btnTestEn').addEventListener('click', () => { inputText.value = SAMPLE_EN; updateInputStats(); });
    document.getElementById('btnClear').addEventListener('click', () => { inputText.value = ''; updateInputStats(); });
    document.getElementById('btnPaste').addEventListener('click', async () => {
      try { const t = await navigator.clipboard.readText(); if (t) { inputText.value = t; updateInputStats(); } } catch {}
    });

    // Copy & Export
    document.getElementById('btnCopy').addEventListener('click', () => {
      if (!outputText.value) return;
      navigator.clipboard.writeText(outputText.value);
      const b = document.getElementById('btnCopy');
      b.innerText = 'COPIED!';
      showToast('Copied humanized text to clipboard');
      setTimeout(() => b.innerText = 'COPY', 1500);
    });
    document.getElementById('btnDownload').addEventListener('click', () => {
      if (!outputText.value) return;
      const blob = new Blob([outputText.value], {type:'text/markdown'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'skew-humanized.md';
      a.click();
    });

    // Re-pass button
    document.getElementById('btnRepass').addEventListener('click', () => {
      if (!outputText.value) return;
      inputText.value = outputText.value;
      outputText.value = '';
      updateInputStats();
      updateOutputStats('');
      document.getElementById('outBurst').innerText = '0%';
      document.getElementById('btnRepass').style.display = 'none';
    });

    // Run Humanizer
    async function runHumanize() {
      const text = inputText.value.trim();
      if (!text) return;

      btnRun.disabled = true;
      btnRun.innerText = 'PROCESSING...';
      errorBanner.style.display = 'none';
      const t0 = performance.now();

      // Progress bar animation
      const progressWrapper = document.getElementById('progressWrapper');
      const progressBar = document.getElementById('progressBar');
      const progressStepTitle = document.getElementById('progressStepTitle');
      const progressPercent = document.getElementById('progressPercent');

      progressWrapper.style.display = 'block';
      progressBar.style.width = '25%';
      progressPercent.innerText = '25%';
      progressStepTitle.innerText = state.autoRefine 
        ? '// PASS 1: REWRITING SYNTHETIC AI MARKERS...'
        : '// GENERATING HUMANIZED REWRITE...';

      let pVal = 25;
      const progressTimer = setInterval(() => {
        if (pVal < 85) {
          pVal += 15;
          progressBar.style.width = pVal + '%';
          progressPercent.innerText = pVal + '%';
          if (pVal >= 45 && state.autoRefine) {
            progressStepTitle.innerText = '// LOCAL PRE-CHECK: ANALYZING RHYTHM & CLICHÉ DENSITY...';
          }
          if (pVal >= 75 && state.autoRefine) {
            progressStepTitle.innerText = '// PASS 2/3: RESTRUCTURING CADENCE & SYNTACTIC VARIATION...';
          }
        }
      }, 700);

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

        if (!res.ok) {
          throw new Error(data.error || 'Transformation error');
        }

        clearInterval(progressTimer);
        progressBar.style.width = '100%';
        progressPercent.innerText = '100%';
        const finalScore = data.detection?.humanScore || data.humanizedMetrics?.humanScore || 90;
        progressStepTitle.innerText = '// TARGET REACHED: ' + finalScore + '% HUMAN PROBABILITY (' + latency + 'ms)';
        setTimeout(() => { progressWrapper.style.display = 'none'; }, 2200);

        outputText.value = data.humanizedText;
        updateOutputStats(data.humanizedText);
        setMobilePane('output', true);
        if (data.detection) {
          document.getElementById('outBurst').innerText = data.detection.burstinessScore + '%';
        }
        document.getElementById('btnRepass').style.display = 'inline-block';

        // Audit stats (unified score scale with Detector)
        if (data.originalMetrics && data.humanizedMetrics) {
          const beforeScore = data.originalDetection?.humanScore ?? data.originalMetrics.humanScore;
          const afterScore = data.detection?.humanScore ?? data.humanizedMetrics.humanScore;
          document.getElementById('auditScoreBefore').innerText = beforeScore + '%';
          document.getElementById('auditScoreAfter').innerText = afterScore + '%';
          document.getElementById('auditBurstDiff').innerText = data.originalMetrics.burstinessScore + '% -> ' + data.humanizedMetrics.burstinessScore + '%';
          document.getElementById('auditBurstBar').style.width = data.humanizedMetrics.burstinessScore + '%';
          document.getElementById('auditLexDiff').innerText = data.originalMetrics.lexicalDiversity + '% -> ' + data.humanizedMetrics.lexicalDiversity + '%';
          document.getElementById('auditLexBar').style.width = data.humanizedMetrics.lexicalDiversity + '%';

          const stripped = data.originalMetrics.clichesFound.filter(c => !data.humanizedMetrics.clichesFound.includes(c));
          if (stripped.length > 0) {
            document.getElementById('auditClichesList').innerHTML = stripped.map(c => '<span class="tag-cliche" style="margin-right:4px;">' + c + '</span>').join('');
          } else {
            document.getElementById('auditClichesList').innerText = 'No clichés found or all neutralized.';
          }
        }

        // Update AI Detector tab with clean pre-check & iterations
        updateExternalCharWarning(data.humanizedText);
        if (data.detection) {
          renderDetectorUI(data.detection);

          const iterBox = document.getElementById('iterationHistoryBox');
          const iterList = document.getElementById('iterationHistoryList');
          if (data.iterations && data.iterations.length > 0) {
            iterBox.style.display = 'block';
            iterList.innerHTML = data.iterations.map(it => {
              const color = it.humanScore >= 75 ? 'var(--accent)' : it.humanScore >= 45 ? '#eab308' : '#ef4444';
              return '<div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding:4px 0;">' +
                '<span><b>Pass ' + it.pass + '</b></span>' +
                '<span style="color:' + color + ';"><b>' + it.humanScore + '% Natural</b> (Burstiness: ' + it.burstinessScore + '%)</span>' +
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
        document.getElementById('progressWrapper').style.display = 'none';
        errorBanner.innerText = err.message;
        errorBanner.style.display = 'block';
      } finally {
        btnRun.disabled = false;
        btnRun.innerHTML = '<span>HUMANIZE TEXT</span>';
      }
    }
    btnRun.addEventListener('click', runHumanize);

    // Keyboard Shortcuts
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
    function openModal() {
      if (!ALLOWED_PROVIDERS.includes(state.provider)) {
        state.provider = 'cf-ai';
        state.model = '@cf/mistralai/mistral-small-3.1-24b-instruct';
      }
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
    function toggleModelGroup(prov) {
      const grp = document.getElementById('cfgModelGroup');
      const ollamaGrp = document.getElementById('cfgOllamaGroup');
      const keyGrp = document.getElementById('cfgApiKeyGroup');
      if (grp) grp.style.display = prov === 'heuristic' ? 'none' : 'block';
      if (ollamaGrp) ollamaGrp.style.display = prov === 'ollama' ? 'block' : 'none';
      if (keyGrp) keyGrp.style.display = ['groq', 'gemini', 'openrouter'].includes(prov) ? 'block' : 'none';
    }

    document.getElementById('pillConfig').addEventListener('click', openModal);
    document.getElementById('btnOpenSettings').addEventListener('click', openModal);
    document.getElementById('btnCloseSettings').addEventListener('click', () => settingsModal.classList.remove('open'));

    document.querySelectorAll('.provider-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.provider-btn').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        const p = b.getAttribute('data-prov');
        toggleModelGroup(p);
        const defaults = {
          'cf-ai': '@cf/mistralai/mistral-small-3.1-24b-instruct',
          'ollama': 'gemma2:9b',
          'groq': 'llama-3.3-70b-versatile',
          'gemini': 'gemini-2.0-flash',
          'openrouter': 'meta-llama/llama-3.3-70b-instruct',
          'heuristic': 'precision-nlp-engine'
        };
        document.getElementById('cfgModel').value = defaults[p] || 'default';
      });
    });

    document.getElementById('cfgTemp').addEventListener('input', (e) => {
      document.getElementById('tempVal').innerText = e.target.value;
    });

    document.getElementById('btnSaveConfig').addEventListener('click', () => {
      const selectedBtn = document.querySelector('.provider-btn.selected');
      state.provider = selectedBtn ? selectedBtn.getAttribute('data-prov') : 'cf-ai';
      state.model = document.getElementById('cfgModel').value;
      state.ollamaUrl = (document.getElementById('cfgOllamaUrl').value || 'http://localhost:11434').trim();
      state.apiKey = document.getElementById('cfgApiKey').value.trim();
      state.hfToken = document.getElementById('cfgHfToken').value.trim();
      state.temperature = parseFloat(document.getElementById('cfgTemp').value);
      try {
        localStorage.setItem('desynt_cf_cfg', JSON.stringify(state));
      } catch {}
      updatePill();
      settingsModal.classList.remove('open');
      showToast('Engine configuration saved');
    });
  </script>
  ${getGravityEasterEggScript('.panel, .action-bar, header, footer')}
</body>
</html>`;
}

export function renderPrivacyHTML(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#2e3440">
  <title>SKEW // Data Handling &amp; Privacy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #2e3440;
      --surface: #2e3440;
      --card: #3b4252;
      --border: #434c5e;
      --accent: #88c0d0;
      --text: #d8dee9;
      --silver: #d8dee9;
      --muted: rgba(216, 222, 233, 0.6);
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--mono);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      line-height: 1.65;
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 12px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .btn-back {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      color: var(--text);
      padding: 7px 14px;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      text-decoration: none;
      transition: border-color 0.18s ease, color 0.18s ease;
    }
    .btn-back:hover { border-color: var(--accent); color: var(--accent); }
    main {
      max-width: 860px;
      width: 100%;
      margin: 32px auto;
      padding: 0 20px;
      flex: 1;
    }
    h1 { font-size: 20px; font-weight: 800; margin-bottom: 6px; letter-spacing: 0.5px; }
    .subtitle { color: var(--muted); font-size: 12px; margin-bottom: 24px; }
    .section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
      margin-bottom: 16px;
    }
    .section h2 {
      font-size: 13px;
      color: var(--accent);
      margin-bottom: 10px;
      letter-spacing: 0.4px;
    }
    .section p, .section li {
      font-size: 12px;
      color: var(--silver);
    }
    .section ul { padding-left: 18px; display: flex; flex-direction: column; gap: 6px; }
    code { color: var(--accent); background: var(--card); padding: 1px 5px; font-size: 11px; }
    footer {
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 12px 20px;
      text-align: center;
      font-size: 11px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 52" width="80" height="26">
        <rect width="160" height="52" fill="#88c0d0" rx="4"/>
        <text x="80" y="34" fill="#242933" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="24" font-weight="900" letter-spacing="3" text-anchor="middle">SKEW</text>
      </svg>
      <span style="color:var(--muted); font-size:12px;">// DATA HANDLING &amp; PRIVACY</span>
    </div>
    <div style="display:flex; gap:8px; align-items:center;">
      <a href="/" class="btn-back">← HOME</a>
      <a href="/app" class="btn-back" style="border-color:var(--accent); color:var(--accent);">OPEN DASHBOARD →</a>
    </div>
  </header>

  <main>
    <h1>DATA HANDLING &amp; PRIVACY</h1>
    <p class="subtitle">Transparent breakdown of how SKEW processes text, stores settings, and handles third-party engines.</p>

    <div class="section">
      <h2>01. ZERO SERVER-SIDE TEXT RETENTION</h2>
      <p>SKEW does not maintain a database, user accounts, or analytics logs of submitted or rewritten text. Every request is processed transiently in memory and returned directly to your browser or terminal.</p>
    </div>

    <div class="section">
      <h2>02. WHERE YOUR TEXT IS PROCESSED (BY ENGINE)</h2>
      <ul>
        <li><b>Cloudflare Workers AI (<code>cf-ai</code>):</b> Text is sent over TLS to Cloudflare's Workers AI inference endpoint for rewriting and immediately discarded after response.</li>
        <li><b>External API Providers (<code>groq</code>, <code>gemini</code>, <code>openrouter</code>):</b> Text is transmitted directly to the chosen provider using your API key, subject to that provider's API privacy policy.</li>
        <li><b>Ollama Local (<code>ollama</code>):</b> Requests go exclusively to your local endpoint (<code>http://localhost:11434</code>). No text leaves your machine.</li>
        <li><b>Offline Engine (<code>heuristic</code>):</b> Runs deterministic NLP transformations locally with zero external network requests.</li>
      </ul>
    </div>

    <div class="section">
      <h2>03. BROWSER &amp; LOCAL STORAGE</h2>
      <p>The web app uses browser <code>localStorage</code> (<code>desynt_cf_cfg</code>) solely to remember your selected engine, model, temperature, theme, and any API key you enter. The CLI stores its settings in <code>~/.skew-cli.json</code>. No tracking cookies or third-party telemetry scripts are used.</p>
    </div>

    <div class="section">
      <h2>04. LOCAL PRE-CHECK VS. EXTERNAL AI DETECTORS</h2>
      <p>SKEW's built-in audit computes local stylistic heuristics (sentence length variance, lexical diversity, cliché density). It does <b>not</b> call Copyleaks, GPTZero, Turnitin, or Sapling APIs. Clicking an external detector button only copies your text to your clipboard and opens that third-party website in a new tab.</p>
    </div>
  </main>

  <footer>SKEW // Minimalist AI Text Humanizer · Zero-Retention Architecture</footer>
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
  return `<span style="display:inline-flex;align-items:center;gap:5px;opacity:0.6;" title="Try the arrows">${up}${up}${down}${down}${right}${left}${right}${left}</span>`;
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

        // Second Easter egg: assemble .eg-stay words into a large, centered floating sentence
        const stayEls = Array.from(document.querySelectorAll('.eg-stay'));
        if (stayEls.length > 0) {
          const secretText = stayEls.map((s) => (s.textContent || '').trim()).join(' ');
          stayEls.forEach((s) => { s.style.visibility = 'hidden'; });

          const banner = document.createElement('div');
          banner.innerText = secretText;
          banner.style.cssText =
            'position:fixed;left:50%;top:18%;transform:translate(-50%,-50%) scale(0.95);z-index:1600;' +
            'max-width:88vw;text-align:center;color:#d8dee9;font-weight:800;' +
            'font-size:clamp(22px, 3vw, 32px);line-height:1.35;letter-spacing:-0.4px;' +
            'font-family:inherit;pointer-events:none;opacity:0;' +
            'transition:opacity 0.5s ease, transform 0.5s ease;';
          document.body.appendChild(banner);
          requestAnimationFrame(() => {
            banner.style.opacity = '1';
            banner.style.transform = 'translate(-50%,-50%) scale(1)';
          });
        }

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
        resetBtn.style.cssText = 'position:fixed;top:14px;right:14px;z-index:2000;background:#88c0d0;color:#2e3440;border:none;border-radius:10px;padding:8px 14px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;';
        resetBtn.onclick = () => location.reload();
        document.body.appendChild(resetBtn);

        // Full-screen SKEW Jump (Doodle Jump style in Nord 3-color pixel-square palette)
        const hud = document.createElement('div');
        hud.style.cssText =
          'position:fixed;top:14px;left:20px;right:150px;z-index:2000;' +
          'display:flex;justify-content:space-between;align-items:center;' +
          'font-family:inherit;font-size:12px;font-weight:700;color:#d8dee9;pointer-events:none;';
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
          // Keep next platform within reachable horizontal distance of prevX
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
          const lane = laneBounds();
          const cx = canvas.width / 2;
          // Starting safe platform above the fallen gravity pile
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
          // Blocky square head + body
          ctx.fillRect(px + u, py, 5 * u, 4 * u);
          ctx.fillRect(px, py + 2 * u, 7 * u, 3 * u);
          // Eyes
          ctx.fillStyle = '#2e3440';
          ctx.fillRect(px + 2 * u, py + u, u, u);
          ctx.fillRect(px + 4 * u, py + u, u, u);
          // Legs tucked when jumping up, extended when falling
          ctx.fillStyle = '#88c0d0';
          const legH = vy < 0 ? u : 2 * u;
          ctx.fillRect(px + u, py + 5 * u, u, legH);
          ctx.fillRect(px + 5 * u, py + 5 * u, u, legH);
        }

        function stepGame() {
          const lane = laneBounds();
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Subtle pixel clouds spread across the full screen
          ctx.fillStyle = 'rgba(216, 222, 233, 0.10)';
          for (const c of clouds) {
            c.x += 0.3;
            if (c.x > canvas.width + 20) c.x = -c.w - 20;
            ctx.fillRect(Math.round(c.x), c.y, c.w, 8);
            ctx.fillRect(Math.round(c.x) + 10, c.y - 6, c.w - 20, 6);
          }

          // Subtle vertical lane guides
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

            // Update moving platforms & check landing while falling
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

            // Scroll camera upward as player climbs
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

          // Draw square pixel platforms
          for (const p of platforms) {
            ctx.fillStyle = p.boost ? '#88c0d0' : '#434c5e';
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
            ctx.fillStyle = p.boost ? '#d8dee9' : '#d8dee9';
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

export function renderLandingHTML(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#2e3440">
  <title>SKEW // AI Text Humanizer</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #2e3440;
      --surface: #2e3440;
      --card: #3b4252;
      --border: #434c5e;
      --border-hover: #88c0d0;
      --accent: #88c0d0;
      --accent-hover: #88c0d0;
      --text: #d8dee9;
      --silver: #d8dee9;
      --muted: rgba(216, 222, 233, 0.6);
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    html { scroll-behavior: smooth; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--mono);
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      line-height: 1.6;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--bg);
      border-bottom: 1px solid rgba(216, 222, 233, 0.08);
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; }
    .nav-links { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .nav-link {
      color: var(--muted);
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
    }
    .nav-link:hover { color: var(--text); }
    .btn-primary {
      background: var(--accent);
      color: #242933;
      padding: 10px 18px;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 800;
      text-decoration: none;
      border: none;
      border-radius: 9999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      letter-spacing: 0.3px;
      transition: opacity 0.18s ease, transform 0.15s ease;
    }
    .btn-primary:hover { opacity: 0.92; transform: translateY(-1px); }
    .btn-primary:disabled { opacity: 0.6; cursor: wait; transform: none; }
    .btn-secondary {
      background: var(--card);
      color: var(--text);
      padding: 10px 18px;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      border: none;
      border-radius: 9999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease;
    }
    .btn-secondary:hover { background: #434c5e; color: var(--accent); transform: translateY(-1px); }
    main {
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
      padding: 36px 24px 48px;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .hero-split {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      gap: 36px;
      align-items: center;
      margin-bottom: 0;
    }
    @media (max-width: 900px) {
      main { justify-content: flex-start; padding: 28px 20px 36px; }
      .hero-split { grid-template-columns: 1fr; gap: 22px; }
    }
    @media (max-width: 640px) {
      header { padding: 10px 16px; gap: 10px; }
      .nav-links { gap: 10px; }
      .btn-primary, .btn-secondary { padding: 9px 14px; font-size: 11px; }
      main { padding: 24px 16px 32px; }
      .hero-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .hero-actions a { justify-content: center; text-align: center; }
      footer { padding: 12px 16px; }
    }
    .hero-left {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 8px 0;
    }
    .badge {
      display: inline-block;
      width: fit-content;
      color: var(--accent);
      border: 1px solid rgba(136, 192, 208, 0.35);
      background: rgba(136, 192, 208, 0.10);
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 10.5px;
      font-weight: 700;
      margin-bottom: 16px;
    }
    h1 {
      font-size: clamp(26px, 3.6vw, 40px);
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 16px;
      letter-spacing: -0.6px;
    }
    .hero-desc {
      color: var(--silver);
      font-size: 13px;
      margin-bottom: 24px;
      line-height: 1.7;
    }
    .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
    .trust-strip {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      font-size: 11px;
      color: var(--muted);
      border-top: 1px solid var(--border);
      padding-top: 14px;
    }
    .trust-strip span b { color: var(--accent); }
    .demo-card {
      background: var(--card);
      border: 1px solid rgba(216, 222, 233, 0.08);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .demo-head {
      background: var(--card);
      border-bottom: 1px solid rgba(216, 222, 233, 0.08);
      padding: 10px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
    }
    .demo-body { padding: 16px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
    .demo-textarea {
      width: 100%;
      min-height: 140px;
      background: var(--bg);
      border: 1px solid rgba(216, 222, 233, 0.08);
      border-radius: 10px;
      color: var(--text);
      font-family: var(--mono);
      font-size: 12px;
      padding: 12px;
      resize: vertical;
      line-height: 1.55;
      outline: none;
    }
    .demo-textarea:focus { border-color: var(--accent); }
    .demo-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .demo-result {
      display: none;
      background: var(--bg);
      border: 1px solid var(--accent);
      border-radius: 10px;
      padding: 12px;
      font-size: 12px;
      color: var(--text);
      line-height: 1.55;
    }
    .section-title {
      font-size: 12px;
      color: var(--accent);
      font-weight: 700;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }
    .section-heading {
      font-size: 20px;
      font-weight: 800;
      margin-bottom: 20px;
    }
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
      margin-bottom: 44px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px;
      transition: border-color 0.18s ease, transform 0.15s ease;
    }
    .card:hover { border-color: var(--border-hover); transform: translateY(-2px); }
    .card-tag { color: var(--accent); font-size: 10.5px; font-weight: 700; margin-bottom: 8px; }
    .card h3 { font-size: 14px; font-weight: 700; margin-bottom: 8px; }
    .card p { font-size: 12px; color: var(--muted); line-height: 1.65; }
    .cli-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    code {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--accent);
      padding: 6px 12px;
      font-size: 12px;
    }
    footer {
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 14px 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 11px;
      color: var(--muted);
    }
    footer a { color: var(--accent); text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <header>
    <a href="/" class="brand">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 52" width="80" height="26">
        <rect width="160" height="52" fill="#88c0d0" rx="4"/>
        <text x="80" y="34" fill="#242933" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="24" font-weight="900" letter-spacing="3" text-anchor="middle">SKEW</text>
      </svg>
    </a>
    <nav class="nav-links">
      <a href="/app" class="btn-primary">OPEN DASHBOARD →</a>
    </nav>
  </header>

  <main>
    <section class="hero-split">
      <div class="hero-left">
        <h1>Make your writing sound human again.</h1>
        <p class="hero-desc">SKEW rewrites stiff drafts into clear prose. <span class="eg-stay">Machines</span> <span class="eg-stay">fall</span> for rigid templates, <span class="eg-stay">while</span> <span class="eg-stay">you</span> <span class="eg-stay">climb</span> <span class="eg-stay">higher</span> <span class="eg-stay">above</span> <span class="eg-stay">the</span> <span class="eg-stay">noise.</span></p>
        <div class="hero-actions">
          <a href="/app" class="btn-primary">OPEN DASHBOARD →</a>
          <a href="/privacy" class="btn-secondary">DATA &amp; PRIVACY</a>
        </div>
      </div>

      <div class="demo-card">
        <div class="demo-head">
          <span>QUICK TRY // HEURISTIC ENGINE</span>
          <button id="btnLoadSample" class="btn-secondary" style="padding:4px 10px; font-size:10px;">LOAD SAMPLE</button>
        </div>
        <div class="demo-body">
          <textarea id="landingInput" class="demo-textarea" placeholder="Paste an AI-sounding paragraph here to test SKEW right away..."></textarea>
          <div class="demo-foot">
            <span id="landingMeta" style="font-size:11px; color:var(--muted);">0 chars · Runs locally</span>
            <button id="btnQuickRun" class="btn-primary" style="padding:8px 14px;">HUMANIZE NOW</button>
          </div>
          <div id="landingResult" class="demo-result"></div>
          <div id="landingResultFoot" style="display:none; justify-content:space-between; align-items:center; font-size:11px;">
            <span id="landingScore" style="color:var(--accent); font-weight:700;"></span>
            <a href="/app" style="color:var(--accent); text-decoration:none; font-weight:700;">OPEN IN FULL DASHBOARD →</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    ${getArrowHintHTML()}
    <div style="display:flex; gap:16px;">
      <a href="/app">Open Dashboard</a>
      <a href="/privacy">Data Handling &amp; Privacy</a>
    </div>
  </footer>

  <script>
    const SAMPLE = "It is important to remember that in today's ever-evolving digital landscape, artificial intelligence plays a pivotal role in transforming modern workflows. Furthermore, this technology represents a constant challenge while laying the groundwork for new opportunities, allowing teams to optimize operations and ensuring faster outcomes.";
    const inp = document.getElementById('landingInput');
    const meta = document.getElementById('landingMeta');
    const btnSample = document.getElementById('btnLoadSample');
    const btnRun = document.getElementById('btnQuickRun');
    const resBox = document.getElementById('landingResult');
    const resFoot = document.getElementById('landingResultFoot');
    const resScore = document.getElementById('landingScore');

    inp.addEventListener('input', () => {
      meta.innerText = inp.value.trim().length + ' chars · Heuristic engine';
    });

    btnSample.addEventListener('click', () => {
      inp.value = SAMPLE;
      meta.innerText = SAMPLE.length + ' chars · Heuristic engine';
    });

    btnRun.addEventListener('click', async () => {
      const text = inp.value.trim();
      if (!text) { inp.value = SAMPLE; }
      const targetText = inp.value.trim();
      btnRun.disabled = true;
      btnRun.innerText = 'PROCESSING...';
      try {
        const r = await fetch('/api/humanize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: targetText, provider: 'heuristic', mode: 'natural', aggression: 'medium' })
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'Error');
        resBox.style.display = 'block';
        resBox.innerText = data.humanizedText;
        resFoot.style.display = 'flex';
        const score = data.detection?.humanScore ?? '--';
        resScore.innerText = 'Local pre-check: ' + score + '% human-like';
      } catch (e) {
        resBox.style.display = 'block';
        resBox.innerText = 'Error: ' + e.message;
      } finally {
        btnRun.disabled = false;
        btnRun.innerText = 'HUMANIZE NOW';
      }
    });
  </script>
  ${getGravityEasterEggScript('header, .hero-left, .demo-card, footer')}
</body>
</html>`;
}

