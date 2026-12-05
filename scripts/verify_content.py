#!/usr/bin/env python3
"""Comprehensive verifier for HindiParichay content graph, projections, and publication hygiene."""

from __future__ import annotations

import hashlib
import json
import re
import sqlite3
import unicodedata
from collections import defaultdict
from pathlib import Path

import jsonschema

REPO_ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = REPO_ROOT / "content"
AUTHORED_DIR = CONTENT_DIR / "authored"
GENERATED_DIR = CONTENT_DIR / "generated"
SRC_GENERATED_DIR = REPO_ROOT / "src" / "generated"
SQLITE_PATH = REPO_ROOT / ".curriculum-cache" / "learning.sqlite"

LEAKAGE_PATTERNS = [
    re.compile(r"\.pdf\b", re.IGNORECASE),
    re.compile(r"curriculum-work", re.IGNORECASE),
    re.compile(r"\[\?\]"),
    re.compile(r"\bISBN\b", re.IGNORECASE),
    re.compile(r"\bbibliography\b", re.IGNORECASE),
    re.compile(r"\bpage\s+\d+\b", re.IGNORECASE),
]

SPOILER_RE = re.compile(
    r"(incorrect|wrong (gender|pronoun|vowel|postposition|ergative|copula|tense|form|direct)|"
    r"mismatched|missing (oblique|dative|ने)|invalid|non-standard|unrelated|uninflected|"
    r"неверн|ошибочн|masculine agreement|feminine agreement)",
    re.IGNORECASE,
)
LATIN_RE = re.compile(r"[A-Za-z]")
CYRILLIC_RE = re.compile(r"[А-Яа-яЁё]")
DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")

REQUIRED_VERCELIGNORE = {
    "material/",
    "materials/",
    ".curriculum-cache/",
    "curriculum-work/",
    "content/staging/",
    "content/generated/",
    "scripts/*.py",
    "tests/",
    "*.pdf",
    "*.sqlite",
    "*.sqlite3",
}


def walk_strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            yield from walk_strings(item, f"{path}[{i}]")
    elif isinstance(obj, dict):
        for k, v in obj.items():
            yield from walk_strings(v, f"{path}.{k}")


def check_acyclic_requires(edges: list[dict]) -> None:
    adj: dict[str, list[str]] = defaultdict(list)
    for e in edges:
        if e["type"] == "requires":
            adj[e["from"]].append(e["to"])

    state: dict[str, int] = {}

    def dfs(u: str) -> None:
        state[u] = 1
        for v in adj.get(u, []):
            if state.get(v) == 1:
                raise AssertionError(f"Cycle detected in requires graph at {u} -> {v}")
            if state.get(v, 0) == 0:
                dfs(v)
        state[u] = 2

    for node_id in list(adj.keys()):
        if state.get(node_id, 0) == 0:
            dfs(node_id)


