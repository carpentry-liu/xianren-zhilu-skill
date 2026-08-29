from __future__ import annotations

import base64
import unittest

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


if __name__ == "__main__":
    unittest.main()
