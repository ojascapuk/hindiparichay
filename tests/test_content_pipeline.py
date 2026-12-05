import hashlib
import json
import sqlite3
import sys
import unicodedata
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "scripts"))

import build_content  # noqa: E402
import verify_content  # noqa: E402


class TestContentPipeline(unittest.TestCase):
    def test_deterministic_rebuild(self):
        m1 = build_content.build()
        m2 = build_content.build()
        self.assertEqual(m1["graphHashes"], m2["graphHashes"])
        self.assertEqual(m1["projections"], m2["projections"])

    def test_verify_content_passes(self):
        verify_content.verify_all()

    def test_unicode_nfc_nukta_equivalence(self):
        # Precomposed nukta vs decomposed base + nukta both normalize to identical NFC
        precomposed = unicodedata.normalize("NFC", "\u0958")
        decomposed = unicodedata.normalize("NFC", "\u0915\u093c")
        self.assertEqual(precomposed, decomposed)

        vocab = json.loads((REPO_ROOT / "src" / "generated" / "levelVocabulary.json").read_text(encoding="utf-8"))
        for lvl in ("A1", "A2"):
            for entry in vocab["levels"][lvl]:
                self.assertEqual(entry["devanagari"], unicodedata.normalize("NFC", entry["devanagari"]))

    def test_hindi_gender_and_inflection_spot_checks(self):
        vocab = json.loads((REPO_ROOT / "src" / "generated" / "levelVocabulary.json").read_text(encoding="utf-8"))
        by_id = {e["id"]: e for lvl in ("A1", "A2") for e in vocab["levels"][lvl]}

        self.assertEqual(by_id["word:paani"]["gender"], "पुल्लिंग")
        self.assertEqual(by_id["word:dahi"]["gender"], "पुल्लिंग")
        self.assertEqual(by_id["word:chai"]["gender"], "स्त्रीलिंग")
        self.assertEqual(by_id["word:roti"]["gender"], "स्त्रीलिंग")
        self.assertEqual(by_id["word:roti"]["inflection"]["pluralDirect"], "रोटियाँ")
        self.assertEqual(by_id["word:pita"]["gender"], "पुल्लिंग")
        self.assertEqual(by_id["word:pita"]["inflection"]["obliqueSingular"], "पिता")
        self.assertEqual(by_id["word:kamra"]["inflection"]["obliqueSingular"], "कमरे")

    def test_homographs_separated(self):
        vocab = json.loads((REPO_ROOT / "src" / "generated" / "levelVocabulary.json").read_text(encoding="utf-8"))
        groups = vocab["homographGroups"]
        self.assertIn("कल", groups)
        self.assertEqual(set(groups["कल"]), {"word:kal-tomorrow", "word:kal-yesterday"})
        self.assertIn("पर", groups)
        self.assertEqual(set(groups["पर"]), {"word:par-on", "word:par-but", "word:par-wing"})
        self.assertIn("सोना", groups)
        self.assertEqual(set(groups["सोना"]), {"word:sona-to-sleep", "word:sona-gold"})
        self.assertIn("आम", groups)
        self.assertEqual(set(groups["आम"]), {"word:aam-mango", "word:aam-common"})
        self.assertIn("हार", groups)
        self.assertEqual(set(groups["हार"]), {"word:haar-defeat", "word:haar-garland"})
        self.assertIn("उत्तर", groups)
        self.assertEqual(set(groups["उत्तर"]), {"word:uttar-answer", "word:uttar-north"})
        self.assertIn("फल", groups)
        self.assertEqual(set(groups["फल"]), {"word:phal", "word:phal-result"})
        self.assertIn("मगर", groups)
        self.assertEqual(set(groups["मगर"]), {"word:magar-but", "word:magar-crocodile"})

    def test_lessons_12_week_five_skill_parity(self):
        proj = json.loads((REPO_ROOT / "src" / "generated" / "linkedLessons.json").read_text(encoding="utf-8"))
        a1 = proj["levels"]["A1"]
        a2 = proj["levels"]["A2"]
        self.assertEqual(len(a1), 12)
        self.assertEqual(len(a2), 14)
        self.assertEqual([l["weekNumber"] for l in a1 + a2], list(range(1, 27)))
        idx_counts = {0: 0, 1: 0, 2: 0, 3: 0}
        for lesson in a1 + a2:
            self.assertEqual(lesson["courseStatus"], "foundation")
            self.assertTrue(lesson["dialogue"]["turns"])
            self.assertEqual(len(lesson["examples"]), 4)
            self.assertEqual(len(lesson["checks"]), 3)
            self.assertEqual(len(lesson["reading"]["checks"]), 2)
            self.assertEqual(lesson["listening"]["ttsMode"], "synthetic-browser-tts")
            self.assertTrue(lesson["listening"]["transcriptHiddenByDefault"])
            self.assertTrue(lesson["writingPrompt"]["modelResponse"]["hi"])
            self.assertTrue(lesson["speakingPrompt"]["modelResponse"]["hi"])
            for chk in list(lesson["checks"]) + list(lesson["reading"]["checks"]) + [lesson["listening"]["check"]]:
                idx_counts[chk["correctIndex"]] += 1
        self.assertEqual(idx_counts, {0: 39, 1: 39, 2: 39, 3: 39})

    def test_sqlite_fts5_multilingual_search(self):
        db_path = REPO_ROOT / ".curriculum-cache" / "learning.sqlite"
        self.assertTrue(db_path.exists())
        conn = sqlite3.connect(db_path)
        try:
            for query in ("चाय", "chaay", "чай", "mango", "вокзал", "बचपन", "दिवाली", "अख़बार", "मामा"):
                rows = conn.execute(
                    "SELECT id FROM nodes_fts WHERE nodes_fts MATCH ?", (query,)
                ).fetchall()
                self.assertGreaterEqual(len(rows), 1, f"Expected FTS5 match for {query}")
        finally:
            conn.close()


if __name__ == "__main__":
    unittest.main()
