from __future__ import annotations

import importlib.util
import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("sync_trends", ROOT / "scripts" / "sync_trends.py")
SYNC = importlib.util.module_from_spec(SPEC)
assert SPEC.loader
SPEC.loader.exec_module(SYNC)


class TrendSnapshotTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((ROOT / "data" / "trends.json").read_text(encoding="utf-8"))

    def test_repository_snapshot_is_valid_and_synced(self):
        SYNC.validate(self.data)
        self.assertEqual(
            (ROOT / "data" / "trends.js").read_text(encoding="utf-8"),
            SYNC.render(self.data),
        )

    def test_non_douyin_source_is_rejected(self):
        changed = json.loads(json.dumps(self.data))
        changed["items"][0]["source_url"] = "https://example.com/copied-list"
        with self.assertRaisesRegex(ValueError, "Douyin HTTPS"):
            SYNC.validate(changed)

    def test_duplicate_template_is_rejected(self):
        changed = json.loads(json.dumps(self.data))
        changed["items"][1]["template_id"] = changed["items"][0]["template_id"]
        with self.assertRaisesRegex(ValueError, "duplicate template_id"):
            SYNC.validate(changed)


if __name__ == "__main__":
    unittest.main()