def verify_all() -> None:
    # 1. Validate .vercelignore
    vercelignore = REPO_ROOT / ".vercelignore"
    assert vercelignore.exists(), "Missing .vercelignore"
    vi_lines = {line.strip() for line in vercelignore.read_text(encoding="utf-8").splitlines() if line.strip()}
    missing_vi = REQUIRED_VERCELIGNORE - vi_lines
    assert not missing_vi, f".vercelignore missing entries: {sorted(missing_vi)}"

    # 2. Validate schemas against nodes.jsonl and edges.jsonl
    node_schema = json.loads((CONTENT_DIR / "node.schema.json").read_text(encoding="utf-8"))
    edge_schema = json.loads((CONTENT_DIR / "edge.schema.json").read_text(encoding="utf-8"))
    node_validator = jsonschema.Draft202012Validator(node_schema)
    edge_validator = jsonschema.Draft202012Validator(edge_schema)

    nodes = [
        json.loads(line)
        for line in (GENERATED_DIR / "nodes.jsonl").read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    edges = [
        json.loads(line)
        for line in (GENERATED_DIR / "edges.jsonl").read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]

    node_ids = set()
    for n in nodes:
        node_validator.validate(n)
        assert n["id"] not in node_ids, f"Duplicate node id {n['id']}"
        node_ids.add(n["id"])

    for e in edges:
        edge_validator.validate(e)
        assert e["from"] in node_ids, f"Dangling edge source {e['from']} in {e['id']}"
        assert e["to"] in node_ids, f"Dangling edge target {e['to']} in {e['id']}"

    check_acyclic_requires(edges)

    # 3. Verify projections against manifest hashes, NFC, zero '&', zero provenance leakage
    manifest = json.loads((SRC_GENERATED_DIR / "contentManifest.json").read_text(encoding="utf-8"))
    for fname, meta in manifest["projections"].items():
        fpath = SRC_GENERATED_DIR / fname
        assert fpath.exists(), f"Missing projection {fname}"
        raw = fpath.read_bytes()
        digest = hashlib.sha256(raw).hexdigest()
        assert digest == meta["sha256"], f"Hash mismatch on {fname}"
        parsed = json.loads(raw.decode("utf-8"))
        for path, val in walk_strings(parsed, fname):
            assert unicodedata.normalize("NFC", val) == val, f"Non-NFC string at {path}"
            assert "&" not in val, f"Forbidden '&' in learner-facing text at {path}: {val}"
            for pat in LEAKAGE_PATTERNS:
                assert not pat.search(val), f"Provenance/OCR leakage ({pat.pattern}) at {path}: {val}"
            leaf = path.rsplit(".", 1)[-1]
            if leaf in ("devanagari", "hi") and "[" not in leaf:
                assert not LATIN_RE.search(val) and not CYRILLIC_RE.search(val), f"Mixed script in {path}: {val}"
            elif leaf == "cyrillicApprox":
                assert not LATIN_RE.search(val) and not DEVANAGARI_RE.search(val), f"Mixed script in {path}: {val}"
            elif leaf == "latinApprox":
                assert not CYRILLIC_RE.search(val) and not DEVANAGARI_RE.search(val), f"Mixed script in {path}: {val}"

    # Also verify nodes/edges for NFC, zero '&', and zero leakage
    for fname in ("nodes.jsonl", "edges.jsonl"):
        for idx, line in enumerate((GENERATED_DIR / fname).read_text(encoding="utf-8").splitlines(), 1):
            if not line.strip():
                continue
            obj = json.loads(line)
            for path, val in walk_strings(obj, f"{fname}:{idx}"):
                assert unicodedata.normalize("NFC", val) == val, f"Non-NFC at {path}"
                assert "&" not in val, f"Forbidden '&' at {path}: {val}"
                for pat in LEAKAGE_PATTERNS:
                    assert not pat.search(val), f"Leakage at {path}: {val}"

    # 4. Homograph sense separation and same-spelling edges
    vocab_proj = json.loads((SRC_GENERATED_DIR / "levelVocabulary.json").read_text(encoding="utf-8"))
    all_words = vocab_proj["levels"]["A1"] + vocab_proj["levels"]["A2"]
    word_by_id = {w["id"]: w for w in all_words}
    for required_homograph in ("कल", "पर", "सोना", "आम", "हार", "उत्तर", "फल", "मगर"):
        senses = [w for w in all_words if w["devanagari"] == required_homograph]
        assert len(senses) >= 2, f"Homograph {required_homograph} must have >=2 distinct senses"
    same_spelling_edges = [e for e in edges if e["type"] == "same-spelling"]
    assert len(same_spelling_edges) >= 10, "Expected same-spelling edges across homographs"

    # 5. Per-level class diversity and distinct glosses for Meaning Trail / Word-Class Orchard
    for lvl in ("A1", "A2"):
        items = vocab_proj["levels"][lvl]
        assert len(items) >= 230, f"{lvl} must have >=230 vocabulary senses, got {len(items)}"
        classes = {w["wordClass"] for w in items}
        assert len(classes) >= 6, f"{lvl} must have >=6 word classes, got {classes}"
        en_glosses = [w["en"].lower() for w in items]
        ru_glosses = [w["ru"].lower() for w in items]
        assert len(en_glosses) == len(set(en_glosses)), f"Duplicate EN gloss in {lvl}"
        assert len(ru_glosses) == len(set(ru_glosses)), f"Duplicate RU gloss in {lvl}"

    # 6. Lessons completeness, check distinctness, anti-spoiler, and balanced answer indices
    lessons_proj = json.loads((SRC_GENERATED_DIR / "linkedLessons.json").read_text(encoding="utf-8"))
    answer_counts = {0: 0, 1: 0, 2: 0, 3: 0}
    expected_counts = {"A1": 12, "A2": 14}
    for lvl in ("A1", "A2"):
        lvl_lessons = lessons_proj["levels"][lvl]
        assert len(lvl_lessons) == expected_counts[lvl], f"Expected {expected_counts[lvl]} {lvl} lessons"
        for l in lvl_lessons:
            assert l["courseStatus"] == "foundation"
            assert l["listening"]["ttsMode"] == "synthetic-browser-tts"
            assert l["listening"]["ttsLocale"] == "hi-IN"
            assert l["listening"]["transcriptHiddenByDefault"] is True
            for vid in l["vocabularyIds"]:
                assert vid in word_by_id, f"Missing vocab {vid} in {l['id']}"
            checks = list(l["checks"]) + list(l["reading"]["checks"]) + [l["listening"]["check"]]
            for chk in checks:
                assert len(chk["options"]) == 4
                assert 0 <= chk["correctIndex"] < 4
                answer_counts[chk["correctIndex"]] += 1
                for opt in chk["options"]:
                    for field in ("en", "ru"):
                        if field in opt:
                            assert not SPOILER_RE.search(opt[field]), f"Spoiler in {chk['id']}: {opt[field]}"
                sigs = {json.dumps(o, ensure_ascii=False, sort_keys=True) for o in chk["options"]}
                assert len(sigs) == 4, f"Non-distinct options in {chk['id']}"
    for idx, cnt in answer_counts.items():
        assert cnt >= 36, f"Unbalanced correctIndex {idx}: {cnt}"

    # 7. SQLite FTS5 presence check
    assert SQLITE_PATH.exists(), "Missing .curriculum-cache/learning.sqlite"
    conn = sqlite3.connect(SQLITE_PATH)
    try:
        cnt = conn.execute("SELECT COUNT(*) FROM nodes").fetchone()[0]
        assert cnt == len(nodes)
        fts_hits = conn.execute("SELECT id FROM nodes_fts WHERE nodes_fts MATCH 'chai'").fetchall()
        assert len(fts_hits) >= 1
    finally:
        conn.close()

    print(
        f"Verified {len(nodes)} nodes, {len(edges)} edges, "
        f"{len(all_words)} vocabulary entries, {manifest['lessonCount']} lessons, and SQLite FTS5 index."
    )


if __name__ == "__main__":
    verify_all()
