# AGENTS.md

这是中文职场经验库。遇到具体任务先查 README.md 的领域入口，遇到表达、分歧或协调问题再查共通方法。保留原有安克决策陪练。这里没有软件构建或测试流程。

## 归档与查找

- 按工作领域保存完整案例。产品设计放在 01_Product-Design/Laxis/，运营月报放在 02_Operations/Newsletter/，经营决策放在 03_Business-Management/Anker/。
- 跨领域方法归入 00_Fundamentals/，与案例双向链接。只保留一份正文。新复盘沿用全库连续编号，更新 Practice-Index.md，按主题匹配场景。
- 工作咨询时先明确目标、事实、分歧、行动人与下一步。区分真实反馈、动机假设和模拟后果。按用户要求区分咨询与现场陪练。
- 下文路径以库根为起点。安克评分规则用于原有决策训练，日常工作记录无需评分。原始扫描件、OCR 和分析见 90_References/Anker/，封存的工具开发记录见 99_Archive/。

## 目录与唯一事实源

- `03_Business-Management/Anker/knowledge/yang-operating-system.md` —— **评分 rubric 唯一出处**（五心法 / AI 协作五心法 / 四个反模式 / 判定-证据-归因制 / 事·断·行·验）。
- `00_Fundamentals/Conflict-Resolution/conflict-translation.md` —— **跨职能冲突（业务 × 产品）心法**：译者框架 Goal→Why→Evidence→Trade-off→Owner、分歧分级、需求=假设、六维标准表；是五心法在冲突场景的投影，评分仍归五心法。
- 安克知识与原始资料：`anker-history.md` / `anker-business-model.md` / `anker-failures.md` / `assessment-raw-ocr.txt`（6 套题 OCR 全文，约 5.4 万字）。
- `03_Business-Management/Anker/scenarios/` —— 场景蓝图 + 答案键（出题与评分的依据）。
- 各领域 `cases/` —— 练习复盘文档；`Practice-Index.md` —— 索引 + 维度追踪 + 跨场成长记录。
- `99_Archive/dev-reference/dev-reflection.md` —— 工具版开发避坑记录。
- `90_References/Anker/archived/` —— 6 份扫描件 PDF 原件（第三方、带代考水印、无标准答案）。
- `90_References/Anker/Anker Principles.md` —— 原始分析长文；结论已沉淀进 `03_Business-Management/Anker/knowledge/yang-operating-system.md`，一般改看后者。

## 陪练流程（详见 `Practice-Index.md`）

1. 用户选场景（或按最弱心法推荐）。
2. agent 做「导演」：渲染场景、扮演角色、随选择给后果。
3. **严格一轮一题**：每轮只呈现当前情境与 A/B/C/D；等待用户选择或自由输入后，才给后果并推进下一决策点。不得提前展示后续情境、评分或答案键。
4. 每个决策点的四个选项都必须逻辑合理、后果不同。没有绝对正确与错误，只有具体场景下更合理的选择；选项间不得有明显优劣，**不设标准答案**。
5. 场终才在对应领域写 `cases/NN-*.md` 复盘并更新 `Practice-Index.md`；练习开始前与进行中不生成复盘文档。

## 对话陪练与文档创作的判定

- 用户说「练习 / 模拟面试 / 一轮一轮 / 我选完再继续」：这是**现场对话陪练**。直接进入第一轮，不创建 `scenarios/` 或 `cases/` 文件。
- 用户明确说「新增场景 / 写场景蓝图 / 保存成文档」：才执行下方「新增场景格式」。
- 需求同时提到「根据项目 instruction / guideline」时，只代表遵守本仓库的出题与评分规则，不等于授权创建文档。

## 误判复盘与防错

曾把用户要求的现场面试练习误判为「新增场景文档」：过度锚定仓库里的场景蓝图格式，忽略用户要按选择逐轮推进；还提前写出全部决策点与答案键，破坏未知后果和真实判断训练。

以后先判定**交互方式**，再准备内容：对话陪练时内部参考 `scenarios/` 与答案键，外部每轮只露出当前情境和四个势均力敌的选项。用户完成整场后，才按其要求生成复盘或案例文件。

## 评分铁律（判定-证据-归因制）

- 每决策点 × 每心法一行四字段：**判定 | 证据 | 归因/缺口**。
- 四级判定词：**命中**（必引证据）/ **偏差**（必写缺件）/ **缺位**（心法缺席，必写补法）/ **冲突**（落入反模式，必归因 ①/②/③/④）。
- 两套维度并列：**五心法**（业务/管理决策）与 **AI 协作五心法**（AI 协作 / 飞行员类场景）；不重复计。
- **禁用数字打分**（伪客观、易误导）；完整定义与理由见 `03_Business-Management/Anker/knowledge/yang-operating-system.md` §7。
- 边界：薪酬 / 价值分配哲学证据不足，勿套用；勿机械认为「永远先调查再行动」——先问「根因是否已知」；网传飞行员细节（时长 / 轮数 / 工具）勿当官方 rubric。

## 案例文档固定结构（8 节）

元信息 / 场景背景 / 决策轨迹表 / 每决策点（情境 → 选择 → 后果 → 判定表）/ 终局复盘（判定汇总 + 每心法一句话诊断 + 短板命名 + 下场建议）/ 失误拆解（**错误卡四问**：危险行为 → 为什么不能接受 → 下一步动作 → 闭卷换场景自测）+ 事·断·行·验 重表达 / 真实历史对照 / Takeaway。

- 语气口语化、像对话；专业术语保留原词（如「技术债」「多租户架构」）但附一句简短人话解释，勿裸用。

## Markdown 排版

- 正文采用「一段一行」：同一段落只占一个物理行，由编辑器负责视觉折行。
- 只在语义结构边界换行：段落空行、标题、列表项、表格行、引用段和代码块。
- 修改 Markdown 时合并段内软换行；不按 80 列或其他固定宽度折行。

## 新增场景格式

照 `03_Business-Management/Anker/scenarios/01-quality-fire.md` 结构：元信息 / 背景 / 人物表 / 决策点（情境 + 选项 A–D + 答案键）/ 历史锚点。用 markdown 蓝图，**不用 JSON**。

- 人物表「你」的角色行按**三合一权责**写（Owner 取舍 + 需求翻译 + 产品结构判断，含问题空间定义），勿写成纯项目管理者；Designer 腿技能锚见 `03_Business-Management/Anker/knowledge/yang-operating-system.md` §9。

## 坑

- `90_References/Anker/archived/` PDF 是**扫描件**，直读无效 → 用 `90_References/Anker/assessment-raw-ocr.txt`；已 OCR 过，勿重复提取。
- CLI 工具版**已封存**，勿主动复活；若真要重做，先读 `99_Archive/dev-reference/dev-reflection.md`（opencode-go 网关端点、Node 优于 Python 等避坑）。
- 试题为第三方材料，无官方标准答案；阳萌式判断来自 `90_References/Anker/Anker Principles.md` + 公开事实的交叉验证，勿当官方答案。
