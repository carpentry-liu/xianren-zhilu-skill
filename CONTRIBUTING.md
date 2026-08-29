# Contributing

感谢你帮助“仙人指路”覆盖更多人物和热梗场面。

## 新增模板

模板应该描述可观察、可执行的场面语言：

- 一条最高影响动作；
- 脚、肩、手、下巴或视线中的具体控制点；
- 机位、裁切与光线；
- 一到两件非品牌道具；
- 不冒充本人的二创说明。

不要提交真人照片、声音样本、品牌素材、长篇原话、面孔克隆提示或未经核验的私人信息。人物姓名只能用于描述公开场面和创作灵感。

## 提交前

```bash
node --check core.js
node --check app.js
node tests/test_core.js
python -m unittest discover -s tests -v
```

使用 Conventional Commits，例如：

```text
feat(templates): add interview reaction pose
fix(upload): reject oversized local images
docs(safety): clarify parody disclosure
```

