(function () {
  "use strict";

  const core = window.XianrenCore;
  const state = {
    templateId: null,
    activeRecommendation: null,
    activeConcept: null,
    analysisResult: null,
    objectUrl: null,
    mediaFile: null,
    mediaFiles: [],
    mediaKind: "image",
    analyzing: false
  };

  const elements = {
    templateList: document.getElementById("template-list"),
    customTarget: document.getElementById("custom-target"),
    format: document.getElementById("format"),
    intensity: document.getElementById("intensity"),
    intensityLabel: document.getElementById("intensity-label"),
    file: document.getElementById("media-file"),
    stage: document.getElementById("photo-stage"),
    preview: document.getElementById("photo-preview"),
    videoPreview: document.getElementById("video-preview"),
    photoName: document.getElementById("photo-name"),
    fileError: document.getElementById("file-error"),
    guideToggle: document.getElementById("guide-toggle"),
    guideLayer: document.getElementById("guide-layer"),
    restore: document.getElementById("restore-demo"),
    analyzeMedia: document.getElementById("analyze-media"),
    analysisCapability: document.getElementById("analysis-capability"),
    planPanel: document.getElementById("plan-panel"),
    first: document.getElementById("first-cue"),
    target: document.getElementById("plan-target"),
    tag: document.getElementById("plan-tag"),
    pose: document.getElementById("plan-pose"),
    expression: document.getElementById("plan-expression"),
    camera: document.getElementById("plan-camera"),
    scene: document.getElementById("plan-scene"),
    line: document.getElementById("plan-line"),
    shots: document.getElementById("shot-list"),
    prompt: document.getElementById("prompt-output"),
    disclosure: document.getElementById("disclosure-output"),
    copy: document.getElementById("copy-plan"),
    download: document.getElementById("download-card"),
    recommendDialog: document.getElementById("recommend-dialog"),
    recommendList: document.getElementById("recommend-list"),
    recommendBasis: document.getElementById("recommend-basis"),
    analysisObservations: document.getElementById("analysis-observations"),
    analysisStage: document.getElementById("analysis-stage"),
    analysisProgress: document.getElementById("analysis-progress"),
    reopenRecommendations: document.getElementById("reopen-recommendations"),
    closeRecommendations: document.getElementById("close-recommendations"),
    chooseMyself: document.getElementById("choose-myself"),
    conceptDialog: document.getElementById("concept-dialog"),
    conceptPerson: document.getElementById("concept-person"),
    conceptList: document.getElementById("concept-list"),
    closeConcepts: document.getElementById("close-concepts"),
    chooseAnotherPerson: document.getElementById("choose-another-person"),
    customConcept: document.getElementById("custom-concept"),
    confirmCustomConcept: document.getElementById("confirm-custom-concept"),
    routeStatus: document.getElementById("route-status"),
    trendFreshness: document.getElementById("trend-freshness"),
    videoSeconds: document.getElementById("video-seconds"),
    generateVideo: document.getElementById("generate-video"),
    generationStatus: document.getElementById("generation-status"),
    generationProgress: document.getElementById("generation-progress"),
    generatedVideo: document.getElementById("generated-video")
  };

  function setRouteStatus(message, kind) {
    elements.routeStatus.className = `route-status${kind ? ` route-status--${kind}` : ""}`;
    elements.routeStatus.replaceChildren();
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = kind === "error" ? "!" : kind === "ready" ? "✓" : "→";
    elements.routeStatus.append(mark, document.createTextNode(` ${message}`));
  }

  function activateTemplate(id) {
    state.templateId = id;
    state.activeRecommendation = null;
    state.activeConcept = null;
    elements.customTarget.value = "";
    elements.templateList.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.template === id)));
    elements.planPanel.hidden = true;
    const template = core.getTemplate(id);
    renderConcepts(template);
    setRouteStatus(`已选人物：${template.person}式${template.scene}；请选择一种拍法`, "idle");
  }

  function activateRecommendation(recommendation) {
    state.templateId = null;
    state.activeRecommendation = recommendation;
    state.activeConcept = null;
    elements.customTarget.value = "";
    elements.templateList.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", "false"));
    elements.planPanel.hidden = true;
    renderConcepts(recommendation);
    setRouteStatus(`已选人物：${recommendation.person}式${recommendation.scene}；请选择一种拍法`, "idle");
  }

  function activateConcept(concept) {
    state.activeConcept = concept;
    const route = state.activeRecommendation || core.getTemplate(state.templateId);
    elements.planPanel.hidden = false;
    renderGuide();
    setRouteStatus(`已确认：${route.person}式${route.scene} · ${concept.title}`, "ready");
    elements.conceptDialog.close();
    elements.planPanel.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function renderConcepts(recommendation) {
    elements.conceptPerson.textContent = `已选：${recommendation.person}式${recommendation.scene}`;
    elements.customConcept.value = "";
    const fragment = document.createDocumentFragment();
    const mediaProfile = state.analysisResult && state.analysisResult.analysis;
    core.buildConceptOptions(recommendation, mediaProfile).forEach((concept, index) => {
      const card = document.createElement("article");
      card.className = "concept-card";
      const meta = document.createElement("div");
      meta.append(textNode("span", "recommend-rank", `0${index + 1}`), textNode("span", "recommend-difficulty", concept.difficulty));
      card.append(
        meta,
        textNode("h3", "", concept.title),
        textNode("strong", "", concept.hook),
        textNode("p", "concept-summary", `${concept.setting} · ${concept.duration}`),
        textNode("p", "concept-detail", `神态 / 动作：${concept.performance}`),
        textNode("p", "concept-detail", `素材 / 道具：${concept.footage}`),
        textNode("p", "concept-detail", `风险 / 降级：${concept.risk}`),
        textNode("p", "concept-rationale", concept.rationale)
      );
      const choose = textNode("button", "recommend-confirm", `选择拍法 ${index + 1}`);
      choose.type = "button";
      choose.addEventListener("click", () => activateConcept(concept));
      card.appendChild(choose);
      fragment.appendChild(card);
    });
    elements.conceptList.replaceChildren(fragment);
    if (!elements.conceptDialog.open) elements.conceptDialog.showModal();
  }

  function renderTemplates() {
    const fragment = document.createDocumentFragment();
    core.templates.slice(0, 4).forEach((template) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "template-chip";
      button.dataset.template = template.id;
      button.setAttribute("aria-pressed", "false");
      const name = document.createElement("strong");
      name.textContent = template.person;
      const scene = document.createElement("span");
      scene.textContent = template.scene;
      button.append(name, scene);
      button.addEventListener("click", () => {
        activateTemplate(template.id);
      });
      fragment.appendChild(button);
    });
    elements.templateList.replaceChildren(fragment);
  }

  function textNode(tag, className, copy) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = copy;
    return node;
  }

  function renderAnalysisObservations(analysis) {
    const entries = [
      ["构图", analysis.framing],
      ["姿态", analysis.pose],
      ["动作", analysis.action],
      ["服装 / 道具", [analysis.clothing, analysis.props].filter(Boolean).join("；")],
      ["场景", analysis.setting],
      ["表情 / 节奏", [analysis.expression, analysis.motion].filter(Boolean).join("；")]
    ];
    const fragment = document.createDocumentFragment();
    entries.forEach(([label, value]) => {
      const item = document.createElement("div");
      item.append(textNode("span", "", label), textNode("p", "", value || "画面信息不足"));
      fragment.appendChild(item);
    });
    elements.analysisObservations.replaceChildren(fragment);
    elements.analysisObservations.hidden = false;
  }

  function renderRecommendations(result) {
    const recommendations = core.getRecommendations(result);
    if (recommendations.length !== 3) throw new Error("分析服务没有返回完整的 3 个候选，请重新分析。");
    const fragment = document.createDocumentFragment();
    recommendations.forEach((recommendation) => {
      const card = document.createElement("article");
      card.className = "recommend-card";
      const meta = document.createElement("div");
      meta.append(
        textNode("span", "recommend-rank", `0${recommendation.rank}`),
        textNode("span", "recommend-difficulty", recommendation.difficulty)
      );
      const title = textNode("h3", "", recommendation.person);
      const scene = textNode("strong", "", recommendation.scene);
      const meme = textNode("p", "recommend-meme", recommendation.meme);
      const fitBlock = document.createElement("div");
      fitBlock.className = "recommend-evidence";
      fitBlock.append(textNode("span", "", "素材适配"), textNode("p", "", recommendation.fit));
      fitBlock.append(textNode("span", "", "难度与风险"), textNode("p", "", `${recommendation.difficulty}；${recommendation.riskNote}`));
      const trendBlock = document.createElement("div");
      trendBlock.className = "recommend-evidence recommend-evidence--trend";
      trendBlock.append(textNode("span", "", recommendation.heatLabel), textNode("p", "", recommendation.trendReason));
      let source;
      if (recommendation.trendSource) {
        source = document.createElement("a");
        source.href = recommendation.trendSource;
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.className = "recommend-source";
        source.textContent = `${recommendation.sourceTitle} · ${recommendation.sourceDate}`;
      } else {
        source = textNode("span", "recommend-source", "来源链接未通过校验");
      }
      const confirm = textNode("button", "recommend-confirm", `确认：按这条路线拍`);
      confirm.type = "button";
      confirm.addEventListener("click", () => {
        activateRecommendation(recommendation);
        elements.recommendDialog.close();
      });
      card.append(meta, title, scene, meme, fitBlock, trendBlock, source, confirm);
      fragment.appendChild(card);
    });
    elements.recommendList.replaceChildren(fragment);
  }

  function openAnalysisDialog() {
    if (!elements.recommendDialog.open) elements.recommendDialog.showModal();
  }

  function setAnalysisState(message, progress, error) {
    elements.analysisStage.textContent = message;
    elements.analysisProgress.style.setProperty("--analysis-progress", `${Math.max(0, Math.min(100, Number(progress) || 0))}%`);
    elements.analysisStage.classList.toggle("is-error", Boolean(error));
  }

  function renderAnalysisLoading(kind) {
    const sourceText = kind === "mixed" ? "综合读取整组照片与视频" : kind === "video" ? "抽取视频代表帧" : "读取照片";
    elements.recommendBasis.textContent = `${sourceText}，重点比较面部神态、造型和表达节奏，再结合近期热度动态排序。`;
    elements.trendFreshness.textContent = "本次结果尚未生成";
    elements.analysisObservations.hidden = true;
    elements.analysisObservations.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 3; index += 1) {
      const card = document.createElement("article");
      card.className = "recommend-card recommend-card--loading";
      card.append(textNode("span", "recommend-rank", `0${index + 1}`), textNode("h3", "", "正在寻找候选"), textNode("p", "", "画面适配 × 实时热度 × 可复刻性"));
      fragment.appendChild(card);
    }
    elements.recommendList.replaceChildren(fragment);
    setAnalysisState("01 / 正在读取素材画面…", 14, false);
  }

  function guideInput() {
    return {
      templateId: state.templateId,
      template: state.activeRecommendation,
      concept: state.activeConcept,
      customTarget: elements.customTarget.value,
      format: elements.format.value,
      intensity: elements.intensity.value
    };
  }

  function renderGuide() {
    if (!state.activeConcept || (!state.templateId && !state.activeRecommendation)) return;
    const guide = core.buildGuide(guideInput());
    elements.first.textContent = guide.first;
    elements.target.textContent = guide.target;
    elements.tag.textContent = `${guide.tag} · ${guide.intensityText}`;
    elements.tag.style.setProperty("--tag-color", guide.color);
    elements.pose.textContent = guide.pose;
    elements.expression.textContent = guide.expression;
    elements.camera.textContent = guide.camera;
    elements.scene.textContent = guide.scene;
    elements.line.textContent = guide.line;
    elements.prompt.value = guide.prompt;
    elements.disclosure.textContent = guide.disclosure;
    elements.shots.replaceChildren(...guide.shots.map((shot, index) => {
      const item = document.createElement("li");
      item.append(textNode("span", "", `0${index + 1}`), textNode("p", "", shot));
      return item;
    }));
    elements.intensityLabel.textContent = guide.intensityText;
    elements.stage.dataset.guide = state.activeRecommendation ? "dynamic" : state.templateId;
  }

  function waitFor(target, eventName, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error("素材读取超时，请换一个较小的文件。")), timeoutMs || 8000);
      target.addEventListener(eventName, () => { window.clearTimeout(timer); resolve(); }, { once: true });
      target.addEventListener("error", () => { window.clearTimeout(timer); reject(new Error("无法读取该素材。")); }, { once: true });
    });
  }

  async function setMedia(inputFiles) {
    elements.fileError.textContent = "";
    const files = Array.from(inputFiles || []).filter(Boolean);
    if (!files.length) return;
    if (files.length > 4) { elements.fileError.textContent = "一次最多选择 4 份同一人物素材。"; return; }
    const mediaFiles = [];
    for (const file of files) {
      const validation = core.validateMediaFile(file);
      if (!validation.ok) { elements.fileError.textContent = `${file.name}：${validation.error}`; return; }
      mediaFiles.push({ file, kind: validation.kind });
    }
    const first = mediaFiles[0];
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = URL.createObjectURL(first.file);
    state.mediaFile = first.file;
    state.mediaFiles = mediaFiles;
    state.mediaKind = first.kind;
    state.analysisResult = null;
    state.activeRecommendation = null;
    state.templateId = null;
    elements.planPanel.hidden = true;
    if (first.kind === "video") {
      elements.preview.hidden = true;
      elements.videoPreview.hidden = false;
      elements.videoPreview.src = state.objectUrl;
      elements.videoPreview.load();
      elements.format.value = "video";
      if (elements.videoPreview.readyState < 1) await waitFor(elements.videoPreview, "loadedmetadata", 12000);
    } else {
      elements.videoPreview.pause();
      elements.videoPreview.removeAttribute("src");
      elements.videoPreview.hidden = true;
      elements.preview.hidden = false;
      elements.preview.src = state.objectUrl;
      elements.preview.alt = `本地预览：${first.file.name}`;
      if (!elements.preview.complete) await waitFor(elements.preview, "load", 8000);
    }
    if (mediaFiles.some((item) => item.kind === "video")) elements.format.value = "video";
    elements.photoName.textContent = mediaFiles.length === 1 ? first.file.name : `${mediaFiles.length} 份同一人物素材`;
    setRouteStatus(`${mediaFiles.length} 份素材已读取，正在综合分析神态并搜索近期热梗…`, "working");
    await analyzeCurrentMedia();
  }

  function restoreDemo() {
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
    state.mediaFile = null;
    state.mediaFiles = [];
    state.mediaKind = "image";
    state.analysisResult = null;
    state.activeRecommendation = null;
    state.templateId = null;
    elements.videoPreview.pause();
    elements.videoPreview.removeAttribute("src");
    elements.videoPreview.hidden = true;
    elements.preview.hidden = false;
    elements.preview.src = "./assets/demo-upload.png";
    elements.preview.alt = "原创演示照片：手持篮球站在室内球馆的虚构人物";
    elements.photoName.textContent = "原创演示照片";
    elements.file.value = "";
    elements.fileError.textContent = "";
    elements.planPanel.hidden = true;
    setRouteStatus("这是原创演示素材。点击“分析当前素材”后才会生成动态候选。", "idle");
  }

  function canvasFrame(media, kind, maxSide) {
    const width = kind === "video" ? media.videoWidth : media.naturalWidth;
    const height = kind === "video" ? media.videoHeight : media.naturalHeight;
    if (!width || !height) throw new Error("暂时无法读取素材画面。");
    const scale = Math.min(1, (maxSide || 1024) / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext("2d").drawImage(media, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  }

  async function currentReferenceDataUrl() {
    const media = state.mediaKind === "video" ? elements.videoPreview : elements.preview;
    if (state.mediaKind === "video" && media.readyState < 2) throw new Error("视频还在加载，请稍后再试。");
    if (state.mediaKind === "image" && !media.complete) throw new Error("照片还在加载，请稍后再试。");
    return canvasFrame(media, state.mediaKind, 1024);
  }

  async function seekMedia(video, time) {
    if (Math.abs(video.currentTime - time) < 0.04) return;
    const complete = waitFor(video, "seeked", 8000);
    video.currentTime = time;
    await complete;
  }

  async function seekVideo(time) {
    return seekMedia(elements.videoPreview, time);
  }

  function frameRatios(count) {
    if (count <= 1) return [0.5];
    if (count === 2) return [0.18, 0.78];
    return [0.12, 0.5, 0.86];
  }

  async function framesForFile(item, count, progressIndex, progressTotal) {
    const url = URL.createObjectURL(item.file);
    try {
      if (item.kind === "image") {
        const image = new Image();
        image.src = url;
        if (!image.complete) await waitFor(image, "load", 10000);
        setAnalysisState(`01 / 正在读取素材 ${progressIndex} / ${progressTotal}…`, 8 + Math.round(progressIndex / progressTotal * 34), false);
        return [canvasFrame(image, "image", 896)];
      }
      const video = document.createElement("video");
      video.preload = "metadata";
      video.muted = true;
      video.playsInline = true;
      video.src = url;
      video.load();
      if (video.readyState < 1) await waitFor(video, "loadedmetadata", 12000);
      if (!Number.isFinite(video.duration) || video.duration <= 0) throw new Error(`${item.file.name}：无法读取视频时长。`);
      const frames = [];
      for (const ratio of frameRatios(count)) {
        const latest = Math.max(0, video.duration - 0.05);
        await seekMedia(video, Math.min(latest, Math.max(0, video.duration * ratio)));
        frames.push(canvasFrame(video, "video", 896));
      }
      setAnalysisState(`01 / 正在抽取素材 ${progressIndex} / ${progressTotal} 的代表帧…`, 8 + Math.round(progressIndex / progressTotal * 34), false);
      return frames;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function analysisFrames() {
    if (!state.mediaFiles.length) return [await currentReferenceDataUrl()];
    const counts = state.mediaFiles.map(() => 1);
    let remaining = Math.max(0, 8 - state.mediaFiles.length);
    while (remaining > 0) {
      let added = false;
      for (let index = 0; index < state.mediaFiles.length && remaining > 0; index += 1) {
        if (state.mediaFiles[index].kind === "video" && counts[index] < 3) {
          counts[index] += 1;
          remaining -= 1;
          added = true;
        }
      }
      if (!added) break;
    }
    const frames = [];
    for (let index = 0; index < state.mediaFiles.length; index += 1) {
      frames.push(...await framesForFile(state.mediaFiles[index], counts[index], index + 1, state.mediaFiles.length));
    }
    return frames;
  }

  async function analyzeCurrentMedia() {
    if (state.analyzing) return;
    state.analyzing = true;
    elements.analyzeMedia.disabled = true;
    openAnalysisDialog();
    const analysisKind = state.mediaFiles.length > 1 ? "mixed" : state.mediaKind;
    renderAnalysisLoading(analysisKind);
    try {
      const frames = await analysisFrames();
      setAnalysisState("02 / 已读画面，正在检索近期人物热梗…", 52, false);
      const response = await fetch("./api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ media_kind: analysisKind, frames })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 404 || response.status === 405) throw new Error("当前是静态展示版，没有视觉分析后端。请按 README 在本机运行 server.py；页面不会用固定名单冒充分析结果。");
        throw new Error(result.error || "素材分析失败，请稍后重试。");
      }
      setAnalysisState("03 / 正在按素材适配与热度证据排序…", 84, false);
      state.analysisResult = result;
      renderAnalysisObservations(result.analysis || {});
      renderRecommendations(result);
      elements.recommendBasis.textContent = result.analysis.summary || "已完成素材分析和实时热点检索。";
      elements.trendFreshness.textContent = `实时检索 · ${result.model || "视觉模型"} · ${new Date().toLocaleString("zh-CN", { hour12: false })}`;
      setAnalysisState("分析完成：以下 3 人由本次素材和实时搜索共同决定。", 100, false);
      setRouteStatus("分析完成，请从 3 条动态路线中确认一条。", "ready");
    } catch (error) {
      const message = error.message || "素材分析失败。";
      setAnalysisState(message, 0, true);
      elements.recommendBasis.textContent = "没有生成候选。修复服务连接后重新分析；这里不会退回固定人物名单。";
      elements.trendFreshness.textContent = "未生成分析结果";
      elements.recommendList.replaceChildren();
      elements.analysisObservations.hidden = true;
      setRouteStatus(message, "error");
    } finally {
      state.analyzing = false;
      elements.analyzeMedia.disabled = false;
    }
  }

  function setGenerationState(message, progress) {
    elements.generationStatus.textContent = message;
    elements.generationProgress.style.setProperty("--progress", `${Math.max(0, Math.min(100, Number(progress) || 0))}%`);
  }

  async function pollVideoJob(id) {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 3000));
      const response = await fetch(`./api/video-jobs/${encodeURIComponent(id)}`);
      const job = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(job.error || "查询生成进度失败。");
      setGenerationState(job.status === "queued" ? "已排队，等待视频模型开始…" : `正在生成视频：${job.progress || 0}%`, job.progress || 4);
      if (job.status === "failed") throw new Error((job.error && job.error.message) || "视频生成失败。");
      if (job.status === "completed") return job;
    }
    throw new Error("生成仍在进行，请稍后重试或到服务端查看任务。");
  }

  async function generateVideo() {
    if (!state.templateId && !state.activeRecommendation) return;
    elements.generateVideo.disabled = true;
    elements.generatedVideo.hidden = true;
    setGenerationState("正在整理参考帧与三镜分镜…", 2);
    try {
      const guide = core.buildGuide({ ...guideInput(), format: "video" });
      const reference = await currentReferenceDataUrl();
      const response = await fetch("./api/video-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: core.buildVideoPrompt(guide, elements.videoSeconds.value), seconds: Number(elements.videoSeconds.value), reference_data_url: reference })
      });
      const job = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(job.error || "本地生成服务未配置。请按 README 启动 server.py。");
      setGenerationState("生成任务已创建，正在排队…", job.progress || 4);
      await pollVideoJob(job.id);
      elements.generatedVideo.src = `./api/video-jobs/${encodeURIComponent(job.id)}/content`;
      elements.generatedVideo.hidden = false;
      setGenerationState("生成完成，可以播放或下载。", 100);
    } catch (error) {
      setGenerationState(error.message || "视频生成失败。", 0);
    } finally {
      elements.generateVideo.disabled = false;
    }
  }

  async function copyPlan() {
    if (!state.templateId && !state.activeRecommendation) return;
    const guide = core.buildGuide(guideInput());
    const text = [`仙人指路｜${guide.target}`, `先做：${guide.first}`, `动作：${guide.pose}`, `表情：${guide.expression}`, `镜头：${guide.camera}`, `场景：${guide.scene}`, `发布说明：${guide.disclosure}`].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      elements.copy.textContent = "已复制";
    } catch (_) {
      elements.prompt.focus();
      elements.prompt.select();
      elements.copy.textContent = "请复制选中文字";
    }
    window.setTimeout(() => { elements.copy.textContent = "复制整套指令"; }, 1800);
  }

  function downloadCard() {
    if (!state.templateId && !state.activeRecommendation) return;
    const guide = core.buildGuide(guideInput());
    const text = [`仙人指路｜${guide.target}`, "", `先做这一件事：${guide.first}`, `动作：${guide.pose}`, `表情：${guide.expression}`, `镜头：${guide.camera}`, `场景：${guide.scene}`, "", "三镜分镜：", ...guide.shots.map((shot, index) => `${index + 1}. ${shot}`), "", `发布说明：${guide.disclosure}`].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "仙人指路-拍摄作战卡.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function checkCapability() {
    try {
      const response = await fetch("./api/health", { cache: "no-store" });
      const health = await response.json();
      if (!response.ok || !health.configured) throw new Error("not configured");
      elements.analysisCapability.textContent = `视觉分析已连接 · ${health.analysis_model}`;
      elements.analysisCapability.dataset.state = "ready";
    } catch (_) {
      elements.analysisCapability.textContent = "静态展示 / 本机启动后可真分析";
      elements.analysisCapability.dataset.state = "offline";
    }
  }

  renderTemplates();
  setRouteStatus("先上传素材。系统会先分析，再动态推荐 3 个近期有热度的人物。", "idle");
  checkCapability();
  elements.customTarget.addEventListener("input", () => { if (state.templateId || state.activeRecommendation) renderGuide(); });
  elements.format.addEventListener("change", renderGuide);
  elements.intensity.addEventListener("input", renderGuide);
  elements.file.addEventListener("change", () => setMedia(elements.file.files).catch((error) => { elements.fileError.textContent = error.message; }));
  elements.restore.addEventListener("click", restoreDemo);
  elements.analyzeMedia.addEventListener("click", analyzeCurrentMedia);
  elements.guideToggle.addEventListener("change", () => { elements.guideLayer.hidden = !elements.guideToggle.checked; });
  elements.copy.addEventListener("click", copyPlan);
  elements.download.addEventListener("click", downloadCard);
  elements.generateVideo.addEventListener("click", generateVideo);
  elements.reopenRecommendations.addEventListener("click", analyzeCurrentMedia);
  elements.closeRecommendations.addEventListener("click", () => elements.recommendDialog.close());
  elements.closeConcepts.addEventListener("click", () => elements.conceptDialog.close());
  elements.chooseAnotherPerson.addEventListener("click", () => {
    elements.conceptDialog.close();
    if (state.analysisResult) {
      renderRecommendations(state.analysisResult);
      openAnalysisDialog();
    }
  });
  elements.confirmCustomConcept.addEventListener("click", () => {
    const idea = elements.customConcept.value.trim();
    if (!idea) {
      elements.customConcept.focus();
      return;
    }
    activateConcept(core.buildCustomConcept(idea));
  });
  elements.chooseMyself.addEventListener("click", () => {
    elements.recommendDialog.close();
    setRouteStatus("你选择手动指定人物；请展开下方“我已经知道想拍谁”。", "idle");
    document.getElementById("manual-route").open = true;
    elements.customTarget.focus();
  });
  ["dragenter", "dragover"].forEach((eventName) => elements.stage.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.stage.classList.add("is-dragging");
  }));
  ["dragleave", "drop"].forEach((eventName) => elements.stage.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.stage.classList.remove("is-dragging");
  }));
  elements.stage.addEventListener("drop", (event) => setMedia(event.dataTransfer.files).catch((error) => { elements.fileError.textContent = error.message; }));
  window.addEventListener("beforeunload", () => { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); });
})();
