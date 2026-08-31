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
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent
JOB_ID = re.compile(r"^[A-Za-z0-9_-]{1,160}$")
IMAGE_DATA_URL = re.compile(r"^data:(image/(?:jpeg|png|webp));base64,(.+)$", re.DOTALL)
MAX_ANALYSIS_FRAMES = 8


RECOMMENDATION_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "analysis": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "framing": {"type": "string"},
                "pose": {"type": "string"},
                "action": {"type": "string"},
                "clothing": {"type": "string"},
                "props": {"type": "string"},
                "setting": {"type": "string"},
                "expression": {"type": "string"},
                "motion": {"type": "string"},
                "summary": {"type": "string"},
                "limitations": {"type": "string"},
            },
            "required": ["framing", "pose", "action", "clothing", "props", "setting", "expression", "motion", "summary", "limitations"],
        },
        "recommendations": {
            "type": "array",
            "minItems": 3,
            "maxItems": 3,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "person": {"type": "string"},
                    "scene": {"type": "string"},
                    "meme": {"type": "string"},
                    "match_reason": {"type": "string"},
                    "trend_reason": {"type": "string"},
                    "heat_label": {"type": "string"},
                    "difficulty": {"type": "string"},
                    "risk_note": {"type": "string"},
                    "first": {"type": "string"},
                    "pose": {"type": "string"},
                    "expression": {"type": "string"},
                    "camera": {"type": "string"},
                    "scene_text": {"type": "string"},
                    "line": {"type": "string"},
                    "source_title": {"type": "string"},
                    "source_url": {"type": "string"},
                    "source_date": {"type": "string"},
                    "verified_at": {"type": "string"},
                },
                "required": ["person", "scene", "meme", "match_reason", "trend_reason", "heat_label", "difficulty", "risk_note", "first", "pose", "expression", "camera", "scene_text", "line", "source_title", "source_url", "source_date", "verified_at"],
            },
        },
    },
    "required": ["analysis", "recommendations"],
}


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


def decode_frames(values: object) -> list[str]:
    if not isinstance(values, list) or not 1 <= len(values) <= MAX_ANALYSIS_FRAMES:
        raise ValueError(f"frames must contain 1 to {MAX_ANALYSIS_FRAMES} images")
    frames: list[str] = []
    total_bytes = 0
    for value in values:
        decoded = decode_reference(value if isinstance(value, str) else None)
        if not decoded:
            raise ValueError("each analysis frame must be an image data URL")
        total_bytes += len(decoded[1])
        if total_bytes > 12 * 1024 * 1024:
            raise ValueError("analysis frames must total 12 MB or less")
        frames.append(value)
    return frames


def build_analysis_payload(frames: list[str], media_kind: str, model: str, now: datetime | None = None) -> dict:
    verified_at = (now or datetime.now(timezone.utc)).astimezone().isoformat(timespec="minutes")
    media_description = {
        "image": "一张照片",
        "video": "一个视频的按时间排序代表帧",
        "mixed": "同一人物的一组照片与视频代表帧",
    }.get(media_kind, "一组视觉素材")
    prompt = f"""你是短视频策划与实时热点研究员。今天的核验时间是 {verified_at}。

先综合分析用户上传的{media_description}。跨画面寻找反复出现的证据，不要让单个模糊帧压过清晰的正脸、侧脸或全身画面。只描述真实可见的面部表情与张力、视线、嘴部状态、头部角度、发型/眼镜/胡须等造型、构图、姿态、动作、服装类别、道具、环境和运动节奏。不要识别或猜测上传者是谁，也不要做生物特征比对；人物候选必须表述为“适合演绎某人的某种状态”，不能断言上传者就是或长得像某人。

完成画面分析后，必须使用网页搜索查找中国大陆近期仍有传播或跟拍价值的人物热梗/名场面。优先最近 30 天的抖音公开页，也可用微博、哔哩哔哩、小红书公开页或可靠资讯交叉验证。不要从预设人物名单里抽签；只有素材条件和实时证据都成立时才推荐。按以下权重排序：面部神态与可见造型 45%，表达节奏/姿态/场景 15%，近期热度证据 25%，普通人可复刻与安全性 15%。

返回恰好 3 个不同人物或热梗角色。每个候选必须说明：为什么适合这份素材、为什么现在值得跟、拍摄难度、可预见的安全/误认/版权风险与降低风险的方法、第一步动作、动作/表情/镜头/场景方案，以及本次搜索实际使用的来源标题、完整 HTTPS URL、来源日期和核验时间。source_url/source_date 必须指向最近 30 天的传播、跟拍、教程、话题活动或可靠报道证据，并来自本次检索，不可编造；多年前的原始名场面只能作为背景，必须另找近期传播证据作为 source_url，无法核验来源日期的候选不能进入前三。避免危险挑战、换脸、克隆声音、虚假代言与冒充；方案只借鉴公开场面的动作和镜头语言，并保留上传者本人身份。"""
    content = [{"type": "input_text", "text": prompt}]
    content.extend({"type": "input_image", "image_url": frame, "detail": "high"} for frame in frames)
    return {
        "model": model,
        "store": False,
        "tools": [{"type": "web_search", "search_context_size": "medium"}],
        "include": ["web_search_call.action.sources"],
        "input": [{"role": "user", "content": content}],
        "text": {
            "format": {
                "type": "json_schema",
                "name": "xianren_dynamic_recommendations",
                "strict": True,
                "schema": RECOMMENDATION_SCHEMA,
            }
        },
    }


