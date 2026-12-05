---
name: hindi-learning-vercel
description: End-to-end combined skill for building, expanding, verifying, and deploying a CEFR-aligned (A1-C2) Hindi learning portal taught through English and Russian on Vercel. Unifies cost-aware local-first workflows, resumable book-backed CEFR curriculum authoring, connected knowledge-graph content pipelines, full interactive portal features, learner-facing content hygiene, and production Vercel deployment.
---

# Hindi Learning through English and Russian (Vercel Edition)

## 1. Scope, target learner, and core rules

This single combined skill governs building, expanding, verifying, and deploying a conversation-first, CEFR-aligned (**A1–C2**) Hindi learning portal taught through **English and Russian** and hosted on **Vercel**. It unifies cost-aware local execution, resumable book-backed curriculum development, the connected knowledge-graph content pipeline, full interactive portal parity, learner-facing publication hygiene, and production Vercel deployment.

- **Target language:** Modern Standard Hindi (`hi-IN`, Devanagari script).
- **Support languages:** **English (`en`)** and **Russian (`ru`)**. Provide a persistent learner-facing support-language selector (`English`, `Russian`, or side-by-side `English and Russian` in study panels, dialogues, course notes, flashcards, and dictionary lookups) with synchronized translations or explicit fallback notices whenever an item is pending translation.
- **Reading aids (optional, never a replacement for Devanagari):** Support toggleable Latin reading aids (IAST or consistent learner phonetic transcription) and Cyrillic phonetic reading aids tailored for Russian speakers. Label every phonetic aid as approximate rather than authoritative orthography. Highlight core Hindi contrasts directly:
  - Unaspirated vs aspirated stops (`क/ख`, `ग/घ`, `च/छ`, `ज/झ`, `त/थ`, `द/ध`, `प/फ`, `ब/भ`, `ट/ठ`, `ड/ढ`).
  - Dental vs retroflex consonants (`त द न` vs `ट ड ण`, plus flapped `ड़ ढ़`).
  - Implicit schwa retention vs deletion, nasalisation (`ँ` chandrabindu vs `ं` anusvara), and nukta consonants (`क़ ख़ ग़ ज़ फ़ ड़ ढ़`).
- **Framework interpretation:** Interpret any user mention of “CIFER” as **CEFR: A1, A2, B1, B2, C1, C2**. Keep general CEFR communicative outcomes distinct from institutional Hindi exams (such as Central Hindi Directorate, Kendriya Hindi Sansthan, or university placement scales). Never present completed quizzes, XP, or a populated level map as official proficiency certification.
- **Authorisation and boundaries:** This skill runs during authorised tasks in the repository. It is not a background daemon, a paid external AI/API integration, or an instruction to rebuild the entire curriculum during unrelated edits. Inventorying or extracting books never equals reading or reviewing them.

---

## 2. Cost-aware local-first workflow

Minimise total work and cost while completing the task accurately. A single capable model using deterministic local tools is often cheaper and cleaner than coordinating multiple agents.

### Use local tools first

- Inspect repository instructions, file inventory, and `package.json` scripts before making assumptions. Locate symbols and files with `rg --files` / `rg -n` (or `find` / `grep -rn` if `rg` is absent) and read bounded line ranges rather than dumping entire directories or large files.
- Use shell commands and short deterministic scripts for inventories, counts, extraction, filtering, validation, schema checks, and builds. Do not ask another model to perform work a reliable local script can finish directly.
- Reuse installed dependencies, existing scripts, extracted caches, and verified findings. For books in `material/` or `materials/`, prefer deterministic PDF text extraction first; OCR only the needed scanned pages, and visually inspect rendered page images when Devanagari matras, conjuncts (ligatures), nuktas, or Cyrillic/Latin glosses are ambiguous. Remember that PDF page numbers frequently differ from printed page numbers. Never treat raw OCR as verified Hindi, English, or Russian text.
- Batch independent reads and checks; keep dependent steps, edits, and approvals sequential. Keep tool output concise—never dump full books, lockfiles, build bundles, or `node_modules/`.
- Rely on local evidence when sufficient. Browse the web only for required verification, current platform facts (e.g., Vercel configuration behaviour), uncertain specialist claims, or explicit research requests.
- For UI and deployed-site checks, inspect source locally and verify in a real browser tool when available. If browser access is unavailable, report that limitation clearly; a TypeScript build, HTTP 200 status, or server-rendered snapshot is not a live browser check.

