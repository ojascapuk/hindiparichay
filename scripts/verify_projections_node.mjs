#!/usr/bin/env node
/**
 * Node-only projection verifier for Vercel builds (no Python, pdfinfo, or SQLite).
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SRC_GEN_DIR = path.join(REPO_ROOT, "src", "generated");

const LEAKAGE_PATTERNS = [
  /\.pdf\b/i,
  /curriculum-work/i,
  /\[\?\]/,
  /\bISBN\b/i,
  /\bbibliography\b/i,
  /\bpage\s+\d+\b/i,
];

const SPOILER_RE = /(incorrect|wrong (gender|pronoun|vowel|postposition|ergative|copula|tense|form|direct)|mismatched|missing (oblique|dative|ने)|invalid|non-standard|unrelated|uninflected|неверн|ошибочн|masculine agreement|feminine agreement)/i;
const LATIN_RE = /[A-Za-z]/;
const CYRILLIC_RE = /[А-Яа-яЁё]/;
const DEVANAGARI_RE = /[\u0900-\u097F]/;

function* walkStrings(obj, p = "") {
  if (typeof obj === "string") {
    yield [p, obj];
  } else if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) {
      yield* walkStrings(obj[i], `${p}[${i}]`);
    }
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      yield* walkStrings(v, `${p}.${k}`);
    }
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Projection verification failed: ${msg}`);
  }
}

const manifestPath = path.join(SRC_GEN_DIR, "contentManifest.json");
assert(fs.existsSync(manifestPath), "Missing src/generated/contentManifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

for (const [fname, meta] of Object.entries(manifest.projections)) {
  const fpath = path.join(SRC_GEN_DIR, fname);
  assert(fs.existsSync(fpath), `Missing projection file: ${fname}`);
  const raw = fs.readFileSync(fpath);
  const sha = crypto.createHash("sha256").update(raw).digest("hex");
  assert(sha === meta.sha256, `SHA-256 mismatch for ${fname}`);
  assert(raw.byteLength === meta.bytes, `Byte length mismatch for ${fname}`);

  const parsed = JSON.parse(raw.toString("utf8"));
  for (const [strPath, val] of walkStrings(parsed, fname)) {
    assert(val.normalize("NFC") === val, `Non-NFC string at ${strPath}`);
    assert(!val.includes("&"), `Forbidden '&' in learner-facing text at ${strPath}: ${val}`);
    for (const pat of LEAKAGE_PATTERNS) {
      assert(!pat.test(val), `Leakage pattern ${pat} matched at ${strPath}: ${val}`);
    }
    const leaf = strPath.split(".").pop();
    if (leaf === "devanagari" || leaf === "hi") {
      assert(!LATIN_RE.test(val) && !CYRILLIC_RE.test(val), `Mixed script in ${strPath}: ${val}`);
    } else if (leaf === "cyrillicApprox") {
      assert(!LATIN_RE.test(val) && !DEVANAGARI_RE.test(val), `Mixed script in ${strPath}: ${val}`);
    } else if (leaf === "latinApprox") {
      assert(!CYRILLIC_RE.test(val) && !DEVANAGARI_RE.test(val), `Mixed script in ${strPath}: ${val}`);
    }
  }
}

// Verify homographs and lesson counts
const vocab = JSON.parse(fs.readFileSync(path.join(SRC_GEN_DIR, "levelVocabulary.json"), "utf8"));
const lessons = JSON.parse(fs.readFileSync(path.join(SRC_GEN_DIR, "linkedLessons.json"), "utf8"));

const answerCounts = [0, 0, 0, 0];
const expectedLessons = { A1: 12, A2: 14 };
for (const lvl of ["A1", "A2"]) {
  assert(lessons.levels[lvl].length === expectedLessons[lvl], `Expected ${expectedLessons[lvl]} ${lvl} lessons`);
  for (const lesson of lessons.levels[lvl]) {
    const checks = [...lesson.checks, ...lesson.reading.checks, lesson.listening.check];
    for (const chk of checks) {
      answerCounts[chk.correctIndex] += 1;
      for (const opt of chk.options) {
        if (opt.en) assert(!SPOILER_RE.test(opt.en), `Spoiler in ${chk.id}: ${opt.en}`);
        if (opt.ru) assert(!SPOILER_RE.test(opt.ru), `Spoiler in ${chk.id}: ${opt.ru}`);
      }
    }
  }
  const items = vocab.levels[lvl];
  assert(items.length >= 230, `Expected >=230 items in ${lvl}`);
  const classes = new Set(items.map((w) => w.wordClass));
  assert(classes.size >= 6, `Expected >=6 word classes in ${lvl}`);
}
for (let i = 0; i < 4; i += 1) {
  assert(answerCounts[i] >= 36, `Unbalanced correctIndex ${i}: ${answerCounts[i]}`);
}

for (const homograph of ["कल", "पर", "सोना", "आम", "हार", "उत्तर", "फल", "मगर"]) {
  assert(
    Array.isArray(vocab.homographGroups[homograph]) && vocab.homographGroups[homograph].length >= 2,
    `Missing homograph group for ${homograph}`
  );
}

console.log(
  `Node projection verification passed (${Object.keys(manifest.projections).length} files, ` +
    `${manifest.lessonCount} lessons, ${manifest.vocabularyCount} vocabulary items).`
);
