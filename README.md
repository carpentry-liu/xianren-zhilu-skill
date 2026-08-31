<div align="center">
  <img src="assets/icon-large.svg" width="112" alt="仙人指路 Skill 图标" />
  <h1>仙人指路.skill</h1>
  <p><strong>把同一个人的照片和视频一起读懂，再找最适合演绎的热梗。</strong></p>
  <p>综合分析神态与造型，先选人物、再选拍法；确认分镜后安全交给剪映或 AI 视频。</p>
  <p>
    <img alt="Local first" src="https://img.shields.io/badge/photo-本地预览-27695C?style=flat-square" />
    <img alt="No dependencies" src="https://img.shields.io/badge/frontend-零依赖-E14D2A?style=flat-square" />
    <img alt="Chinese first" src="https://img.shields.io/badge/language-中文优先-315F91?style=flat-square" />
    <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-1D1B17?style=flat-square" />
  </p>
</div>

![仙人指路网页工具真实运行截图](docs/assets/xianren-zhilu-overview.png)

![仙人指路 AI 视频生成面板](docs/assets/xianren-video-generator.png)

> 截图来自仓库页面的本地实际运行结果。演示人像由图像模型原创生成，不对应任何真人或公众人物。

## 30 秒看懂

你可以一次上传同一个人的多张照片和视频，仙人不会先套人物名单。它会综合清晰正脸、侧脸和视频代表帧，重点分析可见神态、视线、嘴部状态、发型造型、表达节奏与场景；随后实时检索当前热梗，从“神态造型 × 表达场景 × 当前热度 × 可复刻性”交集里选出恰好 3 个候选。选定人物后，它再给 3 个不同拍法和一个“其他”输入口；选定拍法才生成三张独立 9:16 分镜图，确认分镜后才允许预检并写入新的剪映草稿。

```text
先做：把球从身体正中移到右侧髋部，让肩线和球形成斜向力量线。

动作：左脚向前半步，重心压在后腿；上身向镜头转约 25°。
表情：下巴微收，视线越过镜头，不要刻意瞪眼。
镜头：机位放在胸口以下，轻微仰拍，保留球与双脚站位。
```

网页和 `$xianren-zhilu` Skill 使用同一原则：**先有素材证据，再给人物候选**。分析服务不可用时明确报错，不会拿丁禹兮、王鹤棣或其他固定示例冒充“为你推荐”。上传视频时仍可停在任意画面，将当前帧作为 AI 视频参考图。

## 真实素材分析与实时搜索

GitHub Pages 是无密钥的产品外壳：可以上传、预览和查看操作方式，但不会在浏览器里保存第三方 API 密钥，也不会生成虚假的固定推荐。要得到真实的 3 条路线，请在本机启动同源分析服务：

```powershell
$env:OPENAI_API_KEY = "你的本机密钥"
$env:ANALYSIS_MODEL = "gpt-5.4-mini"
python server.py
```

打开 `http://127.0.0.1:8765/`，上传素材后会自动开始：

1. 一次可选择最多 4 份同一人物素材；服务最多发送 8 张压缩代表帧，不发送完整视频文件；
2. 视觉模型优先描述面部神态、造型与表达状态，不做人脸身份识别或生物特征比对；
3. 同一次请求调用网页搜索，优先寻找近期中国大陆平台的公开热梗证据；
4. 返回恰好 3 个不同人物，并同时展示素材适配理由、热度理由、来源和核验时间；
5. 用户先确认人物，再从 3 种拍法或自定义想法中确认一种；之后才生成分镜图片。

可用 `OPENAI_API_BASE` 更换兼容服务地址。若模型、网络或密钥不可用，界面保留错误原因与重新分析入口，不回退到写死名单。

## 两次选择，再生成分镜图片

人物候选阶段只给 3 条路线，不提前堆脚本。用户回复 `1`、`2`、`3` 或候选名后，`$xianren-zhilu` 还不会立刻出图，而是先提供：

1. 三个真正不同的拍法，每个包含开头钩子、场景、时长、核心神态/动作、所需素材或道具、难度和适配理由；
2. 第四个入口 `其他：输入你的拍法`，允许用户直接说自己的创意；
3. 用户确认拍法后，才进入下面的分镜制作。

