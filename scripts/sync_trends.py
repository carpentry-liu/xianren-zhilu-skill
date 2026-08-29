#!/usr/bin/env python3
"""Validate the offline trend snapshot and sync its browser bundle."""

from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "trends.json"
BUNDLE = ROOT / "data" / "trends.js"


def validate(data: dict) -> None:
    if data.get("schema_version") != 1:
        raise ValueError("schema_version must be 1")
    dt.datetime.fromisoformat(data["updated_at"])
    items = data.get("items")
    if not isinstance(items, list) or len(items) < 3:
        raise ValueError("items must contain at least three trends")
    seen = set()
    required = {
        "template_id", "person", "scene", "meme", "fit", "difficulty",
        "published_on", "verified_on", "source_url",
    }
    for index, item in enumerate(items):
        missing = required - set(item)
        if missing:
            raise ValueError(f"items[{index}] missing: {', '.join(sorted(missing))}")
        if item["template_id"] in seen:
            raise ValueError(f"duplicate template_id: {item['template_id']}")
        seen.add(item["template_id"])
        if not item["source_url"].startswith("https://www.douyin.com/"):
            raise ValueError(f"items[{index}] source_url must be a Douyin HTTPS URL")
        if not item["meme"].startswith("#"):
            raise ValueError(f"items[{index}] meme must start with #")
        dt.date.fromisoformat(item["published_on"])
        dt.date.fromisoformat(item["verified_on"])


def render(data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    return (
        "(function (root, factory) {\n"
        "  const data = factory();\n"
        "  if (typeof module === \"object\" && module.exports) module.exports = data;\n"
        "  if (root) root.XianrenTrends = data;\n"
        "})(typeof globalThis !== \"undefined\" ? globalThis : this, function () {\n"
        f"  return {payload};\n"
        "});\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = json.loads(SOURCE.read_text(encoding="utf-8"))
    validate(data)
    expected = render(data)
    if args.check:
        if not BUNDLE.is_file() or BUNDLE.read_text(encoding="utf-8") != expected:
            raise SystemExit("data/trends.js is out of sync; run scripts/sync_trends.py")
    else:
        BUNDLE.write_text(expected, encoding="utf-8")
    print(f"OK: {len(data['items'])} Douyin trend candidates validated")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