### Route work by difficulty and total cost

Optimise the sum of input/output tokens, handoffs, retries, review overhead, and waiting time rather than nominal model tier alone.

| Work | Preferred approach |
| --- | --- |
| Search, file reads, extraction, formatting, calculations, builds | Local tools; no additional model invocation |
| Bounded classification, a simple independent edit, concise summarisation of a small source | An available economy model, only if delegation saves total work |
| Multi-file implementation, ordinary debugging, integration | The current capable model or an available standard coding model |
| Difficult architecture, ambiguous failures, subtle correctness, or specialist review | A more capable model when complexity warrants it |

- Execute small tasks directly when delegation overhead exceeds savings.
- When delegating a bounded subtask, provide concrete deliverables, narrow file ownership, relevant excerpts, and explicit verification commands; avoid full-history forks when a focused brief suffices, and do not launch duplicate agents for identical work.
- Validate subagent output before integrating it. Escalate on concrete evidence of complexity or failure rather than blindly retrying an economy model.
- Never invoke separately billed external model APIs, install model providers, or modify global/account settings merely to manufacture a cheaper route.

### Validate proportionately and stop when done

- Run the narrowest checks that prove correctness, followed by repository checks required for the changed surface (`npm test`, `npm run content:verify`, `npm run build:vercel`). Skip code builds and full test suites for purely prose/documentation edits that do not alter code, schemas, or generated projections.
- Do not write tautological tests that merely mirror constants or repeat wording. Do not rerun passing checks unless inputs changed or a new concern arose.

### Report the actual model mix

Maintain an in-context record of the parent model identity (if exposed) and every actually invoked subagent model and role. Local tools and scripts are tools, not models. End every task's final response with one concise, factual line, for example:

`Models used: <actual parent model or human-readable label if exact ID unavailable>; no subagents.`

Report token or cost figures only when exposed by actual telemetry; never invent identifiers, percentages, prices, or savings.

---

## 3. Portal architecture and full feature parity (Hindi via English and Russian)

Deliver every interactive capability below cleanly for **Hindi learned through English and Russian**, with zero third-party runtime dependencies for fonts, analytics, or backend sync.

### CEFR modules (A1–C2) and overview

- Maintain six distinct level modules: **A1, A2, B1, B2, C1, C2**, plus an illustrated curriculum overview using local SVG/CSS with zero external asset requests.
- Keep all published situations and lessons open without artificial locks so learners can revisit foundations or explore freely.
- Isolate course units, conversations, level vocabulary, due reviews, flashcards, and vocabulary games within the selected study module. Switching modules resets only transient filters/in-flight rounds, never saved progress.
- Keep A1 and A2 as full foundation courses; label developing B1–C2 collections honestly as **Focused lessons** until full syllabus coverage is authored and validated.
- Provide a persistent support-language control (`English`, `Russian`, `English and Russian`) across the overview, lessons, dialogues, flashcards, grammar notes, and dictionary.

### My daily plan and focus timer

- **Four daily rituals:**
  1. `5 min` **Reconnect** — retrieve due words aloud before revealing answers.
  2. `8 min` **Notice the pattern** — study 3–5 words or phrases in context and notice one grammar pattern.
  3. `12 min` **Speak it into life** — listen, shadow, hide translations, play both dialogue roles, and vary one detail.
  4. `5 min` **Make it yours** — record or say a short personal response using the learner's own device recorder.
