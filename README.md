# Vibe Cookbook

把写代码时反复遇到的问题，整理成能带进下一个项目的做法。

[浏览 Playbook 的 Cookbook 专栏](https://playbook.fdeweekly.com/#cookbook) · [001 界面评审](#ui) · [002 交互动效](#motion)

<a id="ui"></a>
## 001 · 去掉界面里的「AI 味」

[打开交互清单和 10 组对照](https://playbook.fdeweekly.com/cookbook/unslop-ui/) · [项目规则](skills/unslop-ui/SKILL.md) · [离线页面](skills/unslop-ui/index.html)

以订单列表为例。客服打开页面，要先找出哪一单延误了。首屏如果摆满汇总卡，每行又有彩条和绿色「准时」徽章，异常反而难找。先展示订单，把正常状态写成普通文字，只突出「延误」。如果用户是看履约趋势的主管，汇总图就有理由保留。

### 开工前，给 AI 一个具体任务

直接复制下面这段，换掉第一行的角色、任务和约束。无需安装。

> 给客服做订单列表，首要任务是找到延误订单并打开详情。保留订单号、承诺时间和退款入口。
>
> 先说明首屏保留什么、用户如何完成任务，再实现。沿用现有组件。去掉无含义的彩条、重复说明、口号和无关统计。用文字指出异常，按钮写具体动作，关键后果放在按钮旁边。避免堆叠弹窗。单一动作的行可整行进入，退款等独立操作不要误触。给媒体预留空间，加载占位匹配最终布局。用窄屏、长文本、键盘和慢加载检查，列出未验证的项目。

### 让项目记住这些规则

把 10 条检查和复测步骤放在 **SKILL.md**，用 **AGENTS.md** 约定什么时候执行。**DESIGN.md** 只记录这个产品长期成立的设计决定。新项目还没有这些决定时，可以先不建。

在目标项目根目录执行下列命令，将规则复制进项目。遇到已有同名文件时先比较内容。

```sh
mkdir -p .agents/skills/unslop-ui
curl -fsSL --no-clobber https://raw.githubusercontent.com/sungitly/vibe-cookbook/main/skills/unslop-ui/SKILL.md -o .agents/skills/unslop-ui/SKILL.md
```

把下面一句追加到项目已有的 `AGENTS.md` 或 `CLAUDE.md`。也可以把它直接发给能读取项目文件的助手。

> 新建、修改或评审 UI 时，先读项目的 DESIGN.md（如有），再按 .agents/skills/unslop-ui/SKILL.md 执行。项目已有的设计约定优先。交付前列出发现的问题、复测证据和未验证项。

当团队确认某条设计取舍后，再写进 `DESIGN.md`。例如：

> 订单列表以定位延误为首要任务。正常状态用普通文字，延误用警示色并写明延误时长。订单号进入详情，退款是独立按钮。主管的趋势页保留汇总图。

### 提交前，用真实页面复查

1. 打开[评审页](https://playbook.fdeweekly.com/cookbook/unslop-ui/)，填入项目和页面名，边看实际页面边记录。状态和备注只保存在当前浏览器。离线使用可下载本目录下的 HTML 并双击打开。
2. 选择「需修改」，在备注里写明位置和复现步骤，例如「订单列表，按 Tab 无法进入详情」。复制修复指令交给 AI。
3. 用同一批数据复测，再把完整评审结果贴进 PR。没有运行过的检查保持未检查。

后续条目沿用 `skills/<名称>/`，每条提供一份可独立阅读的规则和演示。本站的[发布副本](https://github.com/sungitly/fde-playbook/tree/main/playbook/cookbook/unslop-ui)随 Playbook 构建；更新页面时需同步该副本。

参考 [@gkurttech 的原视频](https://x.com/gkurttech/status/2136014514784989589) 和 [Flavio Copes 的交互演示](https://flaviocopes.com/unslop-ui)。公开示例以 HTML 和 CSS 重新制作。

<a id="motion"></a>
## 002 · 让交互动效跟得上操作

[试用 8 个示例](https://playbook.fdeweekly.com/cookbook/interaction-motion/) · [项目规则](skills/interaction-motion/SKILL.md) · [离线页面](skills/interaction-motion/index.html)

例如，用户连续切换两次日期，柱状图应该从当前画面继续变化。打开第 6 个示例连续切换，确认底边不动，再复制该条提示词给 AI。只挑与当前任务相关的动效。

在项目根目录安装，已有同名文件时先比较。

```sh
mkdir -p .agents/skills/interaction-motion
curl -fsSL --no-clobber https://raw.githubusercontent.com/sungitly/vibe-cookbook/main/skills/interaction-motion/SKILL.md -o .agents/skills/interaction-motion/SKILL.md
```

在 `AGENTS.md` 里追加以下内容。

> 开发或评审交互动效时，先读 DESIGN.md（如有），再按 .agents/skills/interaction-motion/SKILL.md 选择对应示例。验证快速重复操作、键盘和减少动态效果，报告未验证项。

参考 [视频号「叨叨」](https://weixin.qq.com/sph/ATiEjSE0zK) 与 [Jimsir 的整理](https://jimsir.com/archives/202612163464.html)。示例和提示词重新编写。
