"use strict";

const assert = require("node:assert/strict");
const core = require("../core.js");

assert.ok(core.templates.length >= 7);
assert.equal(new Set(core.templates.map((item) => item.id)).size, core.templates.length);
const recommendations = core.getRecommendations();
assert.equal(recommendations.length, 3);
assert.deepEqual(recommendations.map((item) => item.rank), [1, 2, 3]);
assert.ok(recommendations.every((item) => item.meme.startsWith("#") && item.fit && item.difficulty));
assert.ok(recommendations.every((item) => item.trendSource.startsWith("https://www.douyin.com/") && item.verifiedOn === "2026-08-29"));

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

console.log("OK: guide templates, formats, identity boundary, and input normalization");
