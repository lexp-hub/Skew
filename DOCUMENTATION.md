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

The default `heuristic` provider executes `localPrecisionHumanize(text, options)` across the entire document using a shared `DocumentContext` (global word counts, rule-choice rotation, sentence-length distribution, and aside spacing). After normalizing curly apostrophes/quotes, `parseDocumentBlocks` separates prose paragraphs, lists (processed per item while preserving line breaks and markers), and verbatim blocks (fenced code blocks and headings). Each prose unit is processed via `runSingleLocalPass` in four stages:

### Stage 1: `rewriteSyntacticPatterns(text, lang, mode, prng, ctx, aggression)`
- Unwraps paired rhetorical contrasts (`non si tratta solo di X, ma anche di Y`, `it is not only about X, but also about Y`).
- Converts trailing participial clauses (`, permettendo di ...`, `, allowing ...`) into finite clauses with singular/plural agreement and inflected coordinated verbs.
- Deconstructs resultative trailing gerunds / `-ing` participles (`, causando ...`, `, causing ...`) into finite follow-up clauses on longer sentences (`medium`/`aggressive`).
- Compresses verbose phrases (`in order to` -> `to`, `is able to` -> `can`, `al fine di` -> `per`, `è in grado di` -> `può`) and varies sentence-initial mechanical transitions (`Tuttavia,`, `Inoltre,`, `Pertanto,`, `However,`) without dropping contrastive meaning.
- Inverts selected `X because Y.` / `X perché Y.` sentences into `Since Y, X.` / `Dato che Y, X.`, skipping sentences where `because` / `perché` is preceded by an adverbial modifier (`simply`, `only`, `just`, `not`, `solo`, `proprio`, `semplicemente`) to avoid stranding the modifier at the end of the clause.

### Stage 2: Pattern & Lexicon Substitution
Applies `ITALIAN_AI_LEXICON` / `ENGLISH_AI_LEXICON` (from `src/lexicon.ts`) combined with `ITALIAN_RULES` / `ENGLISH_RULES`, sorted longest-first by pattern specificity. Replacements use Unicode word boundaries (`\p{L}`), preserve sentence-initial capitalization, and rotate via `pickFresh` across the document.

### Stage 3: `sculptCadenceAndBurstiness(sentences, lang, mode, aggression, prng, ctx, paraIdx)`
Runs when `wordCount >= 10` and `aggression !== 'light'`:
1. **Context-aware splitting**: splits compound sentences on valid independent clauses (`canSafelySplitClause` protects Oxford/list commas, correlatives, bare prepositions, and subjectless English verb lists), while intentionally preserving selected `>= 24`-word sentences when needed for document-level length variance.
2. **Merging**: occasionally joins adjacent short sentences (5–14 words) with `; `, `, and `, or `, e `, preserving all-caps acronyms.
3. **Subtle rhythm polish**: injects at most one parenthetical aside every 3 paragraphs on `>= 18`-word sentences and varies `; ` into `: ` or `. `.

### Stage 4: `diversifyRepeatedWords`, `applyFallbackHumanVariation` & `applyStyleFormulas`
- `diversifyRepeatedWords(text, lang, prng, ctx, aggression)` tracks frequencies document-wide and swaps repeated generic words using gender-, number-, and POS-aligned `IT_SYNONYMS` / `EN_SYNONYMS` with adjacent-duplicate protection.
- `isTechnicalOrSpecificContext(text)` detects acronyms, numbers, backticks, or technical keywords; when active, words in `DOMAIN_SENSITIVE_TERMS` (`modello`, `sistema`, `framework`, `performance`, etc.) are skipped. Quoted words and mid-sentence proper nouns are also skipped.
- If a paragraph remains unchanged or below the minimum diff threshold, `applyFallbackHumanVariation` applies conservative adverb/connector substitutions.
- `applyStyleFormulas` & `fixGrammarAndArticles` apply contractions, Italian preposition contractions (`a il` -> `al`, etc.), euphonic `e` -> `ed`, and `a`/`an`, `un/uno/una/un'`, `il/lo/l'` agreement, then normalize punctuation and capitalization.

When `aggression !== 'light'` and `wordCount >= 18`, `localPrecisionHumanize` evaluates 3–4 independent document-level seeds and picks the highest-scoring candidate via `scoreDocumentCandidate` (balancing `detectHumanity`, grammar sanity, length retention, and rhythmic contrast).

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
Synchronous local pre-check using abbreviation-protected sentence splitting (`splitProtectedSentences`) and curly-apostrophe normalization:
- `burstinessScore`: scaled coefficient of variation (`stdDev / avgSentenceLength`) of sentence word counts.
- `lexicalDiversity`: Moving-Average Type-Token Ratio (`computeMATTR`, 100-word sliding window) so scores stay length-independent on long texts.
- `perplexityScore`: weighted combination of windowed Hapax Legomena ratio, windowed sentence-starter entropy, and MATTR.
- `clichesDetected` & `uniformityPenalty`: matches against `ALL_AUDIT_CLICHES` (gently scaled by `sqrt(wordCount / 250)` above 250 words) and flags uniform sentence cadence (`stdDev < 2.8`) or telegraphic fragments (`<= 3` words).
- Per-sentence classification (`human`, `mixed`, `ai`) with reason strings.

### `detectWithHuggingFace(text, hfToken)` & `detectHumanityHybrid(text, hfToken)`
When `hfToken` is provided, sends up to 1,800 characters to `https://router.huggingface.co/hf-inference/models/fakespot-ai/roberta-base-ai-text-detection-v1` (the legacy `api-inference.huggingface.co` endpoint is deprecated). Returns `neuralDetector: { available, provider, model, humanScore, aiScore, verdict }`, or `{ available: false, error }` without failing the request.

---

## 6. Web Routes & CLI (`src/index.ts`, `src/ui.ts`, `src/cli.ts`)

### Web Routes
- `GET /`, `GET /app`, `GET /dashboard` -> `renderLandingHTML()` / `renderDashboardHTML()` (opens directly into the dual-pane workspace: Original editor, Result / Diff / Check tabs, inline Strength & Tone controls, Local Pre-Check + optional RoBERTa, Copyleaks 300-character note, Engine Configuration modal `[F2]`, and arrow sequence `↑ ↑ ↓ ↓ → ← → ←` `SKEW JUMP` Easter egg).
- `GET /privacy` -> `renderPrivacyHTML()` (data handling and retention policy, synced with saved light/dark theme).

### API Endpoints
- `POST /api/humanize`: `{ text, provider?, model?, apiKey?, hfToken?, ollamaBaseUrl?, mode?, aggression?, temperature?, autoRefine? }` -> `{ success, humanizedText, originalMetrics, humanizedMetrics, originalDetection, detection, iterations }`.
- `POST /api/detect`: `{ text, hfToken? }` -> `{ success, detection }`.
- `GET /api/models`: returns configured providers and model identifiers.

### CLI (`src/cli.ts`)
- Flags: `--sample`, `--text "..."`, `--detect`, `--provider <p>`, `--model <m>`, `--mode <m>`, `--aggression <a>`, `--temp <n>`, `--no-refine`.
- Interactive commands: `/help`, `/settings`, `/mode`, `/aggr`, `/sample`, `/audit`, `/diff`, `/repass`, `/copy`, `/file`, `/save`, `/btw`, `/jobs`, `/bye` / `/exit`.
- Raw-mode TTY input renders live `/` command suggestions with `Tab` completion and stores settings in `~/.skew-cli.json`.
