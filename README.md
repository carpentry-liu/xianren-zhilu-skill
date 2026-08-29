<div align="center">
  <img src="assets/icon-large.svg" width="112" alt="仙人指路 Skill 图标" />
  <h1>仙人指路.skill</h1>
  <p><strong>上传照片或视频，生成一个名场面。</strong></p>
  <p>先选人物热梗，再得到动作、机位、三镜分镜；配置本地生成服务后可直接生成 AI 视频。</p>
  <p>
    <img alt="Local first" src="https://img.shields.io/badge/photo-本地预览-27695C?style=flat-square" />
    <img alt="No dependencies" src="https://img.shields.io/badge/frontend-零依赖-E14D2A?style=flat-square" />
    <img alt="Chinese first" src="https://img.shields.io/badge/language-中文优先-315F91?style=flat-square" />
    <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-1D1B17?style=flat-square" />
  </p>
</div>

![仙人指路网页工具真实运行截图](docs/assets/xianren-zhilu-overview.png)

![仙人指路 AI 视频生成面板](docs/assets/xianren-video-generator.png)

> 截图来自仓库静态页面的本地实际运行结果。演示人像由图像模型原创生成，不对应任何真人或公众人物；网页没有上传这张照片。

## 30 秒看懂

你上传自己的照片或视频，仙人先弹出最可能模仿的 3 个人物，每个人物带一个热梗场面、适配理由和难度。确认一条路线后，工具不会只告诉你“再有气场一点”，而是给出能立刻执行的指令：

```text
先做：把球从身体正中移到右侧髋部，让肩线和球形成斜向力量线。

动作：左脚向前半步，重心压在后腿；上身向镜头转约 25°。
表情：下巴微收，视线越过镜头，不要刻意瞪眼。
镜头：机位放在胸口以下，轻微仰拍，保留球与双脚站位。
```

网页适合现场快速查路线；`$xianren-zhilu` Skill 能进一步读取素材中真实可见的姿态，指出最值得先改的三个地方。上传视频时可以停在任意画面，再将当前帧作为 AI 视频参考图。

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

## 实时热梗雷达

“当前热门”不能靠一份写死的名单。这个项目采用两层更新：

- **联网 Skill**：每次收到“当前 / 最近 / 抖音热门”的请求，都先重新搜索抖音公开页面，按新鲜度、可复刻性、识别点、安全性与来源强度选出 3 人，并显示本次核验时间；
- **静态网页**：加载 [`data/trends.json`](data/trends.json) 的最近一次离线快照，每条显示抖音来源与核验日期，同时提供“打开抖音实时搜索”入口。网页不假装自己拥有后台实时抓取能力。

当前演示快照核验于 **2026-08-29**，线索包括：[丁禹兮相关正太扭腰视频](https://www.douyin.com/video/7671684420176555098)、[王鹤棣账号的猫咪表情包四连拍](https://www.douyin.com/user/MS4wLjABAAAABXKH7liti-leErCze90kmSasAohDa7hecZc2_hqHUVmLlbJov3fjQ0uuxXhfXXY8) 和 [“我要验牌 / 给我擦皮鞋”话题页](https://www.douyin.com/shipin/7574246173041559590)。来源只证明该梗在抖音有公开传播线索，不代表人物授权或官方合作。

维护者更新离线快照后运行：

```bash
python scripts/sync_trends.py
python scripts/sync_trends.py --check
```

## 立即体验

打开在线工具：[carpentry-liu.github.io/xianren-zhilu-skill](https://carpentry-liu.github.io/xianren-zhilu-skill/)

只使用预览与分镜时也可以完全离线运行：

```bash
git clone https://github.com/carpentry-liu/xianren-zhilu-skill.git
cd xianren-zhilu-skill
python -m http.server 8765
```

访问 `http://127.0.0.1:8765/`。页面自带一张原创演示照片；选择自己的照片或视频后，文件只通过浏览器的本地对象地址显示。需要直接生成视频时改用上面的 `python server.py`。

## 它能给什么

| 你要做的内容 | 仙人指路给你的结果 |
| --- | --- |
| 还没想好学谁 | 先推荐 3 个人物、对应热梗、适配理由与难度，确认后再展开 |
| 拍一张模仿照 | 身体七个控制点中的三项重点、机位、构图线和道具 |
| 拍或上传短视频 | 本地播放器、起势/转折/定格三镜分镜，以及当前帧参考 |
| 直接生成视频 | 本地密钥代理、4/8/12 秒任务、进度查询和成片播放 |
| 用 AI 修图 | 明确保留本人身份，只改变动作、场景、服装类别与光线的提示词 |
| 自定义热梗 | 复用最接近的镜头模板，再替换人物或场面描述 |
| 准备公开发布 | 一句“致敬 / 二创 / 非本人”的披露说明 |

当前网页包含科比式赛场回眸、张雪峰式讲台开麦、周润发式港风入场、发布会主角，以及本轮抖音快照中的丁禹兮、王鹤棣和皮尔卡松路线。模板使用姓名是为了描述公开场面的动作与表达风格；仓库不包含明星照片、面孔、声音、品牌素材或所谓“本人语录”。网页不会用长相推断“像谁”；三条推荐按可见姿态、服装、道具、场景与可复刻性排序。

## 安装 Skill

将仓库安装到项目级 Skills 目录，避免影响其他工程：

```bash
git clone https://github.com/carpentry-liu/xianren-zhilu-skill.git .agents/skills/xianren-zhilu
```

不同 Agent 宿主使用的目录可能是 `.agents/skills/`、`.codex/skills/` 或其他项目级路径；关键是让宿主能在项目内发现 [`SKILL.md`](SKILL.md)。

调用示例：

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

1. 先区分照片里真实可见的内容与想象；
2. 用户没指定目标时，先给 3 位人物、热梗场面和适配理由，等用户确认；
3. 从脚、胯、肩、手、下巴、视线、呼吸中只选三个高影响修正；
4. 把人物气质翻译成机位、裁切、光线与道具；
5. 对真人模仿保留用户身份，避免脸部和声音克隆；
6. 默认给出可公开使用的二创说明。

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
  A[用户照片] --> B{交付类型}
  T[人物 / 热梗] --> C[场面语言拆解]
  B -->|照片| C
  B -->|短视频| C
  B -->|AI 编辑| C
  C --> D[三个高影响动作]
  C --> E[机位 / 光线 / 道具]
  D --> F[拍摄作战卡]
  E --> F
  F --> G[二创发布说明]
```

仓库保持零前端依赖：

```text
.
├── SKILL.md                     # Agent 入口
├── references/                  # 镜头语言与身份边界
├── agents/openai.yaml           # Skill 展示信息
├── index.html / styles.css      # 本地优先网页工具
├── core.js / app.js             # 可测试规则与浏览器交互
├── server.py                    # 本地静态站与视频 API 密钥代理
├── data/trends.json             # 带来源和核验时间的抖音趋势快照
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
