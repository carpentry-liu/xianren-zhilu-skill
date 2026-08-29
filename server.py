#!/usr/bin/env python3
"""Serve the local app and proxy video generation without exposing API keys."""

from __future__ import annotations

import argparse
import base64
import binascii
import functools
import json
import os
import re
import urllib.error
import urllib.request
import uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent
JOB_ID = re.compile(r"^[A-Za-z0-9_-]{1,160}$")
IMAGE_DATA_URL = re.compile(r"^data:(image/(?:jpeg|png|webp));base64,(.+)$", re.DOTALL)


def decode_reference(data_url: str | None) -> tuple[str, bytes] | None:
    if not data_url:
        return None
    match = IMAGE_DATA_URL.fullmatch(data_url)
    if not match:
        raise ValueError("reference_data_url must be a base64 JPEG, PNG, or WebP image")
    try:
        content = base64.b64decode(match.group(2), validate=True)
    except (binascii.Error, ValueError) as error:
        raise ValueError("reference_data_url contains invalid base64") from error
    if not content or len(content) > 6 * 1024 * 1024:
        raise ValueError("reference image must be between 1 byte and 6 MB")
    return match.group(1), content


def build_multipart(fields: dict[str, str], reference: tuple[str, bytes] | None) -> tuple[str, bytes]:
    boundary = f"----xianren-{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for name, value in fields.items():
        chunks.extend([
            f"--{boundary}\r\n".encode(),
            f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode(),
            str(value).encode("utf-8"),
            b"\r\n",
        ])
    if reference:
        mime_type, content = reference
        extension = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[mime_type]
        chunks.extend([
            f"--{boundary}\r\n".encode(),
            f'Content-Disposition: form-data; name="input_reference"; filename="reference.{extension}"\r\n'.encode(),
            f"Content-Type: {mime_type}\r\n\r\n".encode(),
            content,
            b"\r\n",
        ])
    chunks.append(f"--{boundary}--\r\n".encode())
    return f"multipart/form-data; boundary={boundary}", b"".join(chunks)


class XianrenHandler(SimpleHTTPRequestHandler):
    server_version = "XianrenLocal/1.0"

    @property
    def api_base(self) -> str:
        return os.environ.get("VIDEO_API_BASE", "https://api.openai.com/v1").rstrip("/")

    @property
    def api_key(self) -> str:
        return os.environ.get("OPENAI_API_KEY", "")

    def json_response(self, status: int, payload: dict) -> None:
        content = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def upstream(self, method: str, path: str, data: bytes | None = None, content_type: str | None = None):
        if not self.api_key:
            raise RuntimeError("未配置 OPENAI_API_KEY；请在本机环境变量中设置后重启 server.py。")
        headers = {"Authorization": f"Bearer {self.api_key}", "Accept": "application/json"}
        if content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(f"{self.api_base}{path}", data=data, headers=headers, method=method)
        return urllib.request.urlopen(request, timeout=120)

    def handle_upstream_error(self, error: Exception) -> None:
        if isinstance(error, urllib.error.HTTPError):
            try:
                payload = json.loads(error.read().decode("utf-8", errors="replace"))
                message = payload.get("error", {}).get("message") or payload.get("error") or str(error)
            except (json.JSONDecodeError, AttributeError):
                message = str(error)
            self.json_response(error.code, {"error": message})
        else:
            self.json_response(503, {"error": str(error)})

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/api/video-jobs":
            self.json_response(404, {"error": "API route not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 2 or length > 9 * 1024 * 1024:
                raise ValueError("request body must be between 2 bytes and 9 MB")
            payload = json.loads(self.rfile.read(length))
            prompt = str(payload.get("prompt", "")).strip()
            if not 1 <= len(prompt) <= 32000:
                raise ValueError("prompt must contain 1 to 32000 characters")
            seconds = str(payload.get("seconds", 8))
            if seconds not in {"4", "8", "12"}:
                raise ValueError("seconds must be 4, 8, or 12")
            reference = decode_reference(payload.get("reference_data_url"))
            content_type, body = build_multipart(
                {
                    "model": os.environ.get("VIDEO_MODEL", "sora-2"),
                    "prompt": prompt,
                    "seconds": seconds,
                    "size": "720x1280",
                },
                reference,
            )
            with self.upstream("POST", "/videos", body, content_type) as response:
                result = json.load(response)
            self.json_response(202, result)
        except (ValueError, json.JSONDecodeError) as error:
            self.json_response(400, {"error": str(error)})
        except (RuntimeError, urllib.error.URLError, urllib.error.HTTPError) as error:
            self.handle_upstream_error(error)

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/api/health":
            self.json_response(200, {
                "configured": bool(self.api_key),
                "model": os.environ.get("VIDEO_MODEL", "sora-2"),
                "api_base": self.api_base,
            })
            return
        match = re.fullmatch(r"/api/video-jobs/([^/]+)(/content)?", self.path)
        if not match:
            super().do_GET()
            return
        job_id, content_suffix = match.groups()
        if not JOB_ID.fullmatch(job_id):
            self.json_response(400, {"error": "invalid video job id"})
            return
        try:
            path = f"/videos/{job_id}{'/content' if content_suffix else ''}"
            with self.upstream("GET", path) as response:
                body = response.read()
                content_type = response.headers.get("Content-Type", "video/mp4" if content_suffix else "application/json")
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            if content_suffix:
                self.send_header("Content-Disposition", f'inline; filename="{job_id}.mp4"')
            self.end_headers()
            self.wfile.write(body)
        except (RuntimeError, urllib.error.URLError, urllib.error.HTTPError) as error:
            self.handle_upstream_error(error)


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve Xianren Zhilu with a local video-generation proxy.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    handler = functools.partial(XianrenHandler, directory=str(ROOT))
    server = ThreadingHTTPServer((args.host, args.port), handler)
    print(f"仙人指路已启动：http://{args.host}:{args.port}/")
    print("视频生成服务：" + ("已配置" if os.environ.get("OPENAI_API_KEY") else "未配置 OPENAI_API_KEY（仍可预览与生成分镜）"))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
