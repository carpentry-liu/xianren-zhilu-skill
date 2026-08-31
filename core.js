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
    }
  ];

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

  function normalizeRecommendation(value, index) {
    const item = value || {};
    const colors = ["#e14d2a", "#27695c", "#315f91"];
    return {
      rank: index + 1,
      id: clean(item.id, 48) || `dynamic-${index + 1}`,
      person: clean(item.person, 48),
      scene: clean(item.scene, 80),
      tag: clean(item.heat_label, 40) || "实时热梗候选",
      meme: clean(item.meme, 80),
      fit: clean(item.match_reason, 220),
      trendReason: clean(item.trend_reason, 220),
      difficulty: clean(item.difficulty, 40) || "待评估",
      riskNote: clean(item.risk_note, 180) || "发布时标注致敬/二创，避免被误认成本人。",
      heatLabel: clean(item.heat_label, 40) || "实时检索",
      sourceTitle: clean(item.source_title, 140) || "本次搜索来源",
      sourceDate: clean(item.source_date, 32) || "未核验",
      verifiedOn: clean(item.verified_at, 48),
      trendSource: /^https:\/\//.test(String(item.source_url || "")) ? String(item.source_url) : "",
      first: clean(item.first, 220),
      pose: clean(item.pose, 500),
      expression: clean(item.expression, 320),
      camera: clean(item.camera, 320),
      sceneText: clean(item.scene_text, 320),
      line: clean(item.line, 160),
      color: colors[index % colors.length]
    };
  }

  function getRecommendations(analysisResult) {
    if (!analysisResult || !Array.isArray(analysisResult.recommendations)) return [];
    return analysisResult.recommendations.slice(0, 3).map(normalizeRecommendation).filter((item) => item.person && item.scene);
  }

  function assessTrendFreshness(verifiedAt, nowValue) {
    const verifiedTime = Date.parse(String(verifiedAt || ""));
    const nowTime = nowValue === undefined ? Date.now() : Date.parse(String(nowValue));
    if (!Number.isFinite(verifiedTime) || !Number.isFinite(nowTime)) {
      return { level: "expired", rankable: false, ageHours: null, note: "缺少可核验时间，不能标为当前热门。" };
    }
    const ageHours = (nowTime - verifiedTime) / 3_600_000;
    if (ageHours < -0.25) {
      return { level: "invalid", rankable: false, ageHours, note: "核验时间晚于当前时间，需要重新检索。" };
    }
    if (ageHours <= 72) {
      return { level: "fresh", rankable: true, ageHours, note: "72 小时内核验，可参与本次热点排序。" };
    }
    if (ageHours <= 168) {
      return { level: "stale", rankable: false, ageHours, note: "已超过 72 小时，重新检索后才能参与排序。" };
    }
    return { level: "expired", rankable: false, ageHours, note: "已超过 7 天，只能作为历史灵感，不能标为当前热门。" };
  }

  function buildConceptOptions(value, mediaProfile) {
    const template = value && value.sceneText ? value : normalizeRecommendation(value, 0);
    const route = `${template.person}式${template.scene}`;
    const concepts = [
      {
        id: "faithful",
        title: "原场景轻复刻",
        hook: `第一秒直接进入“${template.scene}”的标志状态，不加多余剧情。`,
        setting: template.sceneText,
        duration: "6–8 秒",
        performance: `${template.expression} 核心动作只做一次，并在重音处停住。`,
        footage: "一条正面主镜头；沿用现有场地，只保留一个主道具。",
        difficulty: "好上手",
        risk: "避免逐帧照搬原作；公开发布时标注致敬或二创。",
        rationale: `最能利用素材已有条件：${template.fit}`,
        first: template.first,
        pose: template.pose,
        expression: template.expression,
        camera: template.camera,
        sceneText: template.sceneText,
        line: template.line,
        shots: ["原场景中自然起势 1.5 秒", "完成一次标志神态与动作 3 秒", "看回镜头或停住收尾 1.5 秒"]
      },
      {
        id: "contrast",
        title: "一句话反差版",
        hook: `前两秒像没事，第三秒突然切到“${route}”的表达状态。`,
        setting: "保留原场景，用一次靠近镜头或抬眼制造反差。",
        duration: "7–9 秒",
        performance: `先放松眉眼和肩膀，再在一句重音上切换到目标神态；${template.line}`,
        footage: "同机位拍两遍：一遍平静、一遍强调；不需要新增复杂道具。",
        difficulty: "需要卡点",
        risk: "台词必须是用户自己的表达，不复制长篇原话或伪造本人发言。",
        rationale: "神态变化比外形模仿更显眼，适合短视频前三秒留人。",
        first: "先把前两秒演得足够平静，反差才会成立。",
        pose: `${template.pose} 前两秒保持动作幅度减半，重音时一次做到位。`,
        expression: `先保持自然表情，再切换为：${template.expression}`,
        camera: `固定中近景拍两遍；切换神态时允许轻微推近。${template.camera}`,
        sceneText: `沿用素材中的环境，再用一个动作转折进入：${template.sceneText}`,
        line: template.line,
        shots: ["自然状态铺垫 2 秒", "重音处切换神态和手势 3 秒", "停半拍后给一个反向小表情 2 秒"]
      },
      {
        id: "cinematic",
        title: "走位电影版",
        hook: `从画外进入，最后一拍才把“${template.scene}”亮给镜头。`,
        setting: "选择有 1–2 米纵深的走廊、门口或桌边，保持背景干净。",
        duration: "8–10 秒",
        performance: `${template.pose} 动作随走位完成，最后用眼神和停顿收住。`,
        footage: "一条广角建立镜头、一条中近景标志动作、一条反应特写；需要同服装连续拍。",
        difficulty: "需要走位",
        risk: "先清空走位路径；空间不足时改成原地转身或坐姿。",
        rationale: "适合后续做三镜剪辑和节奏升级，也给剪映留出明确切点。",
        first: "先定最后停住的位置，再倒推起步点，避免走出构图。",
        pose: `${template.pose} 把主要手势留到人物到达停点后再完成。`,
        expression: `${template.expression} 行走时收着演，停点后再把眼神给镜头。`,
        camera: `第一镜固定广角，第二镜按${template.camera}执行，第三镜切近景。`,
        sceneText: `在${template.sceneText}基础上，优先选择有纵深和自然前景的位置。`,
        line: template.line,
        shots: ["广角入场并交代环境 2 秒", "到达停点完成标志动作 3 秒", "切近景给眼神或反应收尾 2 秒"]
      },
      {
        id: "silent-expression",
        title: "无台词神态版",
        hook: `不对口型，用一次视线和嘴角变化进入“${route}”的表演状态。`,
        setting: "沿用清楚、安静的背景，把注意力留给脸部和手部。",
        duration: "5–7 秒",
        performance: `${template.expression} 不说目标人物的原话，用呼吸和停顿完成节拍。`,
        footage: "一条稳定中近景即可；适合静态图较多、原视频声音不可用的素材组。",
        difficulty: "微表情优先",
        risk: "不克隆声音；表情幅度过大时改用轻量致敬。",
        rationale: "当素材里的脸部神态比全身动作更清楚时，减少无依据的走位设计。",
        first: "先放松下颌和肩颈，再只改变视线。",
        pose: template.pose,
        expression: template.expression,
        camera: `固定中近景，不做快速推拉。${template.camera}`,
        sceneText: template.sceneText,
        line: "无台词，用停顿和视线完成表达。",
        shots: ["自然状态停留 1.5 秒", "视线与嘴角进入标志状态 2.5 秒", "表情回落并留 0.5 秒剪辑余量"]
      },
      {
        id: "photo-motion",
        title: "照片动效补镜版",
        hook: `从素材原图缓慢推近，只补一个受“${route}”启发的小动作。`,
        setting: "保持原图服装、背景和光线关系，不另造复杂事件。",
        duration: "4–6 秒",
        performance: "只增加眨眼、轻微转头或手部单一动作，不让脸部和身体比例漂移。",
        footage: "需要一张清晰正脸；有侧脸或半身图时可作为连续性参考。",
        difficulty: "需要逐帧检查",
        risk: "生成器可能改变脸、手或背景文字；失败时退回静态分镜，不把错误画面当成片。",
        rationale: "适合只有照片或视频动作证据不足的素材组，不强行推断说话与步态。",
        first: "先锁定本人身份和背景，再只允许一个小动作。",
        pose: template.pose,
        expression: template.expression,
        camera: "9:16 中近景缓推，镜头运动保持单一。",
        sceneText: template.sceneText,
        line: "不添加目标人物声音；字幕只写用户确认的原创短句。",
        shots: ["原图稳定建立 1.5 秒", "完成一个轻微动作 2 秒", "回到稳定表情并拉远 1 秒"]
      }
    ];

    const profile = clean(Object.values(mediaProfile || {}).join(" "), 1200);
    if (!profile) return concepts.slice(0, 3);
    if (/静态|照片|单帧|动作.*不足|无法判断.*节奏/.test(profile)) {
      return [concepts[0], concepts[3], concepts[4]];
    }
    if (/全身|行走|走廊|纵深|移动|转身/.test(profile)) {
      return [concepts[0], concepts[2], concepts[1]];
    }
    return [concepts[0], concepts[1], concepts[3]];
  }

  function buildCustomConcept(value) {
    const idea = clean(value, 240);
    return {
      id: "custom",
      title: "我的自定义拍法",
      hook: idea,
      setting: "按用户输入的场景执行，制作前补齐缺失的机位和光线。",
      duration: "由用户想法决定",
      performance: "保留已选人物路线的神态方向，把具体剧情改为用户输入。",
      footage: "根据自定义想法列出必拍素材，不自动假设素材已经存在。",
      difficulty: "确认后评估",
      risk: "确认后检查安全、误认、版权与工具限制；不自动批准换脸、声音克隆或危险动作。",
      rationale: "完全从用户输入出发，不强行套用三种预设拍法。",
      line: idea,
      shots: ["交代自定义场景和初始状态", `执行自定义核心：${idea}`, "给反应或停顿作为剪辑收尾"]
    };
  }

  function buildGuide(input) {
    const source = input || {};
    const template = source.template
      ? (source.template.sceneText ? source.template : normalizeRecommendation(source.template, 0))
      : getTemplate(source.templateId);
    const customTarget = clean(source.customTarget, 48);
    const concept = source.concept || null;
    const format = Object.prototype.hasOwnProperty.call(formatShots, source.format) ? source.format : "photo";
    const intensity = normalizeIntensity(source.intensity);
    const target = customTarget || `${template.person}式${template.scene}`;
    const intensityText = ["轻量借鉴", "明显致敬", "戏剧化二创"][intensity - 1];
    const prompt = [
      "编辑用户上传的照片，保留人物本人的身份、面部特征、肤色和自然身体比例。",
      `画面采用“受 ${target} 启发”的${intensityText}表达，只借鉴动作、场景和镜头语言，不复制真人面孔或声音。`,
      `动作：${clean(concept && concept.pose, 500) || template.pose}`,
      `表情：${clean(concept && concept.expression, 320) || template.expression}`,
      `机位：${clean(concept && concept.camera, 320) || template.camera}`,
      `场景：${clean(concept && concept.sceneText, 320) || template.sceneText}`,
      "保持手部自然、道具结构正确、无品牌标识、无水印，并保留明显的二创语境。"
    ].join("\n");
    return {
      target,
      conceptTitle: clean(concept && concept.title, 80),
      tag: template.tag,
      color: template.color,
      first: clean(concept && concept.first, 220) || template.first,
      pose: clean(concept && concept.pose, 500) || template.pose,
      expression: clean(concept && concept.expression, 320) || template.expression,
      camera: clean(concept && concept.camera, 320) || template.camera,
      scene: clean(concept && concept.sceneText, 320) || template.sceneText,
      line: clean(concept && concept.line, 240) || template.line,
      intensityText,
      shots: concept && Array.isArray(concept.shots) && concept.shots.length === 3
        ? concept.shots.map((item) => clean(item, 220))
        : formatShots[format].slice(),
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

  return { templates, buildGuide, buildVideoPrompt, buildConceptOptions, buildCustomConcept, clean, normalizeIntensity, getTemplate, getRecommendations, normalizeRecommendation, validateMediaFile, assessTrendFreshness };
});
