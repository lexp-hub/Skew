# SKEW — Technical Reference

## 1. System Architecture

SKEW consists of a shared core (`src/localEngine.ts`, `src/lexicon.ts`, `src/humanizer.ts`, `src/detector.ts`, `src/metrics.ts`) exposed through two entry points:

- **Cloudflare Worker (`src/index.ts`, `src/ui.ts`)**: serves the web routes (`/`, `/app`, `/privacy`) and JSON endpoints (`/api/humanize`, `/api/detect`, `/api/models`).
- **Node.js CLI (`src/cli.ts`)**: bundled via `esbuild` to `.cli.mjs` and invoked via `skw` or `npm run cli`.

Both interfaces execute the same transformation and detection functions.

---

## 2. Module Overview

| File | Responsibility |
| :--- | :--- |
| `src/index.ts` | Worker `fetch` handler, CORS headers, route dispatching |
| `src/localEngine.ts` | Deterministic linguistic transformations, cadence sculpting, grammar agreement |
| `src/lexicon.ts` | EN/IT cliché patterns, replacement tables, audit weights, contrastive examples |
| `src/humanizer.ts` | LLM prompt construction, provider HTTP clients, sanitization, auto-refine loop |
| `src/detector.ts` | Local stylistic pre-check (`detectHumanity`) and Hugging Face RoBERTa integration |
| `src/metrics.ts` | Word count, character count, reading time, and basic metric aggregation |
| `src/ui.ts` | Embedded HTML/CSS/JS templates (`renderLandingHTML`, `renderDashboardHTML`, `renderPrivacyHTML`) |
| `src/cli.ts` | Interactive REPL, raw-mode `/` autocomplete, background `/btw` job queue |

---

## 3. Heuristic Engine (`src/localEngine.ts`)

The default `heuristic` provider executes `localPrecisionHumanize(text, options)` paragraph by paragraph. Each paragraph is processed independently via `runSingleLocalPass(paragraph, lang, mode, aggression, prng)` in five stages:

### Stage 1: `rewriteSyntacticPatterns(text, lang, mode, prng)`
- Unwraps paired rhetorical contrasts (`non si tratta solo di X, ma anche di Y`, `it is not only about X, but also about Y`).
- Converts trailing participial clauses (`, permettendo di ...`, `, allowing ...`) into finite clauses.
- Compresses verbose phrases (`in order to` -> `to`, `is able to` -> `can`, `al fine di` -> `per`, `è in grado di` -> `può`).
- Inverts selected `X because Y.` / `X perché Y.` sentences into `Since Y, X.` / `Dato che Y, X.`, skipping sentences where `because` / `perché` is preceded by an adverbial modifier (`simply`, `only`, `just`, `not`, `solo`, `proprio`, `semplicemente`) to avoid stranding the modifier at the end of the clause.

### Stage 2: Pattern & Lexicon Substitution
Applies `ITALIAN_AI_LEXICON` / `ENGLISH_AI_LEXICON` (from `src/lexicon.ts`) followed by `ITALIAN_RULES` / `ENGLISH_RULES`. Replacements are selected pseudo-randomly via `SimplePRNG` according to the active `mode` (`natural`, `casual`, `academic`, `editorial`, `executive`), preserving sentence-initial capitalization.

### Stage 3: `sculptCadenceAndBurstiness(sentences, lang, mode, aggression, prng)`
Runs when `wordCount >= 10` and `aggression !== 'light'`:
1. **Splitting**: splits compound sentences (`>= 12` words) on coordinating/causal conjunctions (`, e`, `, ma`, `, because`, `, but`, `; `) and splits long `while + -ing` clauses (`>= 22` words) when both resulting clauses meet minimum word thresholds.
2. **Merging**: when at least 3 sentences exist, occasionally joins adjacent short sentences (6–13 words) with `; `, `, and `, or `, e `, preserving all-caps acronyms.
3. **Asymmetry Pass (`asymPass`)**:
   - Occasionally drops repetitive `And ` / `E ` sentence openers.
   - Rewrites 3-item lists (`A, B, and C` / `A, B e C`) into asymmetric forms (`A and B (plus C)` / `A e B (oltre a C)`).
   - Injects at most one parenthetical aside per paragraph on `>= 16`-word sentences before subordinate/prepositional commas (never inside noun lists).
   - Occasionally adds quotation marks around one abstract term per paragraph and replaces `; ` with `: ` or `. `.

### Stage 4: `diversifyRepeatedWords` & `applyFallbackHumanVariation`
- `diversifyRepeatedWords(text, lang, prng)` replaces the 2nd+ occurrence of generic repeated words from `IT_SYNONYMS` / `EN_SYNONYMS`.
- `isTechnicalOrSpecificContext(text)` detects acronyms, numbers, backticks, or technical keywords; when active, words in `DOMAIN_SENSITIVE_TERMS` (`modello`, `sistema`, `framework`, `performance`, etc.) are skipped. Quoted words and mid-sentence proper nouns are also skipped.
- If a paragraph (`>= 4` words) remains identical to its input after Stages 1–4, `applyFallbackHumanVariation` applies conservative adverb/connector substitutions so short inputs are still processed.

