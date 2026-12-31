# 002 · 让交互动效跟得上操作

[试用 8 个示例](https://playbook.fdeweekly.com/cookbook/interaction-motion/) · [项目规则](SKILL.md) · [离线页面](index.html)

例如，用户连续切换两次日期，柱状图应该从当前画面继续变化。打开第 6 个示例连续切换，确认底边不动，再复制该条提示词给 AI。只挑与当前任务相关的动效。

## 试一条提示词

> 切换日期时，按小时复用柱状图的柱子。底边和横轴保持不动。用 500ms 从当前高度过渡到目标高度。连续改选不要归零，开启减少动态效果时直接显示结果。

## 让项目记住这些规则

在项目根目录安装，已有同名文件时先比较。

```sh
mkdir -p .agents/skills/interaction-motion
curl -fsSL --no-clobber https://raw.githubusercontent.com/sungitly/vibe-cookbook/main/skills/interaction-motion/SKILL.md -o .agents/skills/interaction-motion/SKILL.md
```

在 `AGENTS.md` 里追加以下内容。

> 开发或评审交互动效时，先读 DESIGN.md（如有），再按 .agents/skills/interaction-motion/SKILL.md 选择对应示例。验证快速重复操作、键盘和减少动态效果，报告未验证项。

## 提交前复查

在动画尚未结束时再次切换，用键盘重复操作，再开启减少动态效果。记录出错的位置和操作顺序，用「复制修复指令」生成针对该问题的提示词。

参考 [视频号「叨叨」](https://weixin.qq.com/sph/ATiEjSE0zK) 与 [Jimsir 的整理](https://jimsir.com/archives/202612163464.html)。示例和提示词重新编写。

[← 返回目录](../../README.md)