def extract_output_text(response: dict) -> str:
    if isinstance(response.get("output_text"), str):
        return response["output_text"]
    for item in response.get("output", []):
        if item.get("type") != "message":
            continue
        for part in item.get("content", []):
            if part.get("type") == "output_text" and isinstance(part.get("text"), str):
                return part["text"]
    raise ValueError("analysis response did not contain output text")


def extract_search_sources(response: dict) -> list[dict[str, str]]:
    sources: list[dict[str, str]] = []
    seen: set[str] = set()
    for item in response.get("output", []):
        if item.get("type") != "web_search_call":
            continue
        for source in item.get("action", {}).get("sources", []):
            url = str(source.get("url", ""))
            parsed = urllib.parse.urlparse(url)
            if parsed.scheme != "https" or not parsed.netloc or url in seen:
                continue
            seen.add(url)
            sources.append({"title": str(source.get("title", "网页搜索来源"))[:160], "url": url})
    return sources[:24]


def canonical_source_url(value: str) -> str:
    parsed = urllib.parse.urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc:
        return ""
    return urllib.parse.urlunparse((parsed.scheme, parsed.netloc.lower(), parsed.path.rstrip("/") or "/", "", "", ""))


def classify_verification_time(value: object, now: datetime | None = None) -> tuple[str, float]:
    text = str(value or "").strip().replace("Z", "+00:00")
    try:
        checked = datetime.fromisoformat(text)
    except ValueError as error:
        raise ValueError("each recommendation must contain an ISO 8601 verification time") from error
    if checked.tzinfo is None:
        raise ValueError("verification time must include a timezone")
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    age = current.astimezone(timezone.utc) - checked.astimezone(timezone.utc)
    if age < -timedelta(minutes=15):
        raise ValueError("verification time cannot be in the future")
    age_hours = max(0.0, age.total_seconds() / 3600)
    if age <= timedelta(hours=72):
        return "fresh", age_hours
    if age <= timedelta(days=7):
        return "stale", age_hours
    return "expired", age_hours


def classify_source_date(value: object, now: datetime | None = None) -> tuple[str, int]:
    text = str(value or "").strip()
    try:
        published = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError as error:
        raise ValueError("each ranked recommendation must contain a verifiable ISO 8601 source date") from error
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    age_days = (current.astimezone(timezone.utc).date() - published.date()).days
    if age_days < -1:
        raise ValueError("source date cannot be in the future")
    if age_days <= 30:
        return "recent", max(0, age_days)
    return "historical", age_days


