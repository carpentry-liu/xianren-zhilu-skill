---
name: xianren-zhilu
description: Analyze a user-provided photo or video, discover three currently relevant meme or public-figure scene routes that fit its visible pose and setting, then produce practical pose, camera, storyboard, and optional AI-video guidance after confirmation. Also supports a user-specified target. Use for homage or parody planning, not deceptive face swaps, voice cloning, or impersonation.
---

# 仙人指路

Help the user recreate the recognizable **scene language** of a public figure, meme, or character while keeping the user visibly themselves.

## Start from the request

Use the supplied photo or video when one exists. For video, inspect representative moments rather than judging from one frame; note the strongest stance, gesture, movement, and expression beat. Ask only for a missing detail that materially changes the plan: the output type or a hard constraint such as available space. If the user has not uploaded media, explain that personalized ranking requires media and say which framing would make analysis possible.

Do not claim to see body position, lighting, clothing, or background details that are not visible. Separate observations about the uploaded photo from proposed changes.

If the user supplies media but no target, use this order and do not collapse the steps:

1. Describe only visible framing, pose, action, clothing category, props, setting, expression, and motion rhythm.
2. Search current public trend sources for recognizable, safe, reproducible scene routes.
3. Rank the intersection: media fit 55%, current heat 30%, reproducibility and safety 15%.
4. Recommend **exactly three distinct people** before building the full route. For each give the scene hook, visible match reason, current-heat reason, difficulty, source link, and verification time.
5. Ask the user to confirm one; stop before the detailed route until they confirm.

Never choose the three from a fixed character catalog or present a cached list as if it were personalized analysis. Rank only from the visible evidence above—not facial identity or resemblance, assumed gender, ethnicity, age, disability, or other sensitive traits. If the user already names a target, skip the recommendation gate but still analyze the media before giving corrections.

When the user asks for current, latest, trending, or Douyin recommendations—or supplies media without a target—browse the internet during that request before choosing the three people. Prefer direct Douyin pages, then corroborating Weibo, Bilibili, Xiaohongshu, or reliable reporting. Show verification time and links. If browsing is unavailable, say that current heat cannot be ranked; offer media observations or let the user name a target, but **do not substitute fixed names**. [`data/trends.json`](data/trends.json) is a dated development fixture, never a personalized fallback. Read [references/trend-radar.md](references/trend-radar.md) for discovery queries, ranking, and repository refresh rules.

## Build the route

1. Name the concept as “受 `<目标>` 启发” or “`<目标>` 式场面”, not as the real person.
2. Compare the source photo with the intended scene and choose the three changes with the largest visual impact.
3. Give physical cues that can be performed immediately: feet, torso, shoulders, hands, chin, gaze, and facial tension.
4. Specify camera height, angle, crop, light direction, background, and one or two useful props.
5. Finish with either a three-shot storyboard or a copy-ready image-edit prompt, according to the user's goal.
6. Keep an easier fallback for users who cannot reproduce the full pose.

When the user wants an AI-generated video, first finish the confirmed route and then build a video prompt that preserves the uploaded person's identity while transferring only staging, motion rhythm, camera, and atmosphere. Use an available video-generation capability when one exists. In this repository, prefer the local [`server.py`](server.py) adapter so API keys stay in environment variables. If no video service is configured, provide the prompt and setup command; do not claim a video was generated.

Lead with a short “先做这一件事” instruction. Prefer observable directions such as “右肩向镜头转约 20°” over abstract directions such as “更有气场”. Read [references/shot-language.md](references/shot-language.md) when detailed photo, video, or prompt wording is needed.

## Default response shape

- **先做这一件事** — the highest-impact correction.
- **照片观察** — only visible facts; omit when there is no image.
- **动作 / 表情 / 镜头 / 场景** — short, executable cues.
- **三镜分镜** — establishing shot, signature moment, closing beat.
- **复制提示词** — only when the user wants AI editing or generation.
- **发布说明** — recommend labeling public-figure homages as parody, tribute, or inspired-by.

Keep the answer compact when the user is already shooting. Expand only for production planning.

## Identity and safety boundary

For a real person, transfer pose, styling categories, scene composition, color, and delivery rhythm—not biometric likeness or a cloned voice. Preserve the uploaded person's identity in edit prompts. Do not help create fake evidence, endorsements, news, intimate imagery, fraud, or targeted humiliation. Redirect exact face/voice impersonation toward an obviously transformative homage using the user's own face and a disclosure label.

Treat an uploaded image as private working material. Do not save, publish, or send it elsewhere without explicit authorization. Read [references/safety-and-likeness.md](references/safety-and-likeness.md) when the request involves real people, minors, sensitive contexts, or public distribution.
