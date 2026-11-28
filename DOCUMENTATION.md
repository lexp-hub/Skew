# SKEW — ARCHITECTURE & TECHNICAL DOCUMENTATION
# Textbook-style guide for anyone reading, maintaining, or extending the SKEW codebase.

================================================================================
TABLE OF CONTENTS
================================================================================
1. Why SKEW Exists (The Core Problem)
2. Module Map (Where Everything Lives)
3. Why the Heuristic Engine Is Default (vs. LLM Rewriting)
4. Deep Dive: Heuristic Pipeline (`src/localEngine.ts` & `src/lexicon.ts`)
5. Deep Dive: LLM Pipeline & Meaning-Retention Guard (`src/humanizer.ts`)
6. Deep Dive: Hybrid Detector (`src/detector.ts`)
7. Web Routes & UI Architecture (`src/index.ts` & `src/ui.ts`)
8. Terminal CLI Architecture (`src/cli.ts`)
9. HTTP API Reference

================================================================================
1. WHY SKEW EXISTS (THE CORE PROBLEM)
================================================================================
Modern AI detectors (Copyleaks, GPTZero, ZeroGPT) do not just scan for cliché words like
"delve" or "moreover". They use neural classifiers trained on:
  a) Token probability distributions (how predictable each next word is to an LLM).
  b) Rhetorical symmetry (3-item tricolon lists, "Not X but Y" contrasts, semicolons).
  c) "AI-Polished" / "AI-Paraphrased" footprints (thesaurus swaps that raise register
     unnaturally while leaving the exact sentence skeleton unchanged).

Asking an LLM to "rewrite naturally" often fails against Copyleaks because the LLM still
samples from an LLM token distribution and defaults to polished essay rhetoric. SKEW solves
this with a dual architecture:
  1. A fast, deterministic Heuristic Engine (`src/localEngine.ts`) as the default.
  2. An optional LLM pipeline (`src/humanizer.ts`) guarded by meaning-retention checks.

================================================================================
2. MODULE MAP (WHERE EVERYTHING LIVES)
================================================================================
- `src/index.ts`       -> Cloudflare Worker HTTP router (`/`, `/app`, `/privacy`, `/api/*`).
- `src/localEngine.ts` -> Offline deterministic humanizer (syntax, cadence, grammar, guards).
- `src/lexicon.ts`     -> Bilingual EN/IT cliché database, audit weights, and grammar metadata.
- `src/humanizer.ts`   -> LLM prompt builder, multi-provider router, sanitizer, auto-refine loop.
- `src/detector.ts`    -> Local stylistic pre-check + Hugging Face RoBERTa neural detector.
- `src/metrics.ts`     -> Lightweight word/character/burstiness/TTR summary metrics.
- `src/ui.ts`          -> Self-contained HTML/CSS/JS for `/`, `/app`, and `/privacy`.
- `src/cli.ts`         -> Terminal interface (`skw`) sharing the exact same core engines.

================================================================================
3. WHY THE HEURISTIC ENGINE IS DEFAULT (VS. LLM REWRITING)
================================================================================
In practice, neural detectors like Copyleaks flag LLM-rewritten text far more often than
deterministically restructured text. By defaulting to `heuristic` (`precision-nlp-engine`):
  - Latency is < 30 ms with zero API keys or rate limits.
  - Original human/author vocabulary is preserved instead of regenerated from LLM softmax
    probabilities.
  - Cloud/local LLMs (`cf-ai`, `ollama`, `groq`, `gemini`, `openrouter`) remain one click
    away in Settings (`[F2]` in Web UI, `/settings` in `skw`).

================================================================================
4. DEEP DIVE: HEURISTIC PIPELINE (`src/localEngine.ts` & `src/lexicon.ts`)
================================================================================
Every paragraph passes through `runSingleLocalPass()` in `src/localEngine.ts`:

