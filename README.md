# 山东专升本计算机系统笔记

[打开网站](https://mobius-siline.github.io/computer-interaction-notes/)

保留教材11章结构与原题源关联，逐步建设能用于日常学习和做题的详细笔记。现有数据含460个题源标识、220条归并笔记与21条知识补充，共241条；这些是代码记录数量，不表示全站已经逐题核查或完整覆盖考纲。Windows和Office操作按Windows 10 / Office 2016解释；答案是否官方需有发布依据，出现冲突时记录版本、前提和核验来源。

## 2027 年考试入口

首页可按[山东省教育招生考试院公布的考试要求](https://www.sdzk.cn/NewsInfo.aspx?BCID=1195&CID=1133&NewsID=7445)展开 53 项学习导航，也可用 `2023 年第 32 题` 这类写法查找对应笔记。每项都给出推荐学习位置。练习采用简化模型，题源编号沿用整理资料，示例与解题过程供复习使用。

本轮从 v75（`f1aaf226340297efc73cf6e23e1bb304017c0fd3`）更新到 v77。`site.config.json` 中的 `exam` 保存考试年度和原文入口，`years` 表示已有真题年份。`content/syllabus.json` 保存按印刷页编号的考纲导读与段落锚点。`content/syllabus-audit.json`、[综合记录](AUDIT-v71.md)和各章旧记录保留原年度及当时的检查范围。

历史保护按审核过的改动反向校验 v75，[相关测试](tests/v77-integrity.cjs)还会检查当前题源、段落、考纲、搜索与生成物。后续修订请保留历史基线，明确新的改动范围和验证方式。

## 开发

需要Node 24及以上。站点是可直接发布到GitHub Pages的静态HTML、CSS与JavaScript，不需要生产服务器或运行时依赖。

```sh
npm ci
NODE_OPTIONS=--max-old-space-size=6144 npm run check
```

`check`先生成静态页面，再运行行为回归。全量jsdom回归在当前环境使用6GiB Node堆；需要约8GiB可用运行环境，OOM或未执行不能记为通过。只修改内容时可用`npm run build`。开发预览用`npm run dev`，打开`tests/layout.html`可检查手机宽度；Vite只用于开发，发布仍使用静态生成物。生成物随源码提交，CI会检查它们是否一致；CI只检查，不改写或自动提交代码。

## 文件职责

| 文件 | 维护位置与职责 |
|---|---|
| `content/chapter1.json`—`chapter11.json` | 每条笔记唯一的正文记录，保留稳定ID、来源、章节归属、searchAliases别名、related关联、pointGroups分组及有来源边界的workedExamples解析 |
| `content/chapters.json` | 教材目录 |
| `content/comparisons.json` | 13个跨知识点对照主题，逐行引用原笔记 |
| `content/references.json` | 知识点的标准参考来源 |
| `content/legacy-demos.json` | 保留的旧场景步骤或选择元数据；升级为状态模型时删除对应旧定义 |
| `templates/`、`scripts/build.cjs` | 页面模板与确定性构建；按章生成数据和演示包 |
| `generated/`、`chapter*.html`、`index.html` | 生成物，不直接修改 |
| `site.config.json` | 全站资源及内链共用的版本号；构建另为资源生成内容摘要以避免旧缓存 |
| `notes-app.js` | 正文渲染、段落跳转、卡片挂载和保留的旧场景事件 |
| `notes-demo-view.js`、`notes-demo-view.css` | 扩大操作区并保持原DOM、状态与返回焦点；新增模型的紧凑布局 |
| `notes-directory.js` | 单一目录入口、章节切换、分组知识点导航与焦点管理 |
| `notes-chapter-search.js` | 本章搜索、命中段落提示、临时展开来源和查询恢复 |
| `notes-search.js`、`notes-home.js` | 共享搜索规则与缓存、首页结果分页和对照恢复；全站索引在首次查询时载入 |
| `scripts/demo-metadata.cjs` | 构建时读取实际注册的静态标题和任务，不调用模型渲染或动作 |
| `scripts/discovery.cjs` | 从正文生成全站和章内共用的段落索引、双向导航，验证关联与分组完整性 |
| `notes-choices.js` | 页面内单选控件、键盘与焦点行为 |
| `note-labs-runtime.js` | 演示注册、输入分发、重绘、局部画面更新、指针与计时器生命周期、可操作功能区，以及纯文本转义 |
| `src/labs/chapter*/` | 按章维护模型与计算逻辑；原IIFE闭包和两条必要包装链保留 |
| `src/labs/shared/math.js`、`manifest.json` | 少量公共计算、考纲情境对照与章节入口顺序；构建直接拼接，不使用AST或运行时加载器 |
| `simulations.js` | 仍在使用的旧场景，每个场景只保留最终一份定义 |
| `tests/notes-regression.cjs` | 来源、真实页面加载顺序、状态变化与计算边界回归 |
| `tests/layout.html` | 可手动使用的同源布局检查工具，不是学习入口 |

## 继续修改时

1. 编辑对应章节的正文记录和`src/labs/chapterN/`内原模型。不要新增“最后覆盖一次”的内容补丁或重复注册；注册器遇到重复模型或别名会报错。
2. `pointGroups.indices`须覆盖该笔记每个要点且恰好一次。已有 `points` 的 0 基索引属于历史链接契约，展示优化不得插入、删除或重排旧points；卡片可按教学依赖调整节内数组顺序，正文与目录从同一数据生成；优先使用 `pointPresentation` 标题、原文分界和导航元数据。确需改变原语义位置时须先建立兼容映射并验证旧链接。关联必须指向真实ID并写明阅读目的，比较表每行应引用原文。构建验证链接、分组与对照结构。
3. 模型通过`initial/render/action/change`维护状态，`render`只呈现状态。拖动、异步动作和计时可使用运行时提供的钩子，不在模型中另建全局监听或无人清理的计时器。
4. 用户输入必须用`NOTE_LABS.ui.esc`纯转义，不能先解码用户写入的实体。重置先卸载旧模型；收起取消未完成的手势并恢复已提交画面。
5. 增加或修正行为时，测试实际可观察结果和重要边界。测试从章节HTML读取脚本顺序，避免另维护一套与生产不同的入口。
6. 修改`site.config.json`版本号，运行构建与回归，提交源码和生成物。GitHub Pages继续从原仓库发布。

每章只加载本章正文和演示模型；首页的全站搜索索引在首次查询时下载。正文统一完整展示，不保存阅读模式。章节切换与本章知识点共用一个目录面板，章节链接可直接打开或在新标签页打开。

计时模型用`frameKey`描述布局边界，通过`patchFrame`和`ui.patchRegions`更新明确指定的动态区域；跨页、结束或布局改变仍执行完整渲染。不能把输入区交给局部更新，也不能省略模型自己的事件钩子。新增模型后须同步manifest章节归属和回归。

断线恢复检查与局部修复见[AUDIT-v48.md](AUDIT-v48.md)。内容审校、13条考纲补充与卡片改造见[AUDIT-v47.md](AUDIT-v47.md)。目录、阅读简化与连续操作修复见[AUDIT-v46.md](AUDIT-v46.md)。整体内容和模型结构改版见[AUDIT-v45.md](AUDIT-v45.md)。前轮手机交互复核见[AUDIT-v44.md](AUDIT-v44.md)，更早记录见[docs/HISTORY.md](docs/HISTORY.md)；旧文件名及测试数量仅反映当时状态。

演示仍是围绕考点的局部教学模型；来源登记齐全不等于覆盖完整考纲，也不等同于完整Office软件。

## 内容长期质量规则

1. 先核实实际可读取的来源和完整相关范围。ZIP检查包内文件，图片、表格和批注查看原图；“定位到文件”“读到片段”和“核查相关完整范围”分别记录。年份、课次、软件版本不能靠名称猜测。
2. 考纲定边界，课件与转写还原课堂覆盖，原卷连同选项确定做题所需细节。AI笔记和旧统计矩阵只作候选；保留正确解释、纠正错误，缺证据就明确待核。不把未署名参考答案称为官方答案。
3. 定义应讲清对象、区别与边界；操作应讲清前提、入口、步骤、结果与限制；规则应有完整例子和反例。无需给每条堆固定栏目，也不以“七年没考”删除必要知识。“所有、只能、一定、不能撤销”等表述必须限定对象、版本和条件。
4. 正文唯一维护在 `content/chapterN.json`。沿用稳定知识ID与已有段落锚点，细节优先追加并分组；变更既有收藏、错题、进度关联前先设计兼容方案。私有逐点来源映射是审计快照，不是另一份可独立编辑的知识库。
5. 内容验收与代码验收分开。构建、测试和卡片数量不证明知识完整；网页模型通过测试不等于真实Windows/Office实测。不能为通过测试删有效断言或降低检查标准。
6. 详细正文保持直接可读，重要限制不藏在来源区；来源、争议放在学习正文之后。只修当批小节所需布局和交互，不顺势做全站重构。原始课件、课堂转写、个人月考及摘录不进公开仓库。
7. 每批完成一个完整小节即验收并停止。进度记录列范围、文件、证据、待核项与下一批入口；断线后先读记录，再对照Git和实际运行恢复，禁止整体回退方便重做。

2.3历史专项：[CONTENT-ROUND1.md](CONTENT-ROUND1.md)。Word与第一章历史记录：[CONTENT-ROUND2.md](CONTENT-ROUND2.md)。Windows当前维护入口：[CONTENT-WINDOWS.md](CONTENT-WINDOWS.md)。

v51展示修整记录：[READABILITY-v51.md](READABILITY-v51.md)。v57/v58等开发回合的状态见各自历史记录。此前各版本的测试数量与“尚未发布”保留在对应历史记录中，不代表当前发布状态。
