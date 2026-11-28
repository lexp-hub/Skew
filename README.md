<div align="center">
  <img src="logo.svg" alt="Skew Logo" width="140" />
  <p align="center">
    <strong>Minimalist AI Text Humanizer, Pre-Check Auditor &amp; Terminal CLI</strong>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/Platform-Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/Default_Engine-Heuristic_NLP-88c0d0?style=flat-square" alt="Heuristic NLP" />
    <img src="https://img.shields.io/badge/Local_AI-Ollama_Ready-2e3440?style=flat-square" alt="Ollama" />
    <img src="https://img.shields.io/badge/Neural_Detector-HF_RoBERTa-d8dee9?style=flat-square" alt="HF RoBERTa" />
    <img src="https://img.shields.io/badge/License-MIT-emerald?style=flat-square" alt="License" />
  </p>
</div>

---

**Skew** is a zero-retention text humanizer and stylistic auditor running on Cloudflare Workers (Web UI) and Node.js (`skw` terminal CLI). It strips robotic chatbot markers, breaks symmetric LLM structures, and preserves technical precision across English and Italian.

### Key Capabilities

- **Copyleaks-Safe Heuristic Engine (Default)**: Deterministic linguistic rewriter (`src/localEngine.ts`) that runs in milliseconds without LLM token-distribution fingerprints—breaking 3-item tricolons, inverting cause-effect clauses, and preserving domain/technical nouns.
- **Multi-Engine AI Support**: Connect **Ollama** (`http://localhost:11434`, e.g. `gemma2:9b`), **Cloudflare Workers AI**, **Groq**, **Gemini**, or **OpenRouter** with an automatic meaning-retention guard (`computeMeaningRetentionPenalty`) in `autoRefineHumanize`.
- **Transparent Pre-Check + Optional Neural Detector**: Local stylistic audit (Burstiness, Lexical TTR, Cliché Heatmap) plus optional **Hugging Face RoBERTa** (`fakespot-ai/roberta-base-ai-text-detection-v1`) via `HF_TOKEN`, alongside 1-click links to Copyleaks (with 300-char minimum warning) and GPTZero.
- **Web App & Terminal CLI**:
  - Web: Landing menu (`/`), Workspace Dashboard (`/app`), and Data Handling & Privacy (`/privacy`).
  - CLI (`skw`): Interactive REPL with live `/` command hints + `Tab` completion, `/diff`, `/file`, `/save`, `/btw` background multitasking, and `/settings`.

### Quick Start

```bash
# Start local Cloudflare Worker dev server (http://localhost:8787)
npm run dev

# Run SKEW from the terminal
npm run cli
# or globally if linked as `skw`:
skw --sample --provider heuristic
```

For full architecture, module-by-module explanations, and API contracts, see [DOCUMENTATION.md](DOCUMENTATION.md).

---

## Legal & Methodology Attribution

Skew's stylistic metrics are inspired by published research from **GPTZero** (Perplexity & Burstiness), **RoBERTa** neural text classifiers, and **Wikipedia WikiProject AI Cleanup** (*Signs of AI writing*).

> **Disclaimer:** Skew is an independent open-source tool and is **not** affiliated with Copyleaks, GPTZero, Turnitin, Sapling, or Hugging Face. Local pre-check scores are stylistic estimates, not live third-party detector API responses unless `HF_TOKEN` is configured.

## License

[MIT](LICENSE)