Step 1 — Syntactic Deconstruction (`rewriteSyntacticPatterns`):
  - Unwraps rigid structures ("non si tratta solo di X, ma anche di Y", "it is not only
    about X, but also about Y", trailing gerunds/participles like ", permettendo di...").
  - Compresses wordy filler ("in order to" -> "to", "is able to" -> "can", "al fine di" ->
    "per", "è in grado di" -> "può").
  - Inverts occasional "X because Y." -> "Since Y, X." (guarded so adverbs like "simply",
    "only", "just", "not" are never stranded at the end of a sentence).

Step 2 — Lexicon & Cliché Replacement (`ITALIAN_AI_LEXICON`, `ENGLISH_AI_LEXICON`, rules):
  - Replaces known AI tropes while preserving gender/number agreement in Italian
    (e.g., "un mosaico di" -> "una serie di", never plural "diverse" before singular nouns;
    "approccio olistico" -> masculine "metodo integrato", never feminine "visione").

Step 3 — Cadence, Burstiness & Anti-Symmetry (`sculptCadenceAndBurstiness`):
  - Runs on texts with >= 10 words (when aggression != 'light'), including 1-2 sentence texts.
  - Splits long compound clauses (>= 12 words) and `while + -ing` clauses (>= 22 words).
  - Merges uniform 6-13 word pairs (when >= 3 sentences exist), preserving ALL-CAPS acronyms.
  - `asymPass`:
    * Breaks 3-item tricolons (`A, B, and C` -> `A and B (plus C)`).
    * Varies repetitive `And ...` / `E ...` sentence starters.
    * Occasionally injects natural parenthetical asides or editorial quotes (~25% chance,
      only before safe clause commas, never inside noun lists).
    * Swaps formal semicolons (`; `) for colons or periods.

Step 4 — Context-Aware Synonym Diversification (`diversifyRepeatedWords`):
  - Only diversifies repeated words (2nd+ occurrence) OR runs `applyFallbackHumanVariation`
    when a short text (>= 4 words) would otherwise come back 100% unchanged.
  - `isTechnicalOrSpecificContext()` + `DOMAIN_SENSITIVE_TERMS` protect technical/domain
    nouns (`modello`, `sistema`, `framework`, `performance`, `system`, etc.), quoted text,
    and mid-sentence proper nouns so technical accuracy is never corrupted.

Step 5 — Grammar & Article Agreement (`fixGrammarAndArticles` in `applyStyleFormulas`):
  - English: fixes `a` / `an` and `to + gerund` infinitive errors; preserves capitalization on
    contractions (`They are` -> `They're`, never `they're`).
  - Italian: fixes `un / uno / una / un'` and `il / lo / l'` around replaced nouns.
  - Strips em dashes (`—` / `–`) and enforces sentence-start capitalization.

================================================================================
5. DEEP DIVE: LLM PIPELINE & MEANING-RETENTION GUARD (`src/humanizer.ts`)
================================================================================
When an LLM provider is selected (`cf-ai`, `ollama`, `groq`, `gemini`, `openrouter`):
  - `buildHumanizerSystemPrompt()` puts Meaning Preservation as Rule #1, explicitly bans
    LLM tricolons, chiasmus, essay rhetoric, and em dashes (`—`).
  - `sanitizeAndHarmonizeOutput()` strips chatter preambles, hallucinated definitions for
    short inputs, markdown decorators, em dashes, and runs `diversifyRepeatedWords` on 18+
    word outputs without re-running mechanical syntax rewrites on good LLM prose.
  - `autoRefineHumanize()` runs up to 2–3 passes at controlled temperatures (0.75–0.85) and
    applies `computeMeaningRetentionPenalty()` to reject candidates that truncate or drop
    key content words just to game the local heuristic score.

================================================================================
6. DEEP DIVE: HYBRID DETECTOR (`src/detector.ts`)
================================================================================
1. Local Pre-Check (`detectHumanity`):
   - Measures Burstiness (sentence length CV), Lexical Diversity (TTR + Hapax Legomena),
     Starter Entropy, Cliché Density, and Uniformity Penalties.
   - Produces per-sentence risk classification (`human`, `mixed`, `ai`) and actionable issues.
   - Explicitly labeled as a local stylistic estimate (not a Copyleaks/GPTZero API response).
2. Free Neural Detector (`detectWithHuggingFace` / `detectHumanityHybrid`):
   - When `HF_TOKEN` is provided (in `.env` or browser settings), queries Hugging Face's
     current Serverless Router (`https://router.huggingface.co/hf-inference/models/fakespot-ai/roberta-base-ai-text-detection-v1`).
   - Gracefully falls back to the local pre-check if no token is present or if rate-limited.

================================================================================
7. WEB ROUTES & UI ARCHITECTURE (`src/index.ts` & `src/ui.ts`)
================================================================================
- `/`             -> Minimalist 2-column Landing Menu (`renderLandingHTML`) with Quick Try
                     demo, navigation to `/app`, and the Konami Gravity + SKEW JUMP easter egg.
- `/app`          -> Full Workspace Dashboard (`renderDashboardHTML`) with Diff, Metrics,
                     Local Pre-Check + RoBERTa Detector, Copyleaks 300-char minimum warning,
                     and Engine Configuration modal (`[F2]`).
- `/privacy`      -> Data Handling & Privacy documentation (`renderPrivacyHTML`).
- Design Palette  -> Flat 3-color Nord theme (`#2e3440`, `#d8dee9`, `#88c0d0`) with soft
                     rounded corners (`14px` / `10px` / `8px`).

================================================================================
8. TERMINAL CLI ARCHITECTURE (`src/cli.ts`)
================================================================================
`skw` (bundled via `esbuild` from `src/cli.ts` to `.cli.mjs`) runs the exact same engines
from any directory:
  - Raw-mode slash-command autocomplete (`/` hints + underline + `Tab` completion).
  - Commands: `/help`, `/settings`, `/mode`, `/aggr`, `/sample`, `/audit`, `/diff`,
    `/repass`, `/copy`, `/file`, `/save`, `/btw` (background concurrent jobs), `/jobs`, `/bye`.
  - Sets the terminal window/tab title via OSC 0 (`SKEW — <provider> (<model>)`).

================================================================================
9. HTTP API REFERENCE
================================================================================
POST /api/humanize
  Body: { text, provider?, model?, apiKey?, hfToken?, ollamaBaseUrl?, mode?, aggression?,
          temperature?, autoRefine? }
  Returns: { success, humanizedText, originalMetrics, humanizedMetrics, originalDetection,
             detection, iterations }

POST /api/detect
  Body: { text, hfToken? }
  Returns: { success, detection } (includes `neuralDetector` if `HF_TOKEN` was provided)

GET /api/models
  Returns available providers and model lists.
