# HindiParichay Agent Guidelines

## Project Overview & Objectives

`HindiParichay` is a conversation-first, CEFR-aligned (**A1–C2**) Modern Standard Hindi (`hi-IN`, Devanagari script) learning portal taught through **English (`en`)** and **Russian (`ru`)**, deployed as a static frontend on **Vercel** with zero third-party runtime dependencies (no external CDN fonts, analytics, user accounts, or backend sync).

- Interpret any user mention of "CIFER" as **CEFR (`A1`, `A2`, `B1`, `B2`, `C1`, `C2`)**.
- Keep general CEFR communicative outcomes distinct from institutional Hindi exams; never present completed quizzes, XP, or populated level maps as official proficiency certification.

## Workspace Skill

For any task involving building, expanding, verifying, or deploying the portal or authoring curriculum content, read and follow the workspace skill at `.agents/skills/hindi-learning-vercel/SKILL.md` (`hindi-learning-vercel`).

## Language, Script, and Pedagogical Rules

- **Support languages:** Provide a persistent support-language selector (`English`, `Russian`, or side-by-side `English and Russian`) across study panels, dialogues, course notes, flashcards, grammar notes, and dictionary lookups, with explicit fallback notices for pending translations.
- **Authoritative script & reading aids:** Devanagari is always authoritative. Optional Latin (IAST or consistent phonetic transcription) and Cyrillic reading aids must be toggleable and labeled approximate. Highlight core Hindi contrasts directly: aspiration, dental vs. retroflex consonants (plus `ड़ ढ़`), implicit schwa retention/deletion, nasalisation (`ँ` vs. `ं`), and nukta consonants.
- **Unicode & homographs:** Normalize Devanagari tokens to **Unicode NFC** during indexing and matching while preserving chandrabindu/anusvara, virama/halant, ZWNJ/ZWJ, and distinct homograph senses (`कल`, `पर`, `सोना`, `आम`).

## Interactive Portal & UX Standards

- **CEFR modules:** Maintain six open modules (`A1–C2`) plus an illustrated local SVG/CSS overview. Keep `A1` and `A2` as full foundation courses; label developing `B1–C2` collections honestly as **Focused lessons**. Switching modules resets only transient filters/in-flight rounds, never saved progress.
- **Core features:**
  - **My daily plan & focus timer:** Four manual daily rituals (`5 min` Reconnect, `8 min` Notice the pattern, `12 min` Speak it into life, `5 min` Make it yours), a flexible 12-week A1-to-Toward-A2 conversation spine, and a wall-clock 30-minute tab-local focus timer.
  - **Conversation lab:** Original dialogues in Devanagari with toggleable aids, hideable English/Russian translations, line/full audio, role-play mode, and English/Russian contrast bridges.
  - **Course units, 5-skill practice & reference tables:** Foundation units (`A1–A2`) and Connected Practice (`A1–C2`) linking reading, listening (synthetic browser TTS), writing, speaking, and interactive checks, plus shared Devanagari/morphology/number reference tables.
  - **Grammar atlas:** 5-layer interactive SVG knowledge graph (`system -> area -> topic -> rule -> example or usage note`) covering 8 Hindi areas, with zoom/pan/keyboard support, search, and accessible text view.
  - **Language connections & Word workshop:** Directed structural-relationship diagrams (derivational roots, causative triads, oblique inflection, agreement) and cross-level enrichment (curated Word Forge and sourced Hindi–Russian–English bridge cards distinguishing Proto-Indo-European sister cognates, cultural/areal loanwords, and false friends).
  - **Vocabulary garden (untimed):** Calm games without timers or lives—Meaning Trail (4 options, 1 valid answer), Word-Class Orchard (no topic/class filters, balanced sampling), and Pattern Detective.
  - **Word collection, flashcards & dictionary:** Deduplicated SRS bank (`1 -> 3 -> 7` days, bidirectional recall without premature answer/audio reveal) and an on-demand cross-level dictionary with gender, oblique/plural forms, and explicit SRS opt-in.
- **Reading/audio drawer, typography & accessibility:** Right-hand modal drawer (full-screen on mobile) with focus trapping and restoration, light/dark themes, local/self-hosted fonts only, golden-ratio (`φ`) type scale (`18`, `20`, `22`, `24 px` presets; `1.618`/`2.0` line spacing preventing Devanagari shirorekha/matra clipping), and Web Speech API `hi-IN` (`0.50×–1.50×`, default `0.85×`) with an explicit missing-voice setup message (never fall back silently to English or Russian TTS).
- **Storage & XP:** Pure client-side versioned `localStorage` keys (progress, notebook drafts/self-reviews, preferences) with non-destructive malformed-JSON warnings. Award `10 XP` once per unique solved item; games never alter SRS intervals or daily rituals.

## Curriculum Pipeline & Publication Hygiene

- **Local materials & checkpoints:** Track PDFs in `material/` or `materials/` via `curriculum-work/` (`catalog.json`, `topics.json`, `backlog.json`, `new-lesson-evidence.json`) and hash-keyed caches in `.curriculum-cache/`.
- **Extraction is not reading:** Advance inclusive 1-based PDF `reviewedRanges` only after understanding pages and checking ambiguous Devanagari/Cyrillic/English characters against rendered page images. Never ship raw OCR; render unreadable characters as `[?]`.
- **Authoring vs. generated files:** Edit `content/authored/` and `src/` sources directly; never hand-edit deterministic outputs in `content/generated/` or `src/generated/`.
- **Zero source leakage:** Never display book titles, authors, bibliographies, PDF filenames/links, or source-page citations in learner-facing UI, `src/`, `src/generated/`, `public/`, or `dist/`.
- **Clean learner-facing copy:** Spell out `"and"` in English and `"и"` in Russian learner-facing prose and labels instead of visible `&` (never alter code operators, URLs, or internal records).

## Vercel Deployment & Verification Boundary

- **Local vs. Vercel split:** Run Python extraction, OCR, and disposable SQLite FTS5 indexing strictly locally (`content:extract`, `content:build`, `content:verify`, `test`). Keep Vercel builds strictly Node-only via `npm run build:vercel` (`node scripts/verify_projections_node.mjs && tsc -b && vite build`) using committed `src/generated/*.json`.
- **`.vercelignore` & exclusions:** Keep `material/`, `materials/`, `.curriculum-cache/`, `curriculum-work/`, `content/staging/`, `content/generated/`, `scripts/*.py`, `tests/`, `*.pdf`, `*.sqlite`, and `*.sqlite3` excluded from Vercel uploads, and never place PDFs or provenance files in `public/` or `dist/`.
- **Preview-first checks:** Run local tests and `build:vercel` first, deploy a Preview URL before production, and verify live across `320`, `390`, `768`, and `1440 px` viewports at `24 px` text. Report unavailable live browser checks honestly.

## Workflow, Cost Discipline, and Reporting

- Prefer local deterministic tools (`rg`, `find`, scripts) over unnecessary delegation; validate proportionately (skip code builds and full test suites for pure prose/documentation edits).
- End every task's final response with a concise factual `Models used:` line (using human-readable model names and reporting no invented token/cost telemetry), alongside relevant curriculum checkpoint or verification handoff details.