- Count consecutive local-calendar days where all four distinct rituals are manually checked off (preserving streak through yesterday until today's fourth ritual completes; elapsed timer minutes never auto-complete rituals).
- **Flexible 12-week A1 to Toward A2 conversation spine** (study 6 days per week; revisit/rest on day 7; presented as pedagogical pacing, not a certification promise):
  1. **First connections (A1):** Introductions, greetings (`नमस्ते`), `आप / तुम` register, `है / हूँ / हैं` present copula.
  2. **Chai stall and café (A1):** Ordering drinks and snacks, polite requests (`चाहिए`, `कृपया`), preferences.
  3. **City directions (A1):** Asking `कहाँ है?`, spatial postpositions (`में`, `पर`, `के पास`, `के सामने`).
  4. **Local market and shop (A1):** Asking prices (`कितने का है?`), quantities, numbers, bargaining basics.
  5. **Home and family (A1):** Describing family and residence; `का / के / की` possessive agreement; `के पास` possession.
  6. **Daily routine (A1):** Describing habits and clock time (`बजे`), imperfective habitual (`ता / ती / ते + होना`).
  7. **Travel and train tickets (Toward A2):** Confirming platforms, times, and destinations; `जाना / आना`, obligative `पड़ना / होना`.
  8. **Practical health needs (Toward A2):** Expressing symptoms with `को` dative/experiencer constructions (`मुझे बुखार है`, `सिर में दर्द है`).
  9. **Weekend stories (Toward A2):** Short past narratives; simple past and split-ergative `ने` with transitive verbs.
  10. **Invitations and plans (Toward A2):** Suggesting activities, future tense (`गा / गी / गे`), `क्योंकि` reasons.
  11. **Hotel stay (Toward A2):** Checking in and reporting room issues; `नहीं चल रहा है`, polite imperatives (`कीजिए / करिए`).
  12. **Conversation repair (Toward A2):** Asking for repetition/clarification (`फिर से बोलिए`, `इसका मतलब क्या है?`), giving simple opinions.
- **Focus timer:** 30-minute start/pause/reset timer computed against a wall-clock deadline timestamp so background-tab throttling never causes drift. Tab-local by design.

### Conversation lab

- Present original bilingual/trilingual dialogues in Devanagari with toggleable Latin and Cyrillic reading aids and hideable English and Russian translations.
- Support line-by-line and full-dialogue audio playback, a role-play mode that hides the learner's Hindi lines until revealed, contextual grammar callouts, and English/Russian contrast bridges (e.g., comparing Hindi `को` experiencer subjects to Russian dative `мне холодно`, or Hindi aspect vs Russian aspect).

### Course units, five-skill connected practice, and reference tables

- **Foundation units (A1–A2)** plus **Connected practice (A1–C2)** linking each unit or lesson to prerequisite units, grammar atlas nodes, reusable vocabulary, readings, and five-skill activities:
  - Vocabulary and grammar explanation with Hindi examples and English/Russian translations.
  - Interactive checks with immediate explanatory feedback.
  - Original reading passages with comprehension checks.
  - Listening passages (transcript hidden by default; explicitly labelled as synthetic browser TTS, not recorded native exam audio).
  - Writing prompts and speaking prompts with model responses and self-review criteria.
- Store writing drafts, speaking notes, and self-reviews in a separate notebook `localStorage` key; editing a saved draft automatically clears its prior self-review.
- Include shared elementary reference tables: Devanagari vowels, consonants, matras, and common conjuncts; noun gender and direct/oblique singular/plural endings; core simple and compound postpositions; personal/demonstrative/interrogative pronouns and `तू / तुम / आप` verb endings; habitual, progressive, past, future, imperative, subjunctive, and `ने` ergative tables; numbers and clock time.

### Grammar atlas (5-layer interactive SVG knowledge graph)

- Hierarchy: `system -> area -> topic -> rule -> example or usage note`.
- Eight core areas tailored to Hindi:
  1. **Script and phonology** (Devanagari, vowel matras, halant and conjuncts, schwa deletion, aspiration, retroflexes, nasalisation, nukta).
  2. **Nouns, gender, and postpositions** (`पुल्लिंग/स्त्रीलिंग`, marked vs unmarked stems, direct vs oblique cases, simple and compound postpositions).
  3. **Verbs, aspect, and alignment** (habituation, progressive `रहा`, simple past, split-ergative `ने`, `को` experiencer constructions, subjunctive/future, causatives, compound and conjunct verbs).
  4. **Modifiers** (agreeing `-आ/-ए/-ई` vs invariant adjectives, adverbs, comparatives/superlatives with `से / सबसे`).
  5. **Pronouns, honourifics, and numerals** (`तू / तुम / आप`, demonstratives `यह/वह`, interrogatives, fractions and 1–100 patterns).
  6. **Function words and discourse particles** (`ही`, `भी`, `तो`, `तक`, conjunctions).
  7. **Syntax** (SOV word order, negation `नहीं / न / मत`, `क्या` polar questions, relative-correlative `जो...वह`, conditionals, `कि` clauses).
  8. **Word formation and lexical strata** (prefixes/suffixes, compounds, *tadbhava* inherited core, *tatsama* Sanskrit learned layer, Perso-Arabic and English layers).
- Support nested clickable circles, breadcrumb upward navigation, drag pan, zoom/fit controls, keyboard navigation (arrow keys pan, `+`/`-` zoom, `Home` resets), dashed cross-links with explicit explanations below the graph, search across Devanagari/reading-aids/English/Russian, an accessible text-explorer view, spoken examples, and direct course links. Keep explicit scope disclaimers stating that the atlas maps the grammar system rather than claiming complete B1–C2 course mastery.

### Language connections

- Interactive directed-relationship diagrams (not mere topic-membership clusters) illustrating real Hindi structural links: derivational root families, causative triads (`करना -> कराना -> करवाना`, `पढ़ना -> पढ़ाना -> पढ़वाना`), postposition-triggered oblique case inflection (`लड़का + को -> लड़के को`), and adjective–noun–verb agreement.
- Every arrow carries a concise label and explanation; nodes support keyboard selection and real-word audio; a parallel text list exposes all relationships accessibly; narrow screens scroll diagrams horizontally without shrinking labels.

### Word workshop (cross-level enrichment)

- Explicitly label as **cross-level enrichment** rather than a strict CEFR sequence.
- Include root/derivational families, affix guides, a curated **Word Forge** tile builder (accepting only verified curated targets; distractor tiles never imply arbitrary combinations are valid Hindi words), and sourced **Hindi–Russian–English bridge cards** keeping linguistic history accurate:
  - **Inherited Indo-European cognates:** e.g., `नाम / имя / name`, `माता / мать / mother`, `भाई / брат / brother`, `नया / новый / new`, `दो / два / two`, `जानना / знать / know`, `रात / ночь / night` (from shared Proto-Indo-European ancestry). Explicitly note that Hindi and Russian are distant sister branches—Russian is **not** descended from Sanskrit or Hindi, nor are these ordinary borrowings.
  - **Cultural, areal, and international loanwords:** Sanskrit-origin cultural terms in English and Russian (`योग / йога / yoga`, `कर्म / карма / karma`); Perso-Arabic/Turkic areal parallels shared by Hindi and Russian (`बाज़ार / базар`, `चाय / чай`, `किताब / книга` contrasted carefully where origins differ); modern English loanwords used across Hindi and Russian.
  - **False friends and surface traps:** Explicitly warn against inferring shared etymology from surface sound similarity alone, and link to verifiable etymological references internally/via curated bridge notes without copying dictionary text.

### Vocabulary garden (calm, untimed games)

- No countdown timers and no lost-lives mechanics.
- **Meaning trail:** 4 distinct options with 1 unambiguous valid answer; supports topic and word-class filters within the selected CEFR level and works with English or Russian prompts.
- **Word-class orchard:** Deliberately **no** word-class or topic filters (and do not inherit prior filters from Meaning Trail), because single-class topics would reveal answers. Mix and balance classes per 10-question round; disable starting when a level bank has fewer than 2 published word classes.
- **Pattern detective:** Cross-level morphology, oblique/postposition, and causative/agreement puzzles with explanatory feedback, streak counter, persistent one-time XP, and milestone badges.

### Word collection, flashcards, and recall and review

- **Word collection:** Deduplicated review bank combining dialogue/lesson expressions with curated vocabulary while keeping distinct homographs and senses separate (e.g., `कल` yesterday vs tomorrow, `पर` on/at vs wing vs but, `सोना` gold vs to sleep, `आम` mango vs common). Search by Devanagari, reading aids, English, or Russian; filter by level, situation, topic, word class, and self-rated progress; load cards in batches (e.g., 60 per page).
- **Flashcards (A1, A2, and expanded levels):** Choose **Words**, **Concepts**, or **Mix it up**; filter by topic, search text, or review status; choose session sizes (`10`, `20`, `50`, or `All`). Support bidirectional recall (`Hindi -> English/Russian` and `English/Russian -> Hindi`) without prematurely revealing Devanagari answers or Hindi audio in production mode.
- **Spaced-repetition scheduling:** Reveal answer before rating. **Again** returns a card once later in the active session, and repeated misses schedule a 1-minute retry. **Remembered** schedules intervals of `1 -> 3 -> 7` days (subsequent successes remain at `7` days). Due-only and mixed sessions prioritise due cards before unseen cards.

### Cross-level dictionary

- Separate on-demand reference searchable in Devanagari, Latin transliteration, Cyrillic reading aid, English, and Russian, with alphabet/script and word-class filters.
- Display grammatical gender (`पुल्लिंग` masculine / `स्त्रीलिंग` feminine), oblique/plural forms where relevant, lexical stratum or register notes, and word/sentence speech playback (with editable sentence text before playback).
- Load dictionary entries on demand rather than flooding A1/A2 SRS banks automatically; allow learners to add individual inspected entries into their spaced-review queue explicitly. Mark unverified OCR/stress/nukta or historical usage caveats transparently.

### Reading and audio side panel, typography, theme, and accessibility

- **Right-hand modal drawer** (full-screen on mobile viewports) accessible from header and navigation: traps keyboard focus, closes via `Escape`, backdrop click, or close button, and restores focus to the triggering element.
- **Theme:** Light and dark modes respecting `prefers-color-scheme` initially and persisting user overrides.
- **Typography and reading comfort:**
  - Choose clean locally installed or self-hosted font presets supporting crisp Devanagari, Cyrillic, and Latin rendering simultaneously; never load third-party CDN fonts.
  - Size presets: **Compact (18 px)**, **Comfort (20 px)**, **Large (22 px)**, **Extra large (24 px)** (retaining custom saved sizes until a preset is selected), with live preview.
  - Line spacing presets: **Golden (1.618)** and **Relaxed (2.0)**—must accommodate Devanagari shirorekha (headline bar), upper matras (`ि ी े ै ं ँ`), and lower matras/subscript virama (`ु ू ृ ्`) without vertical clipping.
  - Type scale based on `φ = (1 + √5) / 2` (`metadata = base / φ`, `body = base`, `title = base × φ`, `display = base × φ²`) with shared φ spacing/radii and `1.618:1` wide columns, keeping mobile layouts, touch targets, borders, and diagrams ergonomic. Learning text, Hindi examples, translations, and exercises never shrink to metadata size.
- **Audio (Web Speech API, `hi-IN`):**
  - Shared `0.50×–1.50×` speed slider (default `0.85×`).
  - Natural phrase mode or word-by-word mode (`280 ms` gap with visible current-word highlight; clearly note word mode splits whitespace tokens as a listening aid rather than true phonetic segmentation).
  - Include **Try voice** and **Stop audio**; cancel any active speech queue immediately on navigation, conversation switch, or settings change.
  - If no Hindi (`hi` / `hi-IN`) voice is available, display an explicit, helpful setup message rather than reading Devanagari with an English or Russian voice.

### Storage, privacy, and XP rules

- Pure client-side architecture: no user accounts, analytics trackers, microphone upload, or remote database required.
- Persist progress, notebook drafts/self-reviews, and reading/audio preferences in separate versioned `localStorage` keys with backward-compatible schema migration.
- If stored JSON is malformed or storage is inaccessible, report a visible warning, keep the app usable in memory, and **never** silently overwrite damaged user data; allow an explicit user-confirmed reset.
- **XP rules:** Award `10 XP` once per unique solved authored check, dictionary challenge, or curated forge target. Compute XP from deduplicated solved IDs rather than an editable counter so repeating or resetting tiles cannot farm XP. Advance cosmetic garden chapters every `200 XP`. Games never alter SRS intervals or daily-ritual completion.

---

## 4. Resumable CEFR curriculum building and connected content pipeline

### Inventory and durable checkpoints

When local source books exist in `material/` or `materials/` (including nested folders):

1. Maintain a deterministic inventory script (e.g., `scripts/catalog_materials.py`) writing to `curriculum-work/catalog.json` outside the learner app. It must fingerprint PDFs via SHA-256, record `pageCount` via `pdfinfo`, reject symlinks resolving outside the repository root, preserve unchanged review ranges, and archive missing/superseded sources without erasing history. It **never** marks pages reviewed or assigns CEFR levels automatically.
2. Cache extracted text and rendered page images by source SHA-256 hash inside `.curriculum-cache/`. Never load an entire book into a model prompt.
3. Track `extractedRanges` and `reviewedRanges` separately using inclusive, 1-based **PDF page numbers**. Extraction is not reading. Advance `reviewedRanges` only after understanding the pages and checking doubtful Devanagari/Cyrillic/English characters against rendered page images. Record blank and non-instructional pages explicitly rather than skipping them.
4. Establish source language direction and edition metadata from the scanned title/contents pages, not filenames: a Hindi-to-English or Russian-to-Hindi textbook oriented the wrong way must have its role and exclusions recorded internally.

### CEFR classification guide (internal reference)

Classify by communicative task performance rather than chapter titles, dictionary size, or publisher labels (“elementary”, “advanced”).

| Level | Task-design anchor |
| --- | --- |
| A1 | Concrete personal needs; highly supported short expressions and simple exchanges. |
| A2 | Routine familiar transactions; short practical texts and simple connected descriptions. |
| B1 | Independent familiar situations; connected narratives, explanations, and opinions. |
| B2 | Sustained discussion and detailed argument; greater fluency and control across contexts. |
| C1 | Complex material and implicit meaning; flexible, well-structured communication and register choices. |
| C2 | Subtle distinctions, synthesis, and reformulation; precise and adaptable communication. |

For every topic record in `curriculum-work/topics.json`:
- Include: stable `id`, `sourceId`, `sourceSha256`, `pdfPages`, `topic`, `outcome`, `level` (or `unassigned`), `skills`, `prerequisiteIds`, `rationale`, `confidence`, `qualityIssues`, `status` (`provisional`, `accepted`, `published`, or `excluded`), and `publishedIds`.
- Specify what the learner must **do**, support provided, text/speech complexity, expected independence, and page evidence.
- Separate recognition from production and compulsory outcomes from enrichment.
- Never assign an entire grammar topic (such as “all Hindi compound verbs” or “all postpositions”) to one CEFR level; revisit structures across levels with increasing complexity and reduced scaffolding. Keep genuinely uncertain placements `provisional`, and never create empty lesson scaffolds just to make a level look populated.
- Maintain two distinct coverage views: **reference coverage** vs **published, assessed course coverage**.

### Recursive improvement loop

Maintain `curriculum-work/backlog.json` (each item with `id`, `priority`, `completionCriterion`, `dependencyIds`, `status`):

1. Select the next unread source range or highest-impact curriculum/translation gap.
2. Split into bounded subtasks; resolve prerequisites first.
3. Read pages, verify tricky Devanagari/Russian OCR against page images, record classification evidence, and reconcile overlaps with existing lessons, grammar atlas, readings, and vocabulary before authoring.
4. Author original, self-contained trilingual/bilingual instruction (`hi` + `en` + `ru`): clear outcome, explanation, natural Hindi examples with translations and optional reading aids, contextual checks with explanations, and production prompts with self-review criteria. Do not ship raw OCR as authored lessons.
5. Rebuild, validate data/tests/UI, and advance checkpoints (`reviewedRanges`, `topics.json`, `backlog.json`) **only after** checks pass. If a check exposes a prerequisite or translation gap, record it in `backlog.json` and iterate.
6. Stop cleanly when the batch is finished, no in-scope improvement remains, or a budget/tool limit is reached, saving the exact next checkpoint.

### Connected knowledge-graph content pipeline (`content/`)

Keep authoring explicit, deterministic, and decoupled from runtime services:

- **Authoring sources of truth:**
  - `content/authored/lessons.json` — original A1–C2 lessons, prerequisites, word/concept links, examples, and five-skill practice (with `en` and `ru` strings).
  - `content/authored/vocabulary.json` — curated A1–C2 lexical senses reusable across lessons (keeping `en` and `ru` glosses, gender, POS, and distinct sense IDs).
  - Core authored TypeScript data (`src/course.ts`, `src/lexicon.ts`, `src/grammarAtlas.ts`, etc.) preserving existing progress IDs.
  - Internal source evidence in `curriculum-work/new-lesson-evidence.json`.
- **Deterministic derived outputs (never hand-edit):**
  - `content/generated/nodes.jsonl` and `content/generated/edges.jsonl` (validated against `content/node.schema.json` and `content/edge.schema.json`).
  - `content/generated/manifest.json` and inspectable `content/generated/*.md`.
  - Compact learner projections committed for frontend builds: `src/generated/linkedLessons.json` and `src/generated/levelVocabulary.json`.
  - Disposable local SQLite FTS5 search/traversal index in `.curriculum-cache/learning.sqlite` (local tooling only; never deployed).
- **Stable IDs and typed edges:**
  - Namespace IDs (`unit:*`, `grammar:*`, `word:*`, `lesson:*`, `exercise:*`). Preserve IDs on wording/translation fixes; use explicit migration entries rather than silent renames.
  - Edge types: `requires` (acyclic prerequisite graph), `teaches`, `practises-word`, `has-example`, `has-exercise`, `has-reading`, `has-practice`, `contains`, `related-concept`, `linguistic-relation`, `same-spelling` (navigation hint only—never merge distinct senses), `mentions-spelling` (exact token match, not automatic lemmatisation).
- **Hindi Unicode normalisation rule:** Normalize Devanagari tokens to **Unicode NFC** during indexing and matching (ensuring composed nukta characters such as `क़` vs decomposed `क`+`़` match reliably) while preserving visible chandrabindu/anusvara, virama/halant, ZWNJ/ZWJ, and distinct homograph senses.

---

## 5. Clean learner-facing publication rules

- **Zero source leakage:** Never display book titles, authors, bibliography panels, source-dictionary names, PDF filenames/links, or source-page citations anywhere in learner-facing UI, `public/`, or `src/generated/` projections. Keep all source provenance strictly inside `curriculum-work/`.
- **Clean typography and copy:** Spell out `"and"` in English learner-facing labels and teaching copy (and `"и"` in Russian learner-facing copy) instead of visible `&`. Never alter code operators, URLs, internal citations, or raw archived source records to satisfy this rule.
- **Honest uncertainty and limitations:** Render unreadable or damaged OCR characters as `[?]` rather than fabricating Devanagari matras, nuktas, or Cyrillic letters. Never imply raw OCR is proofread, synthetic Web Speech TTS is native human audio, or unreviewed levels constitute a complete syllabus.

---

## 6. Vercel deployment architecture, configuration, and verification

Design the repository so **content extraction, OCR, and SQLite indexing run strictly locally**, while **Vercel builds only the deterministic static frontend** quickly and reproducibly in Node.js.

### Local pipeline vs Vercel build split

Split `package.json` scripts cleanly:
- **Local authoring and verification scripts (Python + Node):**
  - `content:extract` — hash-keyed local PDF text/page caching (never run on Vercel).
  - `content:build` — compiles `content/authored/` + `src/` data into `content/generated/`, `src/generated/*.json`, and `.curriculum-cache/learning.sqlite`.
  - `content:verify` — validates source bounds, provenance isolation, schema contracts, and Unicode/sense integrity.
  - `test` — runs full content build, TypeScript test compilation, Node tests, Python unit tests, and content verification.
- **Vercel build script (`build:vercel`):**
  - Runs strictly in Node without Python, `pdfinfo`, SQLite, or `material/`:
    ```json
    "build:vercel": "node scripts/verify_projections_node.mjs && tsc -b && vite build"
    ```
  - Commit deterministic, verified `src/generated/*.json` projections so Vercel checks projection freshness/integrity in Node, typechecks with `tsc -b`, and emits static assets to `dist/`.

### `.vercelignore` and deployment boundary

Always keep a strict `.vercelignore` at the repository root so internal research, copyrighted PDFs, caches, and test harnesses never upload to Vercel build containers or static hosting:

```gitignore
material/
materials/
.curriculum-cache/
curriculum-work/
content/staging/
content/generated/
scripts/*.py
tests/
*.pdf
*.sqlite
*.sqlite3
```

Never place PDFs, raw OCR dumps, or `curriculum-work/` files inside `public/` or `dist/`.

### `vercel.json` baseline

Configure clean SPA routing, immutable hashed asset caching, immediate `index.html` revalidation, and standard security headers:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build:vercel",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/fonts/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/index.html",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache" }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/((?!assets/|fonts/|favicon\\.ico|robots\\.txt).*)", "destination": "/index.html" }
  ]
}
```

### Performance, code splitting, and script fonts on Vercel

- Configure Vite `build.rollupOptions.output.manualChunks` to separate `react-vendor`, heavy grammar/diagram modules, and lazy-loaded dictionary data so initial mobile page loads remain fast.
- Preserve zero third-party requests: use clean system font stacks (`Noto Sans Devanagari`, `Kohinoor Devanagari`, `Noto Sans`, system Cyrillic) or bundle subsetted self-hosted WOFF2 fonts inside `public/fonts/` with `font-display: swap` served from the same Vercel origin.
- If using client routing paths (e.g., `/course/a1` or `/dictionary`), ensure static asset requests (`/assets/*`, `/fonts/*`) are excluded from the SPA rewrite so Vercel never serves `index.html` with `text/html` MIME type for a missing JS/CSS chunk.

### Preview-first deployment and live checks

1. Run `npm test`, `npm run content:verify`, and `npm run build:vercel` locally first.
2. Deploy to a **Preview URL** (`vercel` or git pull-request preview) before promoting to production (`vercel --prod` or merging to main).
3. Verify the live Preview URL across viewports (`320`, `390`, `768`, `1440` px) at **24 px** reading text:
   - Zero page-level horizontal overflow; diagrams scroll horizontally inside their containers without shrinking labels.
   - Devanagari matras, conjuncts, and shirorekha render cleanly without clipping in both light and dark themes.
   - Support-language toggling (`English`, `Russian`, `English and Russian`) updates UI labels, dialogue translations, flashcards, and dictionary entries cleanly.
   - Deep-route refresh works without 404s; lazy dictionary chunks load without MIME/network errors; zero console errors.
   - `localStorage` persistence and malformed-storage recovery warnings work without silently wiping saved data.
   - Missing `hi-IN` TTS voice shows a clear warning rather than falling back to an English or Russian voice; reading/audio drawer traps focus and restores it on close.
4. Report any unavailable live browser checks honestly rather than inferring pass status from a successful build.

---

## 7. Verification matrix and end-of-task handoff

### Automated test expectations

Ensure automated checks verify:
- **Content and graph integrity:** Valid `node.schema.json` / `edge.schema.json`, deterministic regeneration, acyclic `requires` prerequisite links, zero broken IDs, and verified source bounds.
- **Trilingual and script accuracy:** English and Russian coverage parity (or explicit tracked fallback), NFC-normalised Devanagari matching, and preservation of distinct homograph senses (`कल`, `पर`, `सोना`).
- **Games and SRS correctness:** Four distinct options and one unambiguous valid answer in Meaning Trail; zero topic/class filters and balanced sampling in Word-Class Orchard; bidirectional Flashcard answer hiding; bounded repeats and `1/3/7`-day scheduling; deduplicated `10 XP` rules.
- **Publication and Vercel safety:** Zero book citations, PDF links, or raw OCR leaks in `src/`, `src/generated/`, `public/`, or `dist/`; `"and"` / `"и"` clean prose checks; `.vercelignore` exclusion of `material/`, `curriculum-work/`, and `.curriculum-cache/`; successful Node-only `npm run build:vercel`.

### Handoff checklist

At the end of each task, report concisely:
- Reading/authoring ranges completed and exact next checkpoint in `curriculum-work/` (when curriculum work was performed; never claim full-book review from extraction counts).
- Features, lessons, or translations published or updated, plus any unresolved linguistic/translation or TTS/browser-check gaps.
- Local test, verification, and Vercel preview/production deployment status observed directly in tool output.
- The mandatory factual `Models used:` line.
