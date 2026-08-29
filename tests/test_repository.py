from __future__ import annotations

import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class RepositoryIntegrityTests(unittest.TestCase):
    def test_required_files_exist(self):
        for relative in (
            "SKILL.md",
            "agents/openai.yaml",
            "index.html",
            "styles.css",
            "core.js",
            "app.js",
            "server.py",
            "assets/demo-upload.png",
            "assets/icon-small.svg",
            "data/trends.json",
            "data/trends.js",
            "scripts/sync_trends.py",
            "references/shot-language.md",
            "references/storyboard-delivery.md",
            "references/safety-and-likeness.md",
        ):
            self.assertTrue((ROOT / relative).is_file(), relative)

    def test_skill_frontmatter_is_complete(self):
        text = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        self.assertTrue(text.startswith("---\nname: xianren-zhilu\n"))
        self.assertNotIn("TODO", text)
        self.assertIn("description:", text)

    def test_readme_relative_links_exist(self):
        text = (ROOT / "README.md").read_text(encoding="utf-8")
        links = re.findall(r"!?\[[^\]]*\]\(([^)]+)\)", text)
        for link in links:
            if link.startswith(("http://", "https://", "#")):
                continue
            path = link.split("#", 1)[0]
            self.assertTrue((ROOT / path).exists(), link)

    def test_html_uses_only_local_runtime_assets(self):
        text = (ROOT / "index.html").read_text(encoding="utf-8")
        runtime_sources = re.findall(r"(?:src|href)=\"([^\"]+)\"", text)
        for source in runtime_sources:
            if source.startswith(("#", "https://github.com/", "https://www.douyin.com/")):
                continue
            self.assertFalse(source.startswith(("http://", "https://", "//")), source)

    def test_demo_is_a_nonempty_png(self):
        path = ROOT / "assets" / "demo-upload.png"
        content = path.read_bytes()
        self.assertGreater(len(content), 100_000)
        self.assertEqual(content[:8], b"\x89PNG\r\n\x1a\n")

    def test_upload_accepts_photo_and_video(self):
        text = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('accept="image/*,video/mp4,video/webm,video/quicktime"', text)
        self.assertIn('type="file" multiple', text)
        self.assertIn('id="video-preview"', text)
        self.assertIn('id="generate-video"', text)

    def test_runtime_recommendations_require_analysis_api(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="analyze-media"', html)
        self.assertIn('id="analysis-observations"', html)
        self.assertNotIn('src="./data/trends.js"', html)
        self.assertIn('fetch("./api/recommendations"', app)
        self.assertIn("不会用固定名单冒充分析结果", app)
        self.assertIn('media_kind: analysisKind', app)


if __name__ == "__main__":
    unittest.main()
