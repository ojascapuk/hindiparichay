#!/usr/bin/env python3
"""Deterministic local PDF inventory for material/ and materials/."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = REPO_ROOT / "curriculum-work" / "catalog.json"
MATERIAL_ROOTS = ["material", "materials"]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def get_pdf_page_count(path: Path) -> int | None:
    try:
        proc = subprocess.run(
            ["pdfinfo", str(path)],
            check=True,
            capture_output=True,
            text=True,
        )
    except (FileNotFoundError, subprocess.CalledProcessError):
        return None
    for line in proc.stdout.splitlines():
        m = re.match(r"^Pages:\s+(\d+)$", line.strip())
        if m:
            return int(m.group(1))
    return None


def main() -> int:
    existing = {}
    archived_map = {}
    if CATALOG_PATH.exists():
        data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
        for src in data.get("sources", []):
            existing[src["sourceId"]] = src
        for arc in data.get("archivedSources", []):
            archived_map[arc["sourceId"]] = arc

    discovered = {}
    for root_name in MATERIAL_ROOTS:
        root_dir = REPO_ROOT / root_name
        if not root_dir.exists() or not root_dir.is_dir():
            continue
        for pdf in sorted(root_dir.rglob("*.pdf")):
            resolved = pdf.resolve()
            if not resolved.is_relative_to(REPO_ROOT.resolve()):
                raise ValueError(f"Refusing symlink resolving outside repo root: {pdf}")
            rel = pdf.relative_to(REPO_ROOT).as_posix()
            source_id = f"source:{rel}"
            digest = sha256_file(resolved)
            prev = existing.get(source_id) or archived_map.get(source_id)
            preserved_reviewed = (
                prev.get("reviewedRanges", [])
                if prev and prev.get("sha256") == digest
                else []
            )
            preserved_extracted = (
                prev.get("extractedRanges", [])
                if prev and prev.get("sha256") == digest
                else []
            )
            discovered[source_id] = {
                "sourceId": source_id,
                "path": rel,
                "sha256": digest,
                "pageCount": get_pdf_page_count(resolved),
                "extractedRanges": preserved_extracted,
                "reviewedRanges": preserved_reviewed,
                "status": prev.get("status", "unreviewed") if prev else "unreviewed",
            }

    for src_id, prev in existing.items():
        if src_id not in discovered:
            archived_entry = dict(prev)
            archived_entry["status"] = "archived-missing"
            archived_map[src_id] = archived_entry

    catalog = {
        "version": 1,
        "materialRoots": MATERIAL_ROOTS,
        "sources": [discovered[k] for k in sorted(discovered)],
        "archivedSources": [archived_map[k] for k in sorted(archived_map) if k not in discovered],
    }
    CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CATALOG_PATH.write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Cataloged {len(catalog['sources'])} active source(s), {len(catalog['archivedSources'])} archived.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
