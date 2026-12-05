import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SRC_GEN_DIR = path.join(REPO_ROOT, "src", "generated");

function readGen(name) {
  return JSON.parse(fs.readFileSync(path.join(SRC_GEN_DIR, name), "utf8"));
}

test("Vocabulary levels support Meaning Trail and Word-Class Orchard invariants", () => {
  const vocab = readGen("levelVocabulary.json");
  for (const level of ["A1", "A2"]) {
    const items = vocab.levels[level];
    assert.ok(items.length >= 230, `Expected >=230 items in ${level}`);

    const enSet = new Set(items.map((w) => w.en.toLowerCase()));
    const ruSet = new Set(items.map((w) => w.ru.toLowerCase()));
    assert.equal(enSet.size, items.length, `Duplicate English glosses in ${level}`);
    assert.equal(ruSet.size, items.length, `Duplicate Russian glosses in ${level}`);

    const classCounts = new Map();
    for (const w of items) {
      classCounts.set(w.wordClass, (classCounts.get(w.wordClass) || 0) + 1);
    }
    assert.ok(classCounts.size >= 6, `Expected >=6 word classes in ${level}`);
    for (const [cls, count] of classCounts.entries()) {
      assert.ok(count >= 2, `Word class ${cls} in ${level} should have >=2 items`);
    }
  }
});

test("All interactive checks and Word Forge targets have unique 10 XP IDs and 4 options", () => {
  const lessons = readGen("linkedLessons.json");
  const cb = readGen("connectionsAndBridges.json");
  const seenIds = new Set();
  const counts = [0, 0, 0, 0];

  for (const level of ["A1", "A2"]) {
    for (const lesson of lessons.levels[level]) {
      const checks = [
        ...lesson.checks,
        ...lesson.reading.checks,
        lesson.listening.check,
      ];
      for (const chk of checks) {
        assert.ok(!seenIds.has(chk.id), `Duplicate check id ${chk.id}`);
        seenIds.add(chk.id);
        assert.equal(chk.xp, 10);
        assert.equal(chk.options.length, 4);
        assert.ok(chk.correctIndex >= 0 && chk.correctIndex < 4);
        counts[chk.correctIndex] += 1;
      }
    }
  }
  assert.deepEqual(counts, [39, 39, 39, 39]);

  assert.equal(cb.forgeTargets.length, 20);
  for (const target of cb.forgeTargets) {
    assert.ok(!seenIds.has(target.id), `Duplicate forge id ${target.id}`);
    seenIds.add(target.id);
    assert.equal(target.xp, 10);
    assert.ok(target.componentTiles.length >= 2);
    assert.ok(target.distractorTiles.length >= 2);
  }
});

test("Grammar Atlas covers 5 layers and 8 Hindi areas", () => {
  const atlas = readGen("grammarAtlas.json");
  assert.ok(atlas.nodes.length >= 160);
  const layers = new Set(atlas.nodes.map((n) => n.layer));
  assert.deepEqual(
    new Set(["system", "area", "topic", "rule", "example"]),
    layers
  );
  const areas = atlas.nodes.filter((n) => n.layer === "area");
  assert.equal(areas.length, 8);
});

test("Reference tables and Word Workshop bridge cards cover all required categories", () => {
  const tables = readGen("referenceTables.json");
  assert.equal(tables.tables.length, 10);

  const cb = readGen("connectionsAndBridges.json");
  assert.equal(cb.enrichmentScope, "cross-level-enrichment");
  assert.equal(cb.connections.length, 8);
  assert.equal(cb.bridgeCards.length, 24);

  const categories = new Set(cb.bridgeCards.map((c) => c.category));
  assert.deepEqual(
    categories,
    new Set(["pie-cognate", "cultural-areal-loanword", "false-friend"])
  );
});
