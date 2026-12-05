#!/usr/bin/env python3
"""Deterministic compiler for HindiParichay authored curriculum -> graph, projections, and SQLite FTS5."""

from __future__ import annotations

import hashlib
import json
import re
import sqlite3
import unicodedata
from collections import defaultdict
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
AUTHORED_DIR = REPO_ROOT / "content" / "authored"
GENERATED_DIR = REPO_ROOT / "content" / "generated"
SRC_GENERATED_DIR = REPO_ROOT / "src" / "generated"
CACHE_DIR = REPO_ROOT / ".curriculum-cache"
SQLITE_PATH = CACHE_DIR / "learning.sqlite"

DEVANAGARI_TOKEN_RE = re.compile(r"[\u0900-\u097F]+")


def nfc(obj):
    if isinstance(obj, str):
        return unicodedata.normalize("NFC", obj)
    if isinstance(obj, list):
        return [nfc(x) for x in obj]
    if isinstance(obj, dict):
        return {k: nfc(v) for k, v in obj.items()}
    return obj


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def load_json(path: Path) -> dict:
    return nfc(json.loads(path.read_text(encoding="utf-8")))


def dump_json_bytes(obj: object) -> bytes:
    return (json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")


def write_bytes_if_changed(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def tokenize_devanagari(text: str) -> set[str]:
    return {unicodedata.normalize("NFC", m.group(0)) for m in DEVANAGARI_TOKEN_RE.finditer(text)}


def slug_id(raw: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", raw.lower()).strip("-")


def build() -> dict:
    vocab_doc = load_json(AUTHORED_DIR / "vocabulary.json")
    lessons_doc = load_json(AUTHORED_DIR / "lessons.json")
    atlas_doc = load_json(AUTHORED_DIR / "grammar-atlas.json")
    tables_doc = load_json(AUTHORED_DIR / "reference-tables.json")
    cb_doc = load_json(AUTHORED_DIR / "connections-and-bridges.json")

    nodes: dict[str, dict] = {}
    edges: list[dict] = []
    seen_edge_keys: set[tuple[str, str, str]] = set()

    def add_node(node: dict) -> None:
        nid = node["id"]
        if nid in nodes:
            raise ValueError(f"Duplicate node id: {nid}")
        nodes[nid] = node

    def add_edge(etype: str, frm: str, to: str, metadata: dict | None = None) -> None:
        key = (etype, frm, to)
        if key in seen_edge_keys:
            return
        seen_edge_keys.add(key)
        eid = f"edge:{slug_id(etype)}-{slug_id(frm)}-{slug_id(to)}"
        edge = {"id": eid, "type": etype, "from": frm, "to": to}
        if metadata:
            edge["metadata"] = metadata
        edges.append(edge)

    # 1. Vocabulary word nodes and same-spelling edges
    by_spelling: dict[str, list[dict]] = defaultdict(list)
    word_by_id: dict[str, dict] = {}
    for entry in vocab_doc["entries"]:
        wid = entry["id"]
        word_by_id[wid] = entry
        add_node({
            "id": wid,
            "type": "word",
            "level": entry["level"],
            "label": {
                "hi": entry["devanagari"],
                "en": entry["en"],
                "ru": entry["ru"],
            },
            "data": entry,
        })
        by_spelling[entry["devanagari"]].append(entry)

    for spelling, group in sorted(by_spelling.items()):
        if len(group) > 1:
            for i in range(len(group)):
                for j in range(i + 1, len(group)):
                    add_edge(
                        "same-spelling",
                        group[i]["id"],
                        group[j]["id"],
                        {"devanagari": spelling, "note": "Distinct homograph senses; do not merge."},
                    )

    # 2. Grammar atlas nodes and hierarchy/cross-link edges
    for gnode in atlas_doc["nodes"]:
        add_node({
            "id": gnode["id"],
            "type": "grammar",
            "level": gnode["level"],
            "title": gnode["title"],
            "data": gnode,
        })
        if gnode["parentId"]:
            add_edge("contains", gnode["parentId"], gnode["id"], {"layer": gnode["layer"]})

    for cl in atlas_doc["crossLinks"]:
        add_edge("related-concept", cl["from"], cl["to"], {"en": cl["en"], "ru": cl["ru"]})

    # 3. Reference tables
    for tbl in tables_doc["tables"]:
        add_node({
            "id": tbl["id"],
            "type": "table",
            "level": tbl["level"],
            "title": tbl["title"],
            "data": tbl,
        })

    # 4. Connections and Word Workshop (cross-level enrichment)
    for conn in cb_doc["connections"]:
        add_node({
            "id": conn["id"],
            "type": "connection",
            "level": "cross-level",
            "title": conn["title"],
            "data": conn,
        })
        add_edge(
            "linguistic-relation",
            conn["id"],
            "grammar:system-hindi",
            {
                "enrichmentScope": "cross-level-enrichment",
                "diagramId": conn["id"],
                "relationCount": len(conn["edges"]),
            },
        )

    for ft in cb_doc["forgeTargets"]:
        add_node({
            "id": ft["id"],
            "type": "forge",
            "level": "cross-level",
            "label": {"hi": ft["targetHi"], "en": ft["en"], "ru": ft["ru"]},
            "data": ft,
        })

    for bc in cb_doc["bridgeCards"]:
        add_node({
            "id": bc["id"],
            "type": "bridge",
            "level": "cross-level",
            "label": {"hi": bc["hi"], "en": bc["en"], "ru": bc["ru"]},
            "data": bc,
        })

    # 5. Lessons and child dialogue/examples/checks/readings/listenings
    single_token_words = {
        entry["devanagari"]: entry["id"]
        for entry in vocab_doc["entries"]
        if " " not in entry["devanagari"]
    }
    # Index all single-token homographs by spelling so mentions-spelling links reliably
    tokens_to_word_ids: dict[str, list[str]] = defaultdict(list)
    for entry in vocab_doc["entries"]:
        if " " not in entry["devanagari"]:
            tokens_to_word_ids[entry["devanagari"]].append(entry["id"])

    for lesson in lessons_doc["lessons"]:
        lid = lesson["id"]
        lvl = lesson["level"]
        add_node({
            "id": lid,
            "type": "lesson",
            "level": lvl,
            "title": lesson["title"],
            "data": {
                "weekNumber": lesson["weekNumber"],
                "courseStatus": lesson["courseStatus"],
                "outcome": lesson["outcome"],
                "grammarFocus": lesson["grammarFocus"],
                "writingPrompt": lesson["writingPrompt"],
                "speakingPrompt": lesson["speakingPrompt"],
            },
        })

        for pre in lesson["prerequisiteIds"]:
            add_edge("requires", lid, pre)

        for gid in lesson["grammarNodeIds"]:
            add_edge("teaches", lid, gid)

        for wid in lesson["vocabularyIds"]:
            add_edge("practises-word", lid, wid)

        # Dialogue
        dlg = lesson["dialogue"]
        add_node({
            "id": dlg["id"],
            "type": "dialogue",
            "level": lvl,
            "title": lesson["title"],
            "data": dlg,
        })
        add_edge("has-practice", lid, dlg["id"], {"kind": "dialogue"})
        for turn in dlg["turns"]:
            for tok in tokenize_devanagari(turn["hi"]):
                for wid in tokens_to_word_ids.get(tok, []):
                    add_edge("mentions-spelling", dlg["id"], wid, {"token": tok})

        # Examples
        for ex in lesson["examples"]:
            add_node({
                "id": ex["id"],
                "type": "example",
                "level": lvl,
                "label": {"hi": ex["hi"], "en": ex["en"], "ru": ex["ru"]},
                "data": ex,
            })
            add_edge("has-example", lid, ex["id"])
            for wid in ex["wordIds"]:
                add_edge("practises-word", ex["id"], wid)
            for tok in tokenize_devanagari(ex["hi"]):
                for wid in tokens_to_word_ids.get(tok, []):
                    add_edge("mentions-spelling", ex["id"], wid, {"token": tok})

        # Interactive checks
        for chk in lesson["checks"]:
            add_node({
                "id": chk["id"],
                "type": "exercise",
                "level": lvl,
                "label": chk["prompt"],
                "data": chk,
            })
            add_edge("has-exercise", lid, chk["id"])

        # Reading
        rd = lesson["reading"]
        add_node({
            "id": rd["id"],
            "type": "reading",
            "level": lvl,
            "title": rd["title"],
            "data": rd,
        })
        add_edge("has-reading", lid, rd["id"])
        for chk in rd["checks"]:
            add_node({
                "id": chk["id"],
                "type": "exercise",
                "level": lvl,
                "label": chk["prompt"],
                "data": chk,
            })
            add_edge("has-exercise", rd["id"], chk["id"])

        # Listening
        ls = lesson["listening"]
        add_node({
            "id": ls["id"],
            "type": "listening",
            "level": lvl,
            "label": {
                "en": f"{lesson['title']['en']} listening",
                "ru": f"Аудирование: {lesson['title']['ru']}",
            },
            "data": ls,
        })
        add_edge("has-practice", lid, ls["id"], {"kind": "listening"})
        lchk = ls["check"]
        add_node({
            "id": lchk["id"],
            "type": "exercise",
            "level": lvl,
            "label": lchk["prompt"],
            "data": lchk,
        })
        add_edge("has-exercise", ls["id"], lchk["id"])

    sorted_nodes = [nodes[k] for k in sorted(nodes)]
    sorted_edges = sorted(edges, key=lambda e: (e["type"], e["from"], e["to"], e["id"]))

    # Emit content/generated/*.jsonl
    nodes_jsonl = "".join(json.dumps(n, ensure_ascii=False, sort_keys=True) + "\n" for n in sorted_nodes).encode("utf-8")
    edges_jsonl = "".join(json.dumps(e, ensure_ascii=False, sort_keys=True) + "\n" for e in sorted_edges).encode("utf-8")
    write_bytes_if_changed(GENERATED_DIR / "nodes.jsonl", nodes_jsonl)
    write_bytes_if_changed(GENERATED_DIR / "edges.jsonl", edges_jsonl)

    # Emit compact frontend projections in src/generated/
    levels_vocab: dict[str, list[dict]] = {"A1": [], "A2": []}
    for entry in vocab_doc["entries"]:
        levels_vocab[entry["level"]].append(entry)
    for lvl in levels_vocab:
        levels_vocab[lvl].sort(key=lambda x: x["id"])

    linked_lessons_proj = {
        "version": 1,
        "levels": {
            "A1": [l for l in lessons_doc["lessons"] if l["level"] == "A1"],
            "A2": [l for l in lessons_doc["lessons"] if l["level"] == "A2"],
        },
        "moduleStatus": {
            "A1": "foundation",
            "A2": "foundation",
            "B1": "focused-lessons",
            "B2": "focused-lessons",
            "C1": "focused-lessons",
            "C2": "focused-lessons",
        },
    }
    level_vocab_proj = {
        "version": 1,
        "levels": levels_vocab,
        "homographGroups": {
            k: [e["id"] for e in v]
            for k, v in sorted(by_spelling.items())
            if len(v) > 1
        },
    }
    grammar_atlas_proj = atlas_doc
    reference_tables_proj = tables_doc
    connections_proj = cb_doc

    proj_files = {
        "linkedLessons.json": dump_json_bytes(linked_lessons_proj),
        "levelVocabulary.json": dump_json_bytes(level_vocab_proj),
        "grammarAtlas.json": dump_json_bytes(grammar_atlas_proj),
        "referenceTables.json": dump_json_bytes(reference_tables_proj),
        "connectionsAndBridges.json": dump_json_bytes(connections_proj),
    }

    for fname, raw in proj_files.items():
        write_bytes_if_changed(SRC_GENERATED_DIR / fname, raw)

    manifest = {
        "version": 1,
        "nodeCount": len(sorted_nodes),
        "edgeCount": len(sorted_edges),
        "lessonCount": len(lessons_doc["lessons"]),
        "vocabularyCount": len(vocab_doc["entries"]),
        "grammarNodeCount": len(atlas_doc["nodes"]),
        "referenceTableCount": len(tables_doc["tables"]),
        "forgeTargetCount": len(cb_doc["forgeTargets"]),
        "bridgeCardCount": len(cb_doc["bridgeCards"]),
        "projections": {
            fname: {
                "sha256": sha256_bytes(raw),
                "bytes": len(raw),
            }
            for fname, raw in sorted(proj_files.items())
        },
        "graphHashes": {
            "nodes.jsonl": sha256_bytes(nodes_jsonl),
            "edges.jsonl": sha256_bytes(edges_jsonl),
        },
    }
    manifest_bytes = dump_json_bytes(manifest)
    write_bytes_if_changed(GENERATED_DIR / "manifest.json", manifest_bytes)
    write_bytes_if_changed(SRC_GENERATED_DIR / "contentManifest.json", manifest_bytes)

    # Emit inspectable Markdown overview in content/generated/
    a1_lessons = [l for l in lessons_doc["lessons"] if l["level"] == "A1"]
    a2_lessons = [l for l in lessons_doc["lessons"] if l["level"] == "A2"]
    overview_lines = [
        "# HindiParichay Curriculum Graph Overview",
        "",
        f"- Nodes: `{manifest['nodeCount']}`",
        f"- Edges: `{manifest['edgeCount']}`",
        f"- Foundational lessons: `{manifest['lessonCount']}` (A1: {len(a1_lessons)}, A2: {len(a2_lessons)})",
        f"- Curated vocabulary senses: `{manifest['vocabularyCount']}` (A1: {len(levels_vocab['A1'])}, A2: {len(levels_vocab['A2'])})",
        f"- Grammar atlas nodes: `{manifest['grammarNodeCount']}`",
        f"- Reference tables: `{manifest['referenceTableCount']}`",
        "",
        "## Lessons",
        "",
    ]
    for l in lessons_doc["lessons"]:
        overview_lines.append(
            f"- `{l['id']}` ({l['level']}, Week {l['weekNumber']}): {l['title']['hi']} — {l['title']['en']} / {l['title']['ru']}"
        )
    overview_lines.append("")
    write_bytes_if_changed(GENERATED_DIR / "curriculum-overview.md", ("\n".join(overview_lines)).encode("utf-8"))

    # Build disposable SQLite FTS5 index in .curriculum-cache/
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    if SQLITE_PATH.exists():
        SQLITE_PATH.unlink()
    conn = sqlite3.connect(SQLITE_PATH)
    try:
        conn.execute("CREATE TABLE nodes (id TEXT PRIMARY KEY, type TEXT NOT NULL, level TEXT NOT NULL, json TEXT NOT NULL)")
        conn.execute("CREATE TABLE edges (id TEXT PRIMARY KEY, type TEXT NOT NULL, from_id TEXT NOT NULL, to_id TEXT NOT NULL, json TEXT NOT NULL)")
        conn.execute("CREATE VIRTUAL TABLE nodes_fts USING fts5(id UNINDEXED, type UNINDEXED, level UNINDEXED, hi, latin, cyrillic, en, ru)")

        for n in sorted_nodes:
            njson = json.dumps(n, ensure_ascii=False, sort_keys=True)
            conn.execute("INSERT INTO nodes (id, type, level, json) VALUES (?, ?, ?, ?)", (n["id"], n["type"], n["level"], njson))
            lbl = n.get("title") or n.get("label") or {}
            d = n.get("data") or {}
            hi_text = " ".join(filter(None, [lbl.get("hi"), d.get("devanagari"), d.get("hi"), d.get("targetHi")]))
            lat_text = " ".join(filter(None, [d.get("latinApprox")]))
            cyr_text = " ".join(filter(None, [d.get("cyrillicApprox")]))
            en_text = " ".join(filter(None, [lbl.get("en"), d.get("en")]))
            ru_text = " ".join(filter(None, [lbl.get("ru"), d.get("ru")]))
            conn.execute(
                "INSERT INTO nodes_fts (id, type, level, hi, latin, cyrillic, en, ru) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (n["id"], n["type"], n["level"], hi_text, lat_text, cyr_text, en_text, ru_text),
            )

        for e in sorted_edges:
            ejson = json.dumps(e, ensure_ascii=False, sort_keys=True)
            conn.execute("INSERT INTO edges (id, type, from_id, to_id, json) VALUES (?, ?, ?, ?, ?)", (e["id"], e["type"], e["from"], e["to"], ejson))
        conn.commit()
    finally:
        conn.close()

    return manifest


def main() -> int:
    manifest = build()
    print(
        f"Built graph ({manifest['nodeCount']} nodes, {manifest['edgeCount']} edges), "
        f"{len(manifest['projections'])} projections, and SQLite FTS5 index."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
