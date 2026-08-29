# 剪映 MCP 交接

只在用户已经确认人物、拍法和分镜后读取。本页描述如何把已确认方案安全交给剪映专业版；它不代表仓库已内置或官方认可任何第三方 MCP。

## 研究结论（核验于 2026-08-29）

没有检索到剪映、CapCut 或字节跳动官方发布的剪映时间线编辑 MCP。CapCut 的 “AI API” 页面是产品能力介绍，不是公开的剪辑开发者 API；字节跳动 GitHub 组织中也未发现官方剪映 MCP。

当前优先评估的社区方案是 [`Xanthus-Sanslab/jianying-ai-mcp`](https://github.com/Xanthus-Sanslab/jianying-ai-mcp)：它直接面向剪映专业版，提供能力查询、素材分析、`build_draft` 和默认 `dry_run`，并声明不会覆盖同名草稿。它的公开提交与采用量仍很低，因此只能标为**实验性适配**，版本不同必须先用样例验证。

功能更广的备选是 [`hey-jian-wei/jianying-mcp`](https://github.com/hey-jian-wei/jianying-mcp)，支持视频、音频、文字、转场、滤镜、蒙版、关键帧和特效；其公开文档未展示与首选方案同等明确的 dry-run 与防覆盖约束，因此接入时必须额外复制草稿并人工备份。只支持 CapCut 国际版、明确拒绝剪映草稿的项目不能作为本 Skill 的剪映后端。

## 适配原则

- 第三方 MCP 只能安装在当前项目或独立虚拟环境，不写入全局 Agent 配置。
- 默认创建带时间戳的新草稿，例如 `仙人指路-张雪峰式-20260829-1530`；永不覆盖现有草稿。
- 默认不加载 `videoeditor.dll`、`jy-draftc.exe` 或任何加密草稿读取组件。本流程从素材新建草稿，不需要读取既有加密草稿。
- 不在剪映运行中写草稿；若后端能检测进程，必须把告警视为阻断条件。
- 不自动导出、不自动发布，也不把“已写草稿”称为“已生成成片”。
- MCP 不可用时只交付编辑清单与人工导入步骤，明确说明没有调用剪映。

## 四步调用协议

1. **能力与素材检查**：调用后端的能力查询工具，再分析本地视频源；确认剪映版本、画布、帧率、素材路径和可用工具。不要上传完整素材到远程服务，除非用户明确授权。
2. **只读预检**：生成工具无关的编辑清单，调用 `build_draft` 或等价工具并设置 `dry_run=true`。预检失败时停止，不尝试真实写入。
3. **写入确认**：展示新草稿名、目标目录、素材映射、轨道数量、预计时长、后端版本告警和不支持项，询问“确认写入这个剪映新草稿吗？”。
4. **新草稿写入**：只有用户明确确认后才设置 `dry_run=false`。写入后报告草稿路径，让用户在剪映中人工检查字幕、节奏、转场和授权素材。

## 工具映射

| 目的 | 首选工具 | 无该工具时 |
| --- | --- | --- |
| 查询版本与能力 | `get_jianying_capabilities` | 列出 MCP tools 并人工核对 README |
| 分析原视频 | `analyze_video_source` | 使用本地 `ffprobe` / 代表帧，只读 |
| 保存观察结果 | `save_video_observations` | 写入当前会话的编辑清单 |
| 草稿预检 | `build_draft(dry_run=true)` | 不写草稿，仅交付 JSON/表格 |
| 草稿写入 | `build_draft(dry_run=false)` | 停止并说明后端不兼容 |

不要根据相似的工具名猜参数。先读取已连接 MCP 的 schema，再把编辑清单映射到真实字段。

## 编辑清单最小字段

```json
{
  "project_name": "仙人指路-目标式场面-YYYYMMDD-HHmm",
  "canvas": { "width": 1080, "height": 1920, "fps": 30 },
  "sources": [
    { "id": "source-01", "path": "D:/absolute/path/video.mp4" }
  ],
  "timeline": [
    {
      "shot": "01",
      "source_id": "source-01",
      "source_in_ms": 0,
      "source_out_ms": 1800,
      "timeline_start_ms": 0,
      "subtitle": "示例字幕",
      "transition": "none"
    }
  ],
  "disclosure": "致敬式二创，非本人"
}
```

真实路径、入出点和字幕必须来自用户确认后的素材与分镜，不得保留示例值冒充分析结果。