确认拍法后，从素材组选择清晰正脸和侧脸/全身参考，设计“环境建立 → 标志神态/动作 → 反应收尾”三个连续镜头。有图片生成能力时实际生成 `01-opening.png`、`02-signature.png`、`03-reaction.png` 三张 9:16 独立图片和 `storyboard-overview.png` 总览图，并附镜号、时长、字幕、转场、音效入点。图片保留上传者本人身份，只迁移可表演的神态方向、造型类别、动作、场景和镜头，不复制公众人物面孔。分镜交付后还要等用户明确确认，不能直接写剪映草稿。

拍法不是固定三件套：会按素材从原场景轻复刻、无台词神态、一句话观点、情怀回忆、反差喜剧、动作节奏、照片动效、实拍 + AI 补镜等载体里挑出真正不同的 3 种，再保留“其他”入口。详细选择依据见 [`references/production-formats.md`](references/production-formats.md)；分镜交付规范见 [`references/storyboard-delivery.md`](references/storyboard-delivery.md)。没有可用图片工具时必须明确说明，只能交付逐镜提示词，不能把示意框称为已生成分镜。

想完整复跑一次“原创示例素材 → 可见特征 → 动态 3 候选 → 人物确认 → 拍法确认 → 分镜 → 剪映预检”，请看 [`references/reproducible-walkthrough.md`](references/reproducible-walkthrough.md)。案例使用仓库内原创虚构人物素材，候选热点必须在运行当天重新搜索；文档中的结构占位不会冒充实时推荐。

## 安全交给剪映