def validate_recommendation_result(result: object, allowed_urls: set[str] | None = None, now: datetime | None = None) -> dict:
    if not isinstance(result, dict) or not isinstance(result.get("analysis"), dict):
        raise ValueError("analysis result has an invalid shape")
    recommendations = result.get("recommendations")
    if not isinstance(recommendations, list) or len(recommendations) != 3:
        raise ValueError("analysis must return exactly three recommendations")
    names: set[str] = set()
    for index, recommendation in enumerate(recommendations):
        if not isinstance(recommendation, dict):
            raise ValueError("recommendation must be an object")
        person = str(recommendation.get("person", "")).strip()
        if not person or person in names:
            raise ValueError("recommendations must contain three different people")
        names.add(person)
        url = str(recommendation.get("source_url", ""))
        canonical = canonical_source_url(url)
        if not canonical:
            raise ValueError("each recommendation must contain a valid HTTPS source")
        if allowed_urls is not None and canonical not in allowed_urls:
            raise ValueError("recommendation source was not present in this search response")
        freshness, age_hours = classify_verification_time(recommendation.get("verified_at"), now)
        if freshness != "fresh":
            raise ValueError("recommendation trend evidence is stale; run a new search instead of ranking cached results")
        source_freshness, source_age_days = classify_source_date(recommendation.get("source_date"), now)
        if source_freshness != "recent":
            raise ValueError("recommendation source is historical; use a recent propagation source before ranking it as current")
        recommendation["rank"] = index + 1
        recommendation["id"] = f"dynamic-{index + 1}"
        recommendation["freshness"] = freshness
        recommendation["verification_age_hours"] = round(age_hours, 2)
        recommendation["source_freshness"] = source_freshness
        recommendation["source_age_days"] = source_age_days
    return result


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
    server_version = "XianrenLocal/2.0"

    @property
    def openai_api_base(self) -> str:
        return os.environ.get("OPENAI_API_BASE", "https://api.openai.com/v1").rstrip("/")

    @property
    def video_api_base(self) -> str:
        return os.environ.get("VIDEO_API_BASE", self.openai_api_base).rstrip("/")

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

    def upstream(self, method: str, path: str, data: bytes | None = None, content_type: str | None = None, base_url: str | None = None):
        if not self.api_key:
            raise RuntimeError("未配置 OPENAI_API_KEY；请在本机环境变量中设置后重启 server.py。")
        headers = {"Authorization": f"Bearer {self.api_key}", "Accept": "application/json"}
        if content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(f"{base_url or self.video_api_base}{path}", data=data, headers=headers, method=method)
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
        if self.path == "/api/recommendations":
            self.handle_recommendations()
            return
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

    def handle_recommendations(self) -> None:
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 2 or length > 18 * 1024 * 1024:
                raise ValueError("analysis request must be between 2 bytes and 18 MB")
            payload = json.loads(self.rfile.read(length))
            media_kind = str(payload.get("media_kind", "image"))
            if media_kind not in {"image", "video", "mixed"}:
                raise ValueError("media_kind must be image, video, or mixed")
            frames = decode_frames(payload.get("frames"))
            request_payload = build_analysis_payload(
                frames,
                media_kind,
                os.environ.get("ANALYSIS_MODEL", "gpt-5.4-mini"),
            )
            body = json.dumps(request_payload, ensure_ascii=False).encode("utf-8")
            with self.upstream("POST", "/responses", body, "application/json", self.openai_api_base) as response:
                upstream_result = json.load(response)
            parsed = json.loads(extract_output_text(upstream_result))
            search_sources = extract_search_sources(upstream_result)
            allowed_urls = {canonical_source_url(source["url"]) for source in search_sources}
            result = validate_recommendation_result(parsed, allowed_urls)
            result["search_sources"] = search_sources
            result["model"] = upstream_result.get("model", request_payload["model"])
            self.json_response(200, result)
        except (ValueError, json.JSONDecodeError) as error:
            self.json_response(400, {"error": str(error)})
        except (RuntimeError, urllib.error.URLError, urllib.error.HTTPError) as error:
            self.handle_upstream_error(error)

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/api/health":
            self.json_response(200, {
                "configured": bool(self.api_key),
                "analysis_model": os.environ.get("ANALYSIS_MODEL", "gpt-5.4-mini"),
                "video_model": os.environ.get("VIDEO_MODEL", "sora-2"),
                "api_base": self.openai_api_base,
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
    print("素材分析与视频服务：" + ("已配置" if os.environ.get("OPENAI_API_KEY") else "未配置 OPENAI_API_KEY（只提供本地预览，不会伪造分析结果）"))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
