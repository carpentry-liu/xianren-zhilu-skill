(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.XianrenCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const templates = [
    {
      id: "kobe",
      person: "科比",
      scene: "赛场回眸",
      tag: "竞技名场面",
      meme: "#凌晨四点训练梗",
      fit: "适合有运动道具、运动服，或者想用低机位拍出力量感。",
      difficulty: "好上手",
      color: "#f2b134",
      first: "先把球从身体正中移到右侧髋部，让肩线和球形成斜向力量线。",
      pose: "左脚向前半步，重心压在后腿；上身向镜头转约 25°，右肩略低，双手不要平均托球。",
      expression: "嘴角放松，下巴微收，视线越过镜头看向远处；不要刻意瞪眼。",
      camera: "机位放在胸口以下，轻微仰拍；用三分之二身构图，保留球与双脚站位。",
      sceneText: "深色运动服、无品牌篮球、木地板或看台通道；侧前方稍硬的光最能保留轮廓。",
      line: "动作少一点，力量线清楚一点。"
    },
    {
      id: "zhang",
      person: "张雪峰",
      scene: "讲台开麦",
      tag: "表达名场面",
      meme: "#专业选择先听结论",
      fit: "适合正面站姿、手部清楚，或者想拍一句话定住全场。",
      difficulty: "最省道具",
      color: "#e14d2a",
      first: "先让身体前倾一点，再用一只手把“结论”指向镜头。",
      pose: "双脚稳定站住，上身前倾约 10°；一手握笔或遥控器，另一手做单点强调，手势停在胸口到肩膀之间。",
      expression: "眉毛微抬，嘴型停在一句话的重音处；眼睛直看镜头，像在确认对方有没有听懂。",
      camera: "眼平中近景，镜头略低于视线；手势不能被画面边缘裁掉，背景只留一块干净板面。",
      sceneText: "深色上衣、白板或投影幕、一本资料；正面偏侧柔光，脸部必须清楚。",
      line: "先把结论说清楚，再解释为什么。"
    },
    {
      id: "god-of-gamblers",
      person: "周润发",
      scene: "港风赌神入场",
      tag: "电影感",
      meme: "#BGM一响全场让路",
      fit: "适合走廊、深色外套和回头动作，画面会更有电影感。",
      difficulty: "需要走位",
      color: "#27695c",
      first: "先把身体侧过去，不要正面站满画面；让回头发生在最后一秒。",
      pose: "一只脚先迈出，外套自然打开；肩膀保持低而稳，回头时只动颈部和眼睛。",
      expression: "表情压低，眼神从侧面扫回镜头；避免夸张笑容。",
      camera: "轻微长焦、腰部以上，镜头缓慢后退；让前景经过画面制造入场感。",
      sceneText: "深色大衣、暖色走廊、单侧轮廓光；道具最多保留一件。",
      line: "让镜头等你，不要追着镜头做动作。"
    },
    {
      id: "press-room",
      person: "发布会主角",
      scene: "一句定场",
      tag: "职场热梗",
      meme: "#先停两秒再开口",
      fit: "适合桌面、会议室或办公室，不需要明显角色装扮。",
      difficulty: "坐着也能拍",
      color: "#315f91",
      first: "先停两秒再开口，让抬眼和第一句话成为同一个动作。",
      pose: "坐姿保持背部离开椅背，一手压住桌面，一手轻握话筒或笔；肩线水平。",
      expression: "先看桌面，再抬眼看镜头；嘴角保持中性，重音结束后停一拍。",
      camera: "眼平半身，桌沿只占画面底部少量空间；背景保持轴线对称。",
      sceneText: "纯色背景、桌面、无品牌话筒或资料夹；均匀主光加很轻的轮廓光。",
      line: "先停顿，再把一句话说完整。"
    },
    {
      id: "ding-dance",
      person: "丁禹兮",
      scene: "正太扭腰挑战",
      tag: "抖音舞蹈梗",
      meme: "#正太扭腰挑战",
      fit: "适合全身能入镜、左右有活动空间，想拍简单但节奏明显的跟拍。",
      difficulty: "需要节奏",
      color: "#b94b75",
      verifiedOn: "2026-08-29",
      trendSource: "https://www.douyin.com/video/7640085352987893242",
      first: "先把肩膀固定住，只练左右提胯；动作小一点，节拍会更清楚。",
      pose: "双脚比肩略窄，脚跟随提胯轻轻抬起；胯部左右交替，肩膀尽量不跟着晃，双手只做简单对称摆动。",
      expression: "嘴角保持一点害羞感，眼睛偶尔离开镜头；不要每一拍都做表情。",
      camera: "眼平全身固定机位，脚和头都留出边缘；不要用广角贴得太近。",
      sceneText: "纯色墙或宿舍空地、轻便日常服；使用平台允许的原声，不在仓库打包音频。",
      line: "肩别抢戏，让提胯跟着节拍走。"
    },
    {
      id: "wang-cat",
      person: "王鹤棣",
      scene: "猫咪表情包四连拍",
      tag: "抖音表情梗",
      meme: "#猫咪表情包四连拍",
      fit: "适合脸部清楚的近景照片，不需要大场地，也不用复杂道具。",
      difficulty: "最容易复刻",
      color: "#d8892c",
      verifiedOn: "2026-08-29",
      trendSource: "https://www.douyin.com/user/MS4wLjABAAAABXKH7liti-leErCze90kmSasAohDa7hecZc2_hqHUVmLlbJov3fjQ0uuxXhfXXY8",
      first: "先固定同一个机位，连续做四个差异足够大的猫咪表情，不要移动相机。",
      pose: "肩膀朝正面，双手分别放在脸颊、头顶或下巴附近；四张都保持相同裁切，只改变手势和头部小角度。",
      expression: "依次做警觉、无辜、嫌弃、满足；每个表情先用眼睛变化，再加嘴角。",
      camera: "正面胸像或大头近景，机位与眼睛同高；锁定曝光和焦距，方便四格拼接。",
      sceneText: "干净背景、柔和正面光，可用猫耳发箍但不必堆道具；重点是四张节奏一致。",
      line: "机位不动，四个表情才像一套表情包。"
    },
    {
      id: "parker-card",
      person: "皮尔卡松",
      scene: "我要验牌转场",
      tag: "港片文艺复兴",
      meme: "#我要验牌转场",
      fit: "适合西装、桌面或走廊场景，用一个验牌手势就能形成反差。",
      difficulty: "需要表演感",
      color: "#755596",
      verifiedOn: "2026-08-29",
      trendSource: "https://www.douyin.com/shipin/7574246173041559590",
      first: "先练“手掌向上等验牌”的停顿，再接一个向前踏步的转场。",
      pose: "一手掌心向上停在胸前，另一手轻整理衣领；确认镜头抓到停顿后，向前踏一步完成服装或场景转场。",
      expression: "眉毛轻抬，先看手中的牌位，再抬眼看镜头；喜剧感来自认真，不要一直大笑。",
      camera: "前半段眼平半身，踏步时轻微拉远；转场前后保持人物中心位置一致。",
      sceneText: "深色西装或外套、桌面、普通纸牌道具；不用复刻侮辱性台词，保留验牌和鞋尖转场即可。",
      line: "越认真地做荒诞动作，反差越成立。"
    }
  ];

  const recommendationOrder = ["ding-dance", "wang-cat", "parker-card"];

  const formatShots = {
    photo: ["全身试站：先确认脚、肩、手的位置", "标志瞬间：动作到位后连拍三张", "半身补镜：只保留表情和核心手势"],
    video: ["起势 2 秒：保持自然状态", "转折 3 秒：完成回头、指向或抬眼", "定格 2 秒：停住动作并留出剪辑点"],
    edit: ["保留身份：锁定脸、肤色与身体比例", "只改场面：动作、服装类别、背景和光线", "检查细节：手、道具、文字与披露标签"]
  };

  function clean(value, limit) {
    return String(value || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit || 80);
  }

  function normalizeIntensity(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 2;
    return Math.max(1, Math.min(3, Math.round(number)));
  }

  function getTemplate(id) {
    return templates.find((item) => item.id === id) || templates[0];
  }

  function getRecommendations(snapshot) {
    const snapshotItems = snapshot && Array.isArray(snapshot.items) && snapshot.items.length >= 3
      ? snapshot.items.slice(0, 3)
      : recommendationOrder.map((templateId) => ({ template_id: templateId }));
    return snapshotItems.map((trend, index) => {
      const item = getTemplate(trend.template_id);
      return {
      rank: index + 1,
      id: item.id,
      person: trend.person || item.person,
      scene: trend.scene || item.scene,
      meme: trend.meme || item.meme,
      fit: trend.fit || item.fit,
      difficulty: trend.difficulty || item.difficulty,
      verifiedOn: trend.verified_on || item.verifiedOn,
      trendSource: trend.source_url || item.trendSource
      };
    });
  }

  function buildGuide(input) {
    const source = input || {};
    const template = getTemplate(source.templateId);
    const customTarget = clean(source.customTarget, 48);
    const format = Object.prototype.hasOwnProperty.call(formatShots, source.format) ? source.format : "photo";
    const intensity = normalizeIntensity(source.intensity);
    const target = customTarget || `${template.person}式${template.scene}`;
    const intensityText = ["轻量借鉴", "明显致敬", "戏剧化二创"][intensity - 1];
    const prompt = [
      "编辑用户上传的照片，保留人物本人的身份、面部特征、肤色和自然身体比例。",
      `画面采用“受 ${target} 启发”的${intensityText}表达，只借鉴动作、场景和镜头语言，不复制真人面孔或声音。`,
      `动作：${template.pose}`,
      `表情：${template.expression}`,
      `机位：${template.camera}`,
      `场景：${template.sceneText}`,
      "保持手部自然、道具结构正确、无品牌标识、无水印，并保留明显的二创语境。"
    ].join("\n");
    return {
      target,
      tag: template.tag,
      color: template.color,
      first: template.first,
      pose: template.pose,
      expression: template.expression,
      camera: template.camera,
      scene: template.sceneText,
      line: template.line,
      intensityText,
      shots: formatShots[format].slice(),
      prompt,
      disclosure: `动作与镜头语言受 ${target} 启发；画面人物为创作者本人，非本人影像或代言。`
    };
  }

  function validateMediaFile(file) {
    if (!file || typeof file.type !== "string") return { ok: false, kind: null, error: "请选择照片或视频文件。" };
    const kind = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : null;
    if (!kind) return { ok: false, kind: null, error: "支持 JPG、PNG、WebP、MP4、WebM 等照片或视频。" };
    const limit = kind === "image" ? 15 * 1024 * 1024 : 120 * 1024 * 1024;
    if (Number(file.size || 0) > limit) {
      return { ok: false, kind, error: kind === "image" ? "照片请控制在 15 MB 以内。" : "视频请控制在 120 MB 以内。" };
    }
    return { ok: true, kind, error: "" };
  }

  function buildVideoPrompt(guide, seconds) {
    const duration = [4, 8, 12].includes(Number(seconds)) ? Number(seconds) : 8;
    return [
      `生成一段 ${duration} 秒竖屏短视频，画面人物始终保持为用户上传素材中的本人。`,
      `场面受“${guide.target}”启发，只迁移动作、节奏、构图与氛围，不复制公众人物的脸、声音或身份。`,
      `动作：${guide.pose}`,
      `表情：${guide.expression}`,
      `镜头：${guide.camera}`,
      `场景：${guide.scene}`,
      `分镜：${guide.shots.join("；")}`,
      "自然运动、手部结构正确、无品牌标识、无水印、无虚假代言，结尾留出半秒定格。"
    ].join("\n");
  }

  return { templates, buildGuide, buildVideoPrompt, clean, normalizeIntensity, getTemplate, getRecommendations, validateMediaFile };
});
