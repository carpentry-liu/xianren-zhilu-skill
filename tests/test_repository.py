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
            "references/jianying-mcp.md",
            "references/safety-and-likeness.md",
            "references/reproducible-walkthrough.md",
            "references/production-formats.md",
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
        self.assertIn('id="concept-dialog"', text)
        self.assertIn('id="custom-concept"', text)

    def test_runtime_recommendations_require_analysis_api(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="analyze-media"', html)
        self.assertIn('id="analysis-observations"', html)
        self.assertNotIn('src="./data/trends.js"', html)
        self.assertIn('fetch("./api/recommendations"', app)
        self.assertIn("不会用固定名单冒充分析结果", app)
        self.assertIn('media_kind: analysisKind', app)
        self.assertIn("core.buildConceptOptions", app)
        self.assertIn("core.buildCustomConcept", app)
        self.assertIn("if (!state.activeConcept", app)

    def test_skill_has_separate_production_confirmation_gates(self):
        text = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("exactly three materially different shooting concepts", text)
        self.assertIn("其他：输入你的拍法", text)
        self.assertIn("Stop before writing an editing draft", text)
        self.assertIn("dry run", text)
        self.assertIn("Never overwrite an existing draft", text)

    def test_jianying_handoff_is_dry_run_first(self):
        text = (ROOT / "references" / "jianying-mcp.md").read_text(encoding="utf-8")
        self.assertLess(text.index("dry_run=true"), text.index("dry_run=false"))
        self.assertIn("实验性适配", text)
        self.assertIn("不自动导出", text)

    def test_walkthrough_covers_dynamic_routing_and_separate_confirmations(self):
        text = (ROOT / "references" / "reproducible-walkthrough.md").read_text(encoding="utf-8")
        for phrase in ("恰好 3 个候选", "核验时间", "用户再次确认", "确认分镜", "dry_run=true", "不复制目标人物面孔或声音"):
            self.assertIn(phrase, text)

    def test_trend_policy_expires_unverified_rankings(self):
        text = (ROOT / "references" / "trend-radar.md").read_text(encoding="utf-8")
        self.assertIn("0–72 小时", text)
        self.assertIn("超过 7 天", text)
        self.assertIn("不参与个性化前三", text)


if __name__ == "__main__":
    unittest.main()