截至 **2026-08-29**，没有检索到剪映、CapCut 或字节跳动官方发布的剪映时间线编辑 MCP。社区里优先评估的是 [`Xanthus-Sanslab/jianying-ai-mcp`](https://github.com/Xanthus-Sanslab/jianying-ai-mcp)：它面向剪映专业版，提供能力查询、素材分析和默认 `dry_run` 的草稿创建，而且声明不覆盖同名草稿；不过项目公开提交和采用量仍少，本仓库将它标为**实验性适配**，不会替用户装进全局环境。功能更丰富的备选是 [`hey-jian-wei/jianying-mcp`](https://github.com/hey-jian-wei/jianying-mcp)，但接入时需要额外做好新草稿和备份保护。

剪映交接严格分成两步：

1. 分镜获批后，先查询 MCP 能力、分析本地素材，并用 `dry_run=true` 预检；把新草稿名、目录、轨道、时长、版本告警和不支持项展示给用户；
2. 用户再次明确确认后，才用 `dry_run=false` 创建带时间戳的新草稿。默认不读加密旧草稿、不覆盖、不自动导出，也不自动发布。

当前没有连接兼容 MCP 时，Skill 只会交付可导入的编辑清单，不会谎称已调用剪映。完整适配协议和编辑清单结构见 [`references/jianying-mcp.md`](references/jianying-mcp.md)。

简要能力边界：三镜图片和编辑清单可以独立交付；剪映版本查询、新草稿和高级特效属于社区 MCP 的实验性能力；读取加密旧草稿、自动选受版权保护音乐、自动导出或发布不在默认能力内。每次都以当前连接工具的 schema 为准。

## 直接生成 AI 视频

公开的 GitHub Pages 只负责本地预览和分镜，不能安全保存任何人的视频 API 密钥。仓库因此提供 [`server.py`](server.py)：页面、代理和密钥都运行在你自己的电脑上；密钥只从环境变量读取，不写入浏览器、仓库或配置文件。

```powershell
$env:OPENAI_API_KEY = "你的本机密钥"
python server.py
```

打开 `http://127.0.0.1:8765/`，上传照片或视频、确认人物路线，然后点击“生成 AI 视频”。照片会被缩放成参考图；视频只截取播放器当前画面作为参考图，不会发送整个原视频。页面会轮询任务进度并在完成后直接播放结果。

当前适配器遵循 OpenAI Videos API 的创建、进度查询和内容下载接口，并用 `VIDEO_API_BASE`、`VIDEO_MODEL` 隔离提供方配置：

```powershell
$env:VIDEO_API_BASE = "https://api.openai.com/v1"
$env:VIDEO_MODEL = "sora-2"
```

> [!WARNING]
> OpenAI 官方文档已将当前 Sora Videos API 标为 Deprecated，并写明计划于 2026-09-24 停止。仓库把服务调用集中在 `server.py`，便于后续替换成其他视频服务；不要把密钥直接写进 `app.js` 或 GitHub Pages。

## 热梗证据规则

“当前热门”不能靠一份写死的名单。项目明确区分运行时结果与研究样本：

- **真实运行**：本地网页服务或联网 Skill 每次在“未指定人物”时都重新分析素材并搜索公开页面，以面部神态与造型 45%、表达/姿态/场景 15%、当前热度 25%、可复刻性与安全 15% 排名；
- **研究样本**：[`data/trends.json`](data/trends.json) 只用于结构测试、文档复盘和人工研究，不在网页运行时加载，更不能作为个性化兜底。

新鲜度不是一句“实时”标签：核验时间必须在 72 小时内，排名来源还必须是最近 30 天可验证的传播、跟拍、教程、话题活动或可靠报道。多年前原视频即使今天重新打开核验，也不能自动变成新证据；必须另找近期复兴来源才能进入前三。超过 72 小时必须重搜，超过 7 天只能作为历史灵感。断网时保留素材观察或让用户指定目标，不生成伪造的热门前三。

当前演示快照核验于 **2026-08-29**，线索包括：[丁禹兮相关正太扭腰视频](https://www.douyin.com/video/7671684420176555098)、[王鹤棣账号的猫咪表情包四连拍](https://www.douyin.com/user/MS4wLjABAAAABXKH7liti-leErCze90kmSasAohDa7hecZc2_hqHUVmLlbJov3fjQ0uuxXhfXXY8) 和 [“我要验牌 / 给我擦皮鞋”话题页](https://www.douyin.com/shipin/7574246173041559590)。来源只证明该梗在抖音有公开传播线索，不代表人物授权或官方合作。

维护者更新离线快照后运行：

```bash
python scripts/sync_trends.py
python scripts/sync_trends.py --check
```

## 立即体验

打开在线工具：[carpentry-liu.github.io/xianren-zhilu-skill](https://carpentry-liu.github.io/xianren-zhilu-skill/)

只查看产品界面、手动选择示例路线时可以完全离线运行：

```bash
git clone https://github.com/carpentry-liu/xianren-zhilu-skill.git
cd xianren-zhilu-skill
python -m http.server 8765
```

访问 `http://127.0.0.1:8765/`。页面自带一张原创演示照片；选择自己的照片或视频后，文件先通过浏览器本地对象地址预览。静态服务器没有视觉分析和实时搜索能力，点击分析会明确提示改用上面的 `python server.py`。

## 它能给什么

| 你要做的内容 | 仙人指路给你的结果 |
| --- | --- |
| 还没想好学谁 | 先分析素材、实时搜热点，再推荐 3 个人物，附匹配理由、热度证据、难度和来源 |
| 拍一张模仿照 | 身体七个控制点中的三项重点、机位、构图线和道具 |
| 同时上传照片和视频 | 最多 4 份素材、最多 8 张代表帧的同一人物综合分析 |
| 拍或上传短视频 | 起势/标志瞬间/反应收尾三镜分镜，以及当前帧参考 |
| 选择拍法 | 选定人物后给 3 个不同拍法，再给一个“其他”自定义入口 |
| 生成分镜图片 | 确认拍法后生成 3 张独立 9:16 图片、1 张总览图和剪映交接表 |
| 创建剪映草稿 | 确认分镜后先 dry-run；再次确认才创建不覆盖原项目的新草稿 |
| 直接生成视频 | 本地密钥代理、4/8/12 秒任务、进度查询和成片播放 |
| 用 AI 修图 | 明确保留本人身份，只改变动作、场景、服装类别与光线的提示词 |
| 自定义热梗 | 复用最接近的镜头模板，再替换人物或场面描述 |
| 准备公开发布 | 一句“致敬 / 二创 / 非本人”的披露说明 |

网页保留科比式赛场回眸、张雪峰式讲台开麦、周润发式港风入场和发布会主角作为“我已经知道想拍谁”时的手动示例。这些示例不参与自动推荐。仓库不包含明星照片、面孔、声音、品牌素材或所谓“本人语录”；自动候选可以比较可表演的神态和可改变造型，但不进行身份识别、生物特征比对或敏感属性推断。

## 安装 Skill

将仓库安装到项目级 Skills 目录，避免影响其他工程：

```bash
git clone https://github.com/carpentry-liu/xianren-zhilu-skill.git .agents/skills/xianren-zhilu
```

不同 Agent 宿主使用的目录可能是 `.agents/skills/`、`.codex/skills/` 或其他项目级路径；关键是让宿主能在项目内发现 [`SKILL.md`](SKILL.md)。

调用示例：

```text
使用 $xianren-zhilu：把我上传的照片和视频作为同一人物素材组综合分析，
再实时搜索最近 30 天的热梗，按神态造型、表达场景、热度和可复刻性给我恰好 3 条人物路线。
每条写清可见依据、热度依据、来源和核验时间；我选人物后给 3 种拍法和一个自定义入口。
我选拍法后生成三张 9:16 分镜图片；我确认分镜后先 dry-run，等我再次确认才写剪映新草稿。
```

```text
使用 $xianren-zhilu 模仿科比式赛场回眸。
先看我上传的照片，只告诉我最该改的三个地方；
再给摄影的人一句机位指令，最后给一个更容易完成的替代动作。
```

```text
使用 $xianren-zhilu 把这张照片设计成张雪峰式讲台开麦的短视频。
保留我的脸、衣服和办公室背景，只设计动作、表情和三镜分镜。
```

## 为什么值得做成 Skill

人物热梗模仿是一个“看得见但说不清”的任务。普通聊天常给审美形容词，用户到了镜头前仍不知道手往哪里放、摄影师要蹲多低、哪一秒应该停住。

Skill 把这类任务稳定成一个可复用判断过程：

1. 把同一人物的多份照片和视频合并成一个证据组，避免被单帧带偏；
2. 优先提取可见神态、发型造型与表达节奏，不进行身份识别或生物特征比对；
3. 用户没指定目标时，实时搜索候选，从素材适配、当前热度和可复刻性的交集里选 3 位，等用户确认；
4. 人物确认后给 3 种不同拍法和一个自定义入口，再等用户确认；
5. 从脚、胯、肩、手、下巴、视线、呼吸中只选三个高影响修正；
6. 拍法确认后生成三张竖屏分镜图，分镜确认后才预检剪映草稿；
7. 对真人模仿保留用户身份，避免脸部和声音克隆；
8. 默认给出可公开使用的二创说明。

因此它不是一组科比或张雪峰提示词，而是一条能迁移到任何人物、热梗和新场面的“模仿路线”。

## 设计边界

> [!IMPORTANT]
> 学的是动作与镜头语言，不是冒充本人。

- 支持：公开名场面的姿势、构图、色彩、服装类别和表达节奏；
- 支持：使用创作者自己的脸完成明显的致敬、戏仿或角色扮演；
- 不支持：明星换脸、声音克隆、虚假代言、假新闻、诈骗或私密影像；
- 不默认保存、上传或公开用户照片；
- 未成年人只提供适龄、非性感化的建议，并提醒遮挡可定位信息。

完整边界见 [`references/safety-and-likeness.md`](references/safety-and-likeness.md)。

## 工作结构

```mermaid
flowchart LR
  A[照片 / 视频关键帧] --> B[可见画面分析]
  B --> C[实时搜索当前热梗]
  C --> D[匹配度 × 热度 × 可复刻性]
  D --> E[恰好 3 个人物]
  E --> F{确认人物}
  F --> G[3 种拍法 + 其他]
  G --> H{确认拍法}
  H --> I[三镜分镜图片]
  I --> J{确认分镜}
  J --> K[剪映 dry-run]
  K --> L{确认写入}
  L --> M[不覆盖的新草稿]
```

仓库保持零前端依赖：

```text
.
├── SKILL.md                     # Agent 入口
├── references/                  # 镜头语言与身份边界
├── agents/openai.yaml           # Skill 展示信息
├── index.html / styles.css      # 本地优先网页工具
├── core.js / app.js             # 可测试规则与浏览器交互
├── server.py                    # 本地静态站、视觉分析、网页搜索与视频 API 代理
├── data/trends.json             # 带日期的研究样本，不参与运行时推荐
├── scripts/sync_trends.py       # 校验并生成浏览器数据包
├── assets/demo-upload.png       # 原创虚构人物演示图
└── tests/                        # 行为和仓库完整性测试
```

## 开发与验证

```bash
node --check core.js
node --check app.js
node tests/test_core.js
python -m unittest tests.test_video_server -v
python scripts/sync_trends.py --check
python -m unittest discover -s tests -v
```

提交新人物模板时，请描述的是动作与场面，不要加入真人照片、声音样本、长篇原话或未经核验的私人信息。详见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

## License

[MIT](LICENSE) · 学场面，不冒充本人。
