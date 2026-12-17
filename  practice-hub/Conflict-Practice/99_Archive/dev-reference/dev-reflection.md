> 本文保留封存时的目录说明。现行路径见[全库导航](../../README.md)。

# 开发踩坑复盘（Dev Reflection）

> 用途：**仅面向「以后把这套安克模拟做成工具」的开发参考**。
> 记录时间：2026-10-05 · 当前结论：采用「聊天陪练 + 案例文档」，工具版暂缓。
> 本页保留全部技术发现，避免将来重做时重复踩坑。

## 1. 目标与最终形态
- 目标：模拟安克工作环境，让用户练习阳萌式决策。
- 最初方案：CLI 工具（全实时制，LLM 驱动场景/角色/复盘）。
- 踩坑密度高 + 教学收益不匹配，转为「聊天陪练 + 每场一份案例文档」；工具版封存。

## 2. 踩坑记录（按发现顺序）

### 坑 1：python3 被 Xcode 许可拦截
- 现象：`python3 --version` 报 "You have not agreed to the Xcode license"；连带 `brew install` 也失败。
- 解决：改用 **Node v24**（系统已装）。Node 自带全局 `fetch`，零依赖即可调 OpenAI 兼容 API。
- 经验：这台机器上 **Node 比 Python 省事**；任何需要编译的工具（如 brew 装 tesseract）会被 Xcode 许可挡住。

### 坑 2：模型读不了 PDF，且 PDF 是扫描件
- 现象：read 工具报 "this model does not support pdf input"。
- 尝试：`pdftotext`（poppler 已装）只抽出水印文字，正文是图片。
- 关键发现：6 份 PDF 是**扫描件**，且带「专业考试助攻代做 VX:offer66688」代考广告水印——属第三方无标准答案材料。
- 解决：`pdftoppm` 转图（180dpi）→ `tesseract.js`（npm，chi_sim）OCR，成功提取约 5.4 万字符，存为 `90_References/Anker/assessment-raw-ocr.txt`。
- 经验：**处理 PDF 前先判断是否扫描件**；OCR 用纯 JS 的 tesseract.js 以避开 brew 编译。

### 坑 3：DeepSeek key 余额为 0
- 现象：`api.deepseek.com` 返回 402 "Insufficient Balance"。
- 结论：`~/.local/share/opencode/auth.json` 里的 deepseek key 有效但没钱。

### 坑 4：opencode 网关端点与请求头（最耗时的一条）
- 现象：opencode-go key 打 `https://api.opencode.ai/v1/...` 全部返回 200 + "Not Found"。
- 排查：从 `~/.cache/opencode/models.json` 找到 provider 定义，真端点 = **`https://opencode.ai/zen/go/v1`**（不是 `api.opencode.ai`）。
- 关键：该网关 OpenAI 兼容，但**必须**带请求头 `x-opencode-session: <任意会话ID>`（否则 400 MissingSessionID）；官方还要求自定义 `User-Agent`（勿用通用 SDK 名）。
- 可用模型（Go 套餐）：`deepseek-v4-pro`（质量最高）、`deepseek-v4.1-flash`（便宜）、`glm-5.x`、`kimi-k3` 等。
- 经验：**这是将来做工具最值钱的一条**——base + 双请求头即可复用现有 key。

### 坑 5：CLI 管道输入触发 readline 关闭
- 现象：非 TTY 管道喂输入时，`readline` 在 `question` 前已遇 EOF，抛 "readline was closed"。
- 解决：抽象输入层 `makeInput()`——非 TTY 时一次性读 stdin 进队列，TTY 时用 readline。
- 经验：CLI 测试若用管道喂输入，务必做 TTY / 管道双分支。

## 3. 为何从「CLI 工具」转向「聊天陪练 + 案例文档」
- 教学收益：聊天版能实时顺着用户选择给最贴切场景与思路（已实战验证）；CLI 版还要继续调、要开终端、依赖网关策略。
- 用户目标：学习 + 复盘，非交付工具。
- 结论：CLI 封存；把有效资产（知识库 + 场景蓝图 + 评分标准）转为可读文档继续用。

## 4. 若将来重做工具 · 避坑清单
1. 用 Node（自带 fetch），别用 Python（Xcode 许可）。
2. 复用 opencode-go key：base=`https://opencode.ai/zen/go/v1`，模型 `deepseek-v4-pro`，请求头 `x-opencode-session` + 自定义 `User-Agent`。
3. 输入层做 TTY / 管道双分支。
4. PDF 材料先判扫描件；OCR 用 tesseract.js。
5. 场景用可读 markdown 蓝图（背景/人物/决策点[情境+选项+答案键]/历史锚点），别用 JSON（难维护）。
6. 评分用符号制（✓/△/✕），别造伪客观数字。

## 5. 现有可复用资产
- `knowledge/`：历史 / 商业模式 / 失败案例 / 阳萌操作系统 / 6 套题 OCR。
- `scenarios/`：场景蓝图（可扩展）。
- `cases/`：练习案例与复盘。
- 评分标准出处：`03_Business-Management/Anker/knowledge/yang-operating-system.md` 的五心法。
