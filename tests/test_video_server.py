from __future__ import annotations

import base64
import unittest
from datetime import datetime, timezone

import server


class VideoServerTests(unittest.TestCase):
    def test_decode_reference_accepts_small_jpeg(self):
        payload = base64.b64encode(b"fake-jpeg").decode()
        mime, content = server.decode_reference(f"data:image/jpeg;base64,{payload}")
        self.assertEqual(mime, "image/jpeg")
        self.assertEqual(content, b"fake-jpeg")

    def test_decode_reference_rejects_non_image(self):
        with self.assertRaisesRegex(ValueError, "base64 JPEG"):
            server.decode_reference("data:text/plain;base64,SGVsbG8=")

    def test_multipart_contains_fields_and_reference(self):
        content_type, body = server.build_multipart(
            {"model": "demo-model", "prompt": "保留本人身份", "seconds": "8"},
            ("image/jpeg", b"jpeg-bytes"),
        )
        self.assertIn("multipart/form-data; boundary=", content_type)
        self.assertIn(b'name="input_reference"', body)
        self.assertIn("保留本人身份".encode(), body)
        self.assertIn(b"jpeg-bytes", body)

    def test_job_id_is_narrow(self):
        self.assertTrue(server.JOB_ID.fullmatch("video_123-A"))
        self.assertFalse(server.JOB_ID.fullmatch("../secret"))

    def test_analysis_payload_uses_frames_search_and_strict_three_item_schema(self):
        frame = "data:image/jpeg;base64," + base64.b64encode(b"frame").decode()
        frames = server.decode_frames([frame, frame, frame])
        payload = server.build_analysis_payload(
            frames,
            "video",
            "vision-test-model",
            datetime(2026, 8, 29, 3, 0, tzinfo=timezone.utc),
        )
        self.assertEqual(payload["model"], "vision-test-model")
        self.assertEqual(payload["tools"][0]["type"], "web_search")
        image_parts = [part for part in payload["input"][0]["content"] if part["type"] == "input_image"]
        self.assertEqual(len(image_parts), 3)
        schema = payload["text"]["format"]["schema"]
        self.assertEqual(schema["properties"]["recommendations"]["minItems"], 3)
        self.assertEqual(schema["properties"]["recommendations"]["maxItems"], 3)
        self.assertIn("risk_note", schema["properties"]["recommendations"]["items"]["required"])
        prompt = payload["input"][0]["content"][0]["text"]
        self.assertIn("不要从预设人物名单里抽签", prompt)
        self.assertIn("面部神态与可见造型 45%", prompt)
        self.assertIn("不要做生物特征比对", prompt)
        self.assertIn("可预见的安全/误认/版权风险", prompt)
        self.assertIn("最近 30 天的传播", prompt)
        self.assertIn("无法核验来源日期的候选不能进入前三", prompt)

    def test_mixed_material_group_uses_up_to_eight_frames(self):
        frame = "data:image/jpeg;base64," + base64.b64encode(b"frame").decode()
        frames = server.decode_frames([frame] * 8)
        payload = server.build_analysis_payload(frames, "mixed", "vision-test-model")
        image_parts = [part for part in payload["input"][0]["content"] if part["type"] == "input_image"]
        self.assertEqual(len(image_parts), 8)
        self.assertIn("同一人物的一组照片与视频代表帧", payload["input"][0]["content"][0]["text"])

    def test_analysis_requires_three_distinct_candidates_and_consulted_sources(self):
        def candidate(person, url):
            return {"person": person, "source_url": url, "source_date": "2026-08-28", "verified_at": "2026-08-31T09:00:00+08:00"}

        result = {
            "analysis": {},
            "recommendations": [
                candidate("甲", "https://example.com/a?tracking=1"),
                candidate("乙", "https://example.com/b"),
                candidate("丙", "https://example.com/c"),
            ],
        }
        allowed = {
            "https://example.com/a",
            "https://example.com/b",
            "https://example.com/c",
        }
        now = datetime(2026, 8, 31, 2, 0, tzinfo=timezone.utc)
        checked = server.validate_recommendation_result(result, allowed, now=now)
        self.assertEqual([item["rank"] for item in checked["recommendations"]], [1, 2, 3])
        self.assertTrue(all(item["freshness"] == "fresh" for item in checked["recommendations"]))
        self.assertTrue(all(item["source_freshness"] == "recent" for item in checked["recommendations"]))
        result["recommendations"][2]["source_url"] = "https://unseen.example/x"
        with self.assertRaisesRegex(ValueError, "not present"):
            server.validate_recommendation_result(result, allowed, now=now)

    def test_stale_or_undated_trends_cannot_be_ranked_as_current(self):
        now = datetime(2026, 8, 31, 4, 0, tzinfo=timezone.utc)
        self.assertEqual(server.classify_verification_time("2026-08-30T12:00:00+08:00", now)[0], "fresh")
        self.assertEqual(server.classify_verification_time("2026-08-26T12:00:00+08:00", now)[0], "stale")
        self.assertEqual(server.classify_verification_time("2026-08-20T12:00:00+08:00", now)[0], "expired")
        with self.assertRaisesRegex(ValueError, "ISO 8601"):
            server.classify_verification_time("未核验", now)

    def test_old_source_cannot_be_freshened_by_a_new_verification_timestamp(self):
        now = datetime(2026, 8, 31, 4, 0, tzinfo=timezone.utc)
        result = {
            "analysis": {},
            "recommendations": [
                {"person": person, "source_url": f"https://example.com/{index}", "source_date": "2015-01-01", "verified_at": "2026-08-31T11:00:00+08:00"}
                for index, person in enumerate(("甲", "乙", "丙"), start=1)
            ],
        }
        allowed = {f"https://example.com/{index}" for index in range(1, 4)}
        with self.assertRaisesRegex(ValueError, "source is historical"):
            server.validate_recommendation_result(result, allowed, now=now)

    def test_unknown_source_date_cannot_enter_current_top_three(self):
        now = datetime(2026, 8, 31, 4, 0, tzinfo=timezone.utc)
        with self.assertRaisesRegex(ValueError, "source date"):
            server.classify_source_date("未核验", now)

    def test_extracts_output_text_and_search_sources(self):
        response = {
            "output": [
                {"type": "web_search_call", "action": {"sources": [
                    {"title": "来源", "url": "https://example.com/a"},
                    {"title": "重复", "url": "https://example.com/a"},
                    {"title": "不安全", "url": "http://example.com/b"},
                ]}},
                {"type": "message", "content": [{"type": "output_text", "text": "{\"ok\":true}"}]},
            ]
        }
        self.assertEqual(server.extract_output_text(response), '{"ok":true}')
        self.assertEqual(server.extract_search_sources(response), [{"title": "来源", "url": "https://example.com/a"}])


if __name__ == "__main__":
    unittest.main()
