(function () {
  "use strict";

  const core = window.XianrenCore;
  const state = { templateId: "kobe", objectUrl: null, mediaFile: null, mediaKind: "image", generationTimer: null };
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
    reopenRecommendations: document.getElementById("reopen-recommendations"),
    closeRecommendations: document.getElementById("close-recommendations"),
    chooseMyself: document.getElementById("choose-myself"),
    routeStatus: document.getElementById("route-status"),
    trendFreshness: document.getElementById("trend-freshness"),
    videoSeconds: document.getElementById("video-seconds"),
    generateVideo: document.getElementById("generate-video"),
    generationStatus: document.getElementById("generation-status"),
    generationProgress: document.getElementById("generation-progress"),
    generatedVideo: document.getElementById("generated-video")
  };

  function activateTemplate(id) {
    state.templateId = id;
    elements.customTarget.value = "";
    elements.templateList.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.template === id)));
    renderGuide();
  }

  function renderTemplates() {
    const fragment = document.createDocumentFragment();
    core.templates.forEach((template) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "template-chip";
      button.dataset.template = template.id;
      button.setAttribute("aria-pressed", String(template.id === state.templateId));
      const name = document.createElement("strong");
      name.textContent = template.person;
      const scene = document.createElement("span");
      scene.textContent = template.scene;
      button.append(name, scene);
      button.addEventListener("click", () => {
        activateTemplate(template.id);
        elements.routeStatus.innerHTML = "";
        const mark = document.createElement("span");
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "✓";
        elements.routeStatus.append(mark, document.createTextNode(` 已确认：${template.person}式${template.scene}`));
      });
      fragment.appendChild(button);
    });
    elements.templateList.replaceChildren(fragment);
  }

  function renderRecommendations() {
    const fragment = document.createDocumentFragment();
    core.getRecommendations(window.XianrenTrends).forEach((recommendation) => {
      const card = document.createElement("article");
      card.className = "recommend-card";
      const meta = document.createElement("div");
      const rank = document.createElement("span");
      rank.className = "recommend-rank";
      rank.textContent = `0${recommendation.rank}`;
      const difficulty = document.createElement("span");
      difficulty.className = "recommend-difficulty";
      difficulty.textContent = recommendation.difficulty;
      meta.append(rank, difficulty);
      const title = document.createElement("h3");
      title.textContent = recommendation.person;
      const scene = document.createElement("strong");
      scene.textContent = recommendation.scene;
      const meme = document.createElement("p");
      meme.className = "recommend-meme";
      meme.textContent = recommendation.meme;
      const fit = document.createElement("p");
      fit.className = "recommend-fit";
      fit.textContent = recommendation.fit;
      const source = document.createElement("a");
      source.className = "recommend-source";
      source.href = recommendation.trendSource;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = `抖音线索 · 核验 ${recommendation.verifiedOn}`;
      const confirm = document.createElement("button");
      confirm.type = "button";
      confirm.className = "recommend-confirm";
      confirm.textContent = `确认：就模仿 ${recommendation.person}`;
      confirm.addEventListener("click", () => {
        activateTemplate(recommendation.id);
        elements.routeStatus.innerHTML = "";
        const mark = document.createElement("span");
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "✓";
        elements.routeStatus.append(mark, document.createTextNode(` 已确认：${recommendation.person}式${recommendation.scene}`));
        elements.recommendDialog.close();
        elements.routeStatus.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      card.append(meta, title, scene, meme, fit, source, confirm);
      fragment.appendChild(card);
    });
    elements.recommendList.replaceChildren(fragment);
  }

  function openRecommendations(basis) {
    elements.recommendBasis.textContent = basis;
    elements.trendFreshness.textContent = `网页快照核验：${window.XianrenTrends.updated_at.slice(0, 10)}`;
    renderRecommendations();
    if (!elements.recommendDialog.open) elements.recommendDialog.showModal();
  }

  function guideInput() {
    return {
      templateId: state.templateId,
      customTarget: elements.customTarget.value,
      format: elements.format.value,
      intensity: elements.intensity.value
    };
  }

  function renderGuide() {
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
      const number = document.createElement("span");
      number.textContent = `0${index + 1}`;
      const copy = document.createElement("p");
      copy.textContent = shot;
      item.append(number, copy);
      return item;
    }));
    elements.intensityLabel.textContent = guide.intensityText;
    elements.stage.dataset.guide = state.templateId;
  }

  function setMedia(file) {
    elements.fileError.textContent = "";
    if (!file) return;
    const validation = core.validateMediaFile(file);
    if (!validation.ok) { elements.fileError.textContent = validation.error; return; }
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = URL.createObjectURL(file);
    state.mediaFile = file;
    state.mediaKind = validation.kind;
    if (validation.kind === "video") {
      elements.preview.hidden = true;
      elements.videoPreview.hidden = false;
      elements.videoPreview.src = state.objectUrl;
      elements.videoPreview.load();
      elements.format.value = "video";
      renderGuide();
    } else {
      elements.videoPreview.pause();
      elements.videoPreview.removeAttribute("src");
      elements.videoPreview.hidden = true;
      elements.preview.hidden = false;
      elements.preview.src = state.objectUrl;
      elements.preview.alt = `本地预览：${file.name}`;
    }
    elements.photoName.textContent = file.name;
    openRecommendations(`已读取${validation.kind === "video" ? "视频" : "照片"}作本地预览。网页不识别你的脸，先按最近核验的抖音热梗给 3 条路线；Skill 模式可按可见姿态、服装、道具和场景重新排序。`);
  }

  function restoreDemo() {
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
    state.mediaFile = null;
    state.mediaKind = "image";
    elements.videoPreview.pause();
    elements.videoPreview.removeAttribute("src");
    elements.videoPreview.hidden = true;
    elements.preview.hidden = false;
    elements.preview.src = "./assets/demo-upload.png";
    elements.preview.alt = "原创演示照片：手持篮球站在室内球馆的虚构人物";
    elements.photoName.textContent = "原创演示照片";
    elements.file.value = "";
    elements.fileError.textContent = "";
    openRecommendations("先展示 3 条已核验的抖音热梗路线；网页不做人脸识别，确认后可继续调整。");
  }

  async function currentReferenceDataUrl() {
    const media = state.mediaKind === "video" ? elements.videoPreview : elements.preview;
    if (state.mediaKind === "video" && media.readyState < 2) throw new Error("视频还在加载，请稍后再试。");
    if (state.mediaKind === "image" && !media.complete) throw new Error("照片还在加载，请稍后再试。");
    const sourceWidth = state.mediaKind === "video" ? media.videoWidth : media.naturalWidth;
    const sourceHeight = state.mediaKind === "video" ? media.videoHeight : media.naturalHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("暂时无法读取素材画面。");
    const scale = Math.min(1, 1024 / Math.max(sourceWidth, sourceHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    canvas.getContext("2d").drawImage(media, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.86);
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
    elements.generateVideo.disabled = true;
    elements.generatedVideo.hidden = true;
    setGenerationState("正在整理参考帧与三镜分镜…", 2);
    try {
      const guide = core.buildGuide({ ...guideInput(), format: "video" });
      const reference = await currentReferenceDataUrl();
      const response = await fetch("./api/video-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: core.buildVideoPrompt(guide, elements.videoSeconds.value),
          seconds: Number(elements.videoSeconds.value),
          reference_data_url: reference
        })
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
    const guide = core.buildGuide(guideInput());
    const text = [
      `仙人指路｜${guide.target}`,
      `先做：${guide.first}`,
      `动作：${guide.pose}`,
      `表情：${guide.expression}`,
      `镜头：${guide.camera}`,
      `场景：${guide.scene}`,
      `发布说明：${guide.disclosure}`
    ].join("\n\n");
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
    const guide = core.buildGuide(guideInput());
    const text = [
      `仙人指路｜${guide.target}`,
      "",
      `先做这一件事：${guide.first}`,
      `动作：${guide.pose}`,
      `表情：${guide.expression}`,
      `镜头：${guide.camera}`,
      `场景：${guide.scene}`,
      "",
      "三镜分镜：",
      ...guide.shots.map((shot, index) => `${index + 1}. ${shot}`),
      "",
      `发布说明：${guide.disclosure}`
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "仙人指路-拍摄作战卡.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  renderTemplates();
  renderGuide();
  elements.customTarget.addEventListener("input", renderGuide);
  elements.format.addEventListener("change", renderGuide);
  elements.intensity.addEventListener("input", renderGuide);
  elements.file.addEventListener("change", () => setMedia(elements.file.files[0]));
  elements.restore.addEventListener("click", restoreDemo);
  elements.guideToggle.addEventListener("change", () => { elements.guideLayer.hidden = !elements.guideToggle.checked; });
  elements.copy.addEventListener("click", copyPlan);
  elements.download.addEventListener("click", downloadCard);
  elements.generateVideo.addEventListener("click", generateVideo);
  elements.reopenRecommendations.addEventListener("click", () => openRecommendations("从已核验的抖音热梗中重新选择；网页不会用你的长相判断“像谁”。"));
  elements.closeRecommendations.addEventListener("click", () => elements.recommendDialog.close());
  elements.chooseMyself.addEventListener("click", () => {
    elements.recommendDialog.close();
    elements.routeStatus.textContent = "请从下方模板选择，或输入自定义人物 / 热梗。";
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
  elements.stage.addEventListener("drop", (event) => setMedia(event.dataTransfer.files[0]));
  window.setTimeout(() => openRecommendations("先展示 3 条已核验的抖音热梗路线；网页不做人脸识别，确认后可继续调整。"), 260);
  window.addEventListener("beforeunload", () => { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); });
})();
