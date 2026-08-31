"use strict";

const assert = require("node:assert/strict");
const core = require("../core.js");

assert.ok(core.templates.length >= 4);
assert.equal(new Set(core.templates.map((item) => item.id)).size, core.templates.length);
assert.deepEqual(core.getRecommendations(), [], "no media analysis means no recommendations");
const dynamicResult = {
  recommendations: [
    {
      person: "候选甲", scene: "定格回头", meme: "#本周回头挑战", match_reason: "画面里已经有侧身站姿和单一道具。", trend_reason: "本周仍有公开跟拍内容。", heat_label: "近 7 天有跟拍", difficulty: "好上手", risk_note: "使用无品牌道具并标注致敬。", first: "肩膀保持不动。", pose: "侧身站稳。", expression: "视线后移。", camera: "眼平半身。", scene_text: "保留原场景。", line: "最后一拍回头。", source_title: "公开来源甲", source_url: "https://example.com/a", source_date: "2026-08-29", verified_at: "2026-08-29 10:00"
    },
    {
      person: "候选乙", scene: "桌边停顿", meme: "#一句话定场", match_reason: "素材里桌面和正面机位清楚。", trend_reason: "近期出现新的模仿视频。", heat_label: "近 30 天活跃", difficulty: "坐着能拍", first: "抬眼前停两秒。", pose: "一手压桌。", expression: "表情中性。", camera: "正面中近景。", scene_text: "保留桌面。", line: "停顿后开口。", source_title: "公开来源乙", source_url: "https://example.com/b", source_date: "2026-08-28", verified_at: "2026-08-29 10:00"
    },
    {
      person: "候选丙", scene: "走廊入场", meme: "#入场节拍", match_reason: "视频关键帧显示有纵深和行走空间。", trend_reason: "近期教程仍在更新。", heat_label: "近期教程", difficulty: "需要走位", first: "先走再看镜头。", pose: "肩线保持稳定。", expression: "最后一拍抬眼。", camera: "镜头缓慢后退。", scene_text: "利用走廊纵深。", line: "动作比镜头慢半拍。", source_title: "公开来源丙", source_url: "https://example.com/c", source_date: "2026-08-27", verified_at: "2026-08-29 10:00"
    }
  ]
};
const recommendations = core.getRecommendations(dynamicResult);
assert.equal(recommendations.length, 3);
assert.deepEqual(recommendations.map((item) => item.rank), [1, 2, 3]);
assert.ok(recommendations.every((item) => item.meme.startsWith("#") && item.fit && item.difficulty));
assert.match(recommendations[0].riskNote, /品牌道具/);
assert.ok(recommendations.every((item) => item.trendSource.startsWith("https://") && item.verifiedOn.includes("2026-08-29")));

const dynamicGuide = core.buildGuide({ template: recommendations[0], format: "video", intensity: 2 });
assert.match(dynamicGuide.target, /候选甲/);
assert.equal(dynamicGuide.first, "肩膀保持不动。");
assert.match(dynamicGuide.scene, /保留原场景/);

const concepts = core.buildConceptOptions(recommendations[0]);
assert.equal(concepts.length, 3);
assert.equal(new Set(concepts.map((item) => item.id)).size, 3);
assert.ok(concepts.every((item) => item.hook && item.setting && item.duration && item.performance && item.footage && item.difficulty && item.rationale));
assert.ok(concepts.every((item) => item.risk));
const conceptGuide = core.buildGuide({ template: recommendations[0], concept: concepts[1], format: "video", intensity: 2 });
assert.equal(conceptGuide.conceptTitle, "一句话反差版");
assert.deepEqual(conceptGuide.shots, concepts[1].shots);
assert.match(conceptGuide.expression, /先保持自然表情/);
const customConcept = core.buildCustomConcept("在办公室门口先路过，再回头说一句");
assert.equal(customConcept.id, "custom");
assert.match(customConcept.shots[1], /办公室门口/);
const photoConcepts = core.buildConceptOptions(recommendations[0], { motion: "只有一张静态照片，无法判断说话节奏" });
assert.deepEqual(photoConcepts.map((item) => item.id), ["faithful", "silent-expression", "photo-motion"]);
const movementConcepts = core.buildConceptOptions(recommendations[0], { pose: "全身行走，走廊有纵深" });
assert.deepEqual(movementConcepts.map((item) => item.id), ["faithful", "cinematic", "contrast"]);

const zhang = core.buildGuide({ templateId: "zhang", format: "video", intensity: 3 });
assert.match(zhang.target, /张雪峰/);
assert.equal(zhang.shots.length, 3);
assert.match(zhang.shots[0], /2 秒/);
assert.match(zhang.prompt, /保留人物本人的身份/);
assert.match(zhang.prompt, /不复制真人面孔或声音/);

const custom = core.buildGuide({ templateId: "kobe", customTarget: "  自定义\n热梗  ", format: "edit", intensity: 99 });
assert.equal(custom.target, "自定义 热梗");
assert.equal(custom.intensityText, "戏剧化二创");
assert.match(custom.disclosure, /非本人影像或代言/);
assert.match(custom.shots[0], /保留身份/);

assert.equal(core.normalizeIntensity("nope"), 2);
assert.equal(core.normalizeIntensity(0), 1);
assert.equal(core.getTemplate("missing").id, "kobe");

assert.deepEqual(core.validateMediaFile({ type: "video/mp4", size: 20_000_000 }).kind, "video");
assert.equal(core.validateMediaFile({ type: "text/plain", size: 2 }).ok, false);
assert.match(core.validateMediaFile({ type: "video/mp4", size: 121 * 1024 * 1024 }).error, /120 MB/);
const videoPrompt = core.buildVideoPrompt(zhang, 8);
assert.match(videoPrompt, /8 秒竖屏短视频/);
assert.match(videoPrompt, /不复制公众人物的脸、声音或身份/);

const freshnessNow = "2026-08-31T12:00:00+08:00";
assert.deepEqual(core.assessTrendFreshness("2026-08-30T12:00:00+08:00", freshnessNow).level, "fresh");
assert.equal(core.assessTrendFreshness("2026-08-27T12:00:00+08:00", freshnessNow).rankable, false);
assert.equal(core.assessTrendFreshness("2026-08-20T12:00:00+08:00", freshnessNow).level, "expired");
assert.equal(core.assessTrendFreshness("未核验", freshnessNow).rankable, false);

console.log("OK: dynamic-only recommendations, manual guides, media validation, and identity boundary");
