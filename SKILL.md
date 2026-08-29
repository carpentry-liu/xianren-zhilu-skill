---
name: xianren-zhilu
description: 综合分析用户上传的一张或多张照片、视频中的面部神态、造型、表达节奏和场景，联网寻找当前有热度的 3 条人物演绎路线；用户确认后生成可直接用于抖音、剪映创作的竖屏分镜图片与拍摄指导。不用于身份识别、欺骗性换脸、声音克隆或冒充。
---

# 仙人指路

Help the user recreate the recognizable **scene language** of a public figure, meme, or character while keeping the user visibly themselves.

## Start from the request

Use every supplied photo and video that the user places in the same material group. When the user says the files show the same person, combine their evidence instead of ranking each file independently. For video, inspect representative moments rather than judging from one frame. Prefer clear frontal and side views, then note repeated expression beats, hair and styling, speaking rhythm, stance, gesture, movement, and setting. Mention contradictions or low-quality frames instead of letting one blurry frame dominate. Ask only for a missing detail that materially changes the plan. If the user has not uploaded media, explain that personalized ranking requires media and say which views would make analysis possible.

Do not claim to see body position, lighting, clothing, or background details that are not visible. Separate observations about the uploaded photo from proposed changes.

If the user supplies media but no target, use this order and do not collapse the steps:

1. Build one cross-material evidence summary. Describe only visible facial expression and tension, gaze, mouth state, head angle, hair/eyewear/facial-hair styling, framing, pose, action, clothing category, props, setting, and motion rhythm.
2. Search current public trend sources for recognizable, safe, reproducible scene routes.
3. Rank the intersection: facial expression and visible styling 45%, delivery/pose/scene fit 15%, current heat 25%, reproducibility and safety 15%.
4. Recommend **exactly three distinct people** before building the full route. For each give the scene hook, visible match reason, current-heat reason, difficulty, source link, and verification time.
5. Ask the user to confirm by replying with `1`, `2`, `3`, or an exact candidate name. Stop before scripts, prompts, image generation, or video generation until they confirm.

Never choose the three from a fixed character catalog or present a cached list as if it were personalized analysis. Facial evidence means observable performance and styling—not identifying the uploaded person, biometric comparison, or asserting that they are or look like a named person. Phrase results as “适合演绎 `<人物>` 的某种状态” or “`<人物>` 式场面”. Do not rank from assumed gender, ethnicity, age, disability, or other sensitive traits. If the user already names a target, skip the recommendation gate but still analyze the media before giving corrections.

When the user asks for current, latest, trending, or Douyin recommendations—or supplies media without a target—browse the internet during that request before choosing the three people. Prefer direct Douyin pages, then corroborating Weibo, Bilibili, Xiaohongshu, or reliable reporting. Show verification time and links. If browsing is unavailable, say that current heat cannot be ranked; offer media observations or let the user name a target, but **do not substitute fixed names**. [`data/trends.json`](data/trends.json) is a dated development fixture, never a personalized fallback. Read [references/trend-radar.md](references/trend-radar.md) for discovery queries, ranking, and repository refresh rules.

## After the user confirms

1. Name the concept as “受 `<目标>` 启发” or “`<目标>` 式场面”, not as the real person.
2. Compare the source photo with the intended scene and choose the three changes with the largest visual impact.
3. Give physical cues that can be performed immediately: feet, torso, shoulders, hands, chin, gaze, and facial tension.
4. Specify camera height, angle, crop, light direction, background, and one or two useful props.
5. Create a three-shot storyboard: opening context, recognizable expression/action beat, and closing reaction. Keep an easier fallback for users who cannot reproduce the full pose.
6. When image generation is available, generate **three separate 9:16 storyboard images** plus one contact-sheet overview. Preserve the uploaded person's identity and transfer only expression direction, styling category, staging, camera, and atmosphere. Do not stop at text prompts when the image tool is available.
7. Deliver the images in numbered order with duration, action, dialogue/subtitle cue, camera movement, and a copy-ready prompt for later regeneration. Read [references/storyboard-delivery.md](references/storyboard-delivery.md) before generating or packaging storyboard images.

When the user wants an AI-generated video, first finish the confirmed route and then build a video prompt that preserves the uploaded person's identity while transferring only staging, motion rhythm, camera, and atmosphere. Use an available video-generation capability when one exists. In this repository, prefer the local [`server.py`](server.py) adapter so API keys stay in environment variables. If no video service is configured, provide the prompt and setup command; do not claim a video was generated.

Lead with a short “先做这一件事” instruction. Prefer observable directions such as “右肩向镜头转约 20°” over abstract directions such as “更有气场”. Read [references/shot-language.md](references/shot-language.md) when detailed photo, video, or prompt wording is needed.

## Response before confirmation

- **素材组观察** — shared evidence across all supplied media and any important differences.
- **01 / 02 / 03** — exactly three candidates with scene hook, expression/styling match, heat evidence, difficulty, source, and verification time.
- **请确认** — ask for `1`, `2`, `3`, or the candidate name, then stop.

## Response after confirmation

- **先做这一件事** — the highest-impact correction.
- **动作 / 表情 / 镜头 / 场景** — short, executable cues.
- **三镜分镜图片** — three separate numbered 9:16 images and one overview sheet when generation is available.
- **剪映交接表** — filename, suggested duration, subtitle/dialogue cue, transition, and sound cue.
- **复制提示词** — one prompt per shot for later regeneration.
- **发布说明** — recommend labeling public-figure homages as parody, tribute, or inspired-by.

Keep the answer compact when the user is already shooting. Expand only for production planning.

## Identity and safety boundary

For a real person, transfer pose, styling categories, scene composition, color, and delivery rhythm—not biometric likeness or a cloned voice. Preserve the uploaded person's identity in edit prompts. Do not help create fake evidence, endorsements, news, intimate imagery, fraud, or targeted humiliation. Redirect exact face/voice impersonation toward an obviously transformative homage using the user's own face and a disclosure label.

Treat an uploaded image as private working material. Do not save, publish, or send it elsewhere without explicit authorization. Read [references/safety-and-likeness.md](references/safety-and-likeness.md) when the request involves real people, minors, sensitive contexts, or public distribution.
