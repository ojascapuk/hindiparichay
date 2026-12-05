import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  canSort,
  credit,
  meaningQuestion,
  sortingRound,
  vocabularyGamePool,
  xpFor,
} from "../.test-build/academy.js";
import { allWords, course, lessons } from "../.test-build/data.js";
import {
  buildFlashcardQueue,
  flashcards,
  rateCardSession,
  startCardSession,
} from "../.test-build/flashcards.js";
import {
  grammarChildren,
  grammarRootId,
  grammarSearch,
} from "../.test-build/grammarAtlas.js";
import { editDraft, emptyEntry, parseNotebook } from "../.test-build/notebook.js";
import {
  defaultPreferences,
  parsePreferences,
} from "../.test-build/preferences.js";
import {
  emptyProgress,
  getStreak,
  parseProgress,
  schedule,
} from "../.test-build/progress.js";
import { affixes, morphologyQuestions } from "../.test-build/relations.js";
import { HindiSpeechPlayer, speechChunks } from "../.test-build/speech.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

test("Progress SRS scheduling follows 1 -> 3 -> 7 days and 1 minute retry", () => {
  const t0 = 1_700_000_000_000;
  const r1 = schedule(undefined, true, t0);
  assert.equal(r1.interval, 1);
  assert.equal(r1.due, t0 + 86_400_000);

  const r2 = schedule(r1, true, t0);
  assert.equal(r2.interval, 3);
  assert.equal(r2.due, t0 + 3 * 86_400_000);

  const r3 = schedule(r2, true, t0);
  assert.equal(r3.interval, 7);
  assert.equal(r3.due, t0 + 7 * 86_400_000);

  const r4 = schedule(r3, true, t0);
  assert.equal(r4.interval, 7);

  const missed = schedule(r3, false, t0);
  assert.equal(missed.interval, 0);
  assert.equal(missed.successes, 0);
  assert.equal(missed.due, t0 + 60_000);
});

test("Progress parser rejects corrupted JSON and keeps streaks accurate", () => {
  assert.throws(() => parseProgress("{bad"));
  assert.throws(() => parseProgress(JSON.stringify({ completed: ["unknown"] })));

  const parsed = parseProgress(JSON.stringify(emptyProgress()));
  assert.deepEqual(parsed.completed, []);

  const streak = getStreak(
    {
      "2026-12-03": [0, 1, 2, 3],
      "2026-12-04": [0, 1],
    },
    new Date(2026, 11, 4, 15, 0),
  );
  assert.equal(streak, 1);
});

test("XP credits unique solved IDs once and games keep orchard filter-free", () => {
  let solved = credit([], "exercise:a1-01-chk1");
  solved = credit(solved, "exercise:a1-01-chk1");
  solved = credit(solved, "forge:kamre-men");
  assert.equal(xpFor(solved), 20);
  assert.throws(() => credit(solved, "not-a-real-id"));

  const a1SortPool = vocabularyGamePool("sort", {
    level: "A1",
    topic: "food-drink",
    pos: "noun",
  });
  // Sort mode ignores topic and pos filters
  assert.ok(canSort(a1SortPool));
  const round = sortingRound(a1SortPool);
  assert.equal(round.length, 10);
  assert.ok(new Set(round.map((q) => q.options[q.correctIndex].en)).size >= 2);

  const mq = meaningQuestion(allWords[0]);
  assert.equal(mq.options.length, 4);
  assert.equal(new Set(mq.options.map((o) => o.en)).size, 4);
});

test("Flashcards prioritise due before unseen and repeat missed cards once per session", () => {
  const a1Cards = flashcards.filter((c) => c.level === "A1").slice(0, 6);
  const now = 2_000_000;
  const reviews = {
    [a1Cards[3].id]: { interval: 1, successes: 1, due: now - 1000 },
    [a1Cards[0].id]: { interval: 3, successes: 2, due: now + 500_000 },
  };
  const queue = buildFlashcardQueue(a1Cards, reviews, 6, now);
  assert.equal(queue[0], a1Cards[3].id);

  let session = startCardSession(queue);
  session = rateCardSession(session, false);
  assert.equal(session.repeated.length, 1);
  assert.equal(session.queue.length, 7);
});

test("Notebook draft editing clears prior self-review criteria", () => {
  const unitId = course[0].id;
  const edited = editDraft(
    { ...emptyEntry(), writingCriteria: [0, 1], speakingCriteria: [0] },
    "writing",
    "नमस्ते! मेरा नाम अमित है।",
  );
  assert.deepEqual(edited.writingCriteria, []);
  assert.deepEqual(edited.speakingCriteria, [0]);

  const parsed = parseNotebook(JSON.stringify({ [unitId]: edited }));
  assert.equal(parsed[unitId].writing, "नमस्ते! मेरा नाम अमित है।");
});

test("Preferences and hi-IN speech player behave safely", () => {
  assert.deepEqual(parsePreferences(null), defaultPreferences);
  assert.throws(() => parsePreferences(JSON.stringify({ rate: 99 })));

  assert.deepEqual(speechChunks("नमस्ते भारत", "words"), ["नमस्ते", "भारत"]);

  const spoken = [];
  const fakeSynth = {
    speak: (u) => spoken.push(u),
    cancel: () => {},
  };
  const player = new HindiSpeechPlayer(
    fakeSynth,
    () => {},
    () => {},
    (text) => ({ text, lang: "", rate: 1, voice: null, onend: null, onerror: null }),
  );
  player.play("नमस्ते", { lang: "hi-IN" }, 0.85, "continuous");
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].lang, "hi-IN");
  assert.equal(spoken[0].rate, 0.85);
});

test("Grammar atlas and source files keep clean HindiParichay hygiene", () => {
  assert.equal(grammarChildren(grammarRootId).length, 8);
  assert.ok(grammarSearch("पानी").length >= 1);
  assert.equal(lessons.length, 26);
  assert.equal(affixes.length, 10);
  assert.equal(morphologyQuestions.length, 28);
  const morphCounts = [0, 0, 0, 0];
  for (const mq of morphologyQuestions) morphCounts[mq.correctIndex] += 1;
  assert.deepEqual(morphCounts, [7, 7, 7, 7]);

  // Ensure zero PDF/book/textbook leakage or Russian-exam leakage in src/
  const srcDir = path.join(REPO_ROOT, "src");
  for (const file of fs.readdirSync(srcDir)) {
    if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
    const text = fs.readFileSync(path.join(srcDir, file), "utf8");
    assert.ok(!/\.pdf\b/i.test(text), `PDF reference found in src/${file}`);
    assert.ok(!/curriculum-work/i.test(text), `curriculum-work reference found in src/${file}`);
    assert.ok(!/\bTORFL\b/i.test(text), `TORFL reference found in src/${file}`);
    assert.ok(!/(Rupert Snell|Complete Hindi|SOAS|King's College|Lenguia|Flowzy)/i.test(text), `Source reference found in src/${file}`);
  }
});