### Stage 5: `applyStyleFormulas` & `fixGrammarAndArticles`
- Applies English contractions (`do not` -> `don't`, `they are` -> `they're`) while preserving initial capitalization (`They are` -> `They're`).
- `fixGrammarAndArticles(text, lang)`:
  - English: corrects `to + gerund` after infinitive triggers (`essential to dealing` -> `essential to deal`) and `a` / `an` before vowels or silent `h`.
  - Italian: adjusts `un / uno / una / un'` and `il / lo / l'` according to the gender and initial letters of known nouns.
- Strips em/en dashes (`—`, `–`), normalizes whitespace/punctuation, and capitalizes sentence starts.

When `aggression !== 'light'` and a paragraph has `>= 18` words, `localPrecisionHumanize` evaluates two independent seeds against the **original** paragraph (never chaining pass 2 onto pass 1's output) and keeps the higher-scoring result.

---

## 4. LLM Pipeline (`src/humanizer.ts`)

`processHumanizeRequest(payload, env)` handles `cf-ai`, `ollama`, `groq`, `gemini`, `openrouter`, `openai`, `anthropic`, and `custom` providers:

1. **Short-input guard**: inputs `<= 6` words are checked against `findLexiconAlternative`; inputs `<= 3` words without a matching cliché are returned verbatim to prevent LLMs from generating dictionary definitions.
2. **`buildHumanizerSystemPrompt(options, isItalian)`**: instructs the model to preserve all facts and meaning first, avoid 3-item parallel lists, symmetrical aphorisms, and em dashes, and output raw plain text.
3. **`sanitizeAndHarmonizeOutput(rawText, isItalian, originalText, mode)`**: strips conversational preambles, definition hallucinations, trailing edit notes, markdown decorators, em dashes, and stubborn clichés, then calls `diversifyRepeatedWords` on outputs with `>= 18` words.
4. **`autoRefineHumanize(payload, env)`**: runs up to `maxPasses` (default 2, max 3) at controlled temperatures (`0.75–0.85`). Each candidate is scored with `detectHumanity(candidateText).humanScore - computeMeaningRetentionPenalty(original, candidate)`. `computeMeaningRetentionPenalty` penalizes candidates whose word count drops below 65–75%, exceeds 145%, or loses key 6+ character content stems.

---

## 5. Detection Engine (`src/detector.ts`)

### `detectHumanity(text)`
Synchronous local pre-check computing:
- `burstinessScore`: scaled coefficient of variation (`stdDev / avgSentenceLength`) of sentence word counts.
- `lexicalDiversity`: Type-Token Ratio (`uniqueWords / wordCount`).
- `perplexityScore`: weighted combination of Hapax Legomena ratio, sentence-starter entropy, and TTR.
- `clichesDetected` & `uniformityPenalty`: matches against `ALL_AUDIT_CLICHES` and flags uniform sentence cadence (`stdDev < 2.8`) or telegraphic fragments (`<= 3` words).
- Per-sentence classification (`human`, `mixed`, `ai`) with reason strings.

### `detectWithHuggingFace(text, hfToken)` & `detectHumanityHybrid(text, hfToken)`
When `hfToken` is provided, sends up to 1,800 characters to `https://router.huggingface.co/hf-inference/models/fakespot-ai/roberta-base-ai-text-detection-v1` (the legacy `api-inference.huggingface.co` endpoint is deprecated). Returns `neuralDetector: { available, provider, model, humanScore, aiScore, verdict }`, or `{ available: false, error }` without failing the request.

---

## 6. Web Routes & CLI (`src/index.ts`, `src/ui.ts`, `src/cli.ts`)

### Web Routes
- `GET /` -> `renderLandingHTML()` (menu, Quick Try box, navigation to `/app` and `/privacy`, arrow sequence `↑ ↑ ↓ ↓ → ← → ←` triggers gravity + `SKEW JUMP` canvas game).
- `GET /app`, `GET /dashboard` -> `renderDashboardHTML()` (dual-pane editor, Diff, Metrics, Local Pre-Check + optional RoBERTa, Copyleaks 300-character minimum warning, Settings modal `[F2]`).
- `GET /privacy` -> `renderPrivacyHTML()` (data handling and retention policy).

### API Endpoints
- `POST /api/humanize`: `{ text, provider?, model?, apiKey?, hfToken?, ollamaBaseUrl?, mode?, aggression?, temperature?, autoRefine? }` -> `{ success, humanizedText, originalMetrics, humanizedMetrics, originalDetection, detection, iterations }`.
- `POST /api/detect`: `{ text, hfToken? }` -> `{ success, detection }`.
- `GET /api/models`: returns configured providers and model identifiers.

### CLI (`src/cli.ts`)
- Flags: `--sample`, `--text "..."`, `--detect`, `--provider <p>`, `--model <m>`, `--mode <m>`, `--aggression <a>`, `--temp <n>`, `--no-refine`.
- Interactive commands: `/help`, `/settings`, `/mode`, `/aggr`, `/sample`, `/audit`, `/diff`, `/repass`, `/copy`, `/file`, `/save`, `/btw`, `/jobs`, `/bye` / `/exit`.
- Raw-mode TTY input renders live `/` command suggestions with `Tab` completion and stores settings in `~/.skew-cli.json`.
