# Chang 的 Claude 个人使用手册

> 这份手册的目的:让任何一个新的 Claude 会话在 30 秒内"懂你",并且把日常高频场景
> 沉淀成可以直接复用的 prompt 食谱。手册基于 2026-07 对 Gmail、Notion、GitHub
> 的实际扫描和一轮问答整理而成,建议每隔几个月更新一次。

## 怎么用这份手册

1. **一次性配置(推荐,收益最大)**:把下面第 2 节的配置块复制到 `~/.claude/CLAUDE.md`
   (用户级记忆文件,对所有项目生效)。之后每个 Claude Code 会话都会自动读取,
   不需要重复自我介绍。
2. **临时会话**:在 claude.ai 网页版或没有配置文件的环境里,直接把第 1 节的
   "关于我"块贴在对话开头。
3. **按场景查食谱**:第 3–7 节按场景组织,遇到对应任务时直接复制 prompt 修改使用。

---

## 1. 关于我(可直接贴给任何 Claude 会话)

```text
关于我:
- Chang Shen (GitHub: diana12333),数据/ML 方向
- 当前工作重心:LLM agent evaluation —— 设计评估指标、搭建 eval pipeline、
  在 dashboard 上呈现评估分数和 agent 轨迹分析
- 技术栈:Python / Jupyter notebook、SQL / Spark、LLM & Agent 开发(Claude API 等)
- 常用工具:Gmail、Notion(每周 weekly update + 会议纪要)、GitHub
- 语言习惯:中文交流为主,技术术语保留英文;代码、注释、commit message 用英文

回答偏好:
- 先给结论,再给理由;不确定的地方明确说不确定
- 代码给完整可运行的片段,不要伪代码
- 分析类问题先给一个推荐方案,不要罗列一堆选项让我自己挑
```

## 2. 全局配置(复制到 `~/.claude/CLAUDE.md`)

```markdown
# About me
- Chang Shen (GitHub: diana12333). Data/ML engineer working on LLM agent evaluation:
  eval metric design, eval pipelines, dashboards for eval scores and agent trajectories.
- Stack: Python/Jupyter, SQL/Spark, LLM & agent development (Claude API).

# Communication
- Reply in Chinese; keep technical terms in English.
- Code, comments, and commit messages in English.
- Lead with the conclusion/recommendation, then the reasoning.
- Give complete runnable code, not pseudocode.

# Conventions
- Branch naming: diana12333/<feature-description>
- Commits: conventional commits (feat/fix/docs/style + scope)
- Python: prefer uv for dependency management; ruff for format/lint.
```

---

## 3. 工作食谱:Agent Evaluation / 数据分析

### 3.1 评估结果分析

```text
这是我们 agent eval 的一批结果(附 CSV/JSON)。请:
1. 按 task 类型和失败模式聚类,给出 top 3 失败原因及各自占比
2. 挑出 5 个最有代表性的失败 case,逐个分析根因(prompt 问题 / 工具问题 / 模型能力)
3. 给出按预期收益排序的改进建议
输出格式:结论表格 + 每个失败模式一段分析。
```

### 3.2 Eval metric 设计 review

```text
我在为 <场景> 设计评估指标,目前的方案是:<贴指标定义>。
请从这几个角度 review:
- 这个 metric 会被什么样的"投机"行为钻空子(reward hacking)?
- 和人工判断可能在哪里不一致?
- 有没有更鲁棒的替代方案(如 pairwise 对比、LLM-as-judge + rubric)?
```

### 3.3 SQL / Spark 优化

```text
这是一个跑得很慢的 <SQL / PySpark> 任务:<贴代码 + 数据规模 + 分区情况>。
请:1) 指出瓶颈(shuffle / skew / 谓词下推失效 / 小文件等);
2) 给出改写后的完整代码;3) 说明预期改善和验证方法。
```

### 3.4 Notebook 实验整理

```text
把这个实验 notebook 整理成可复用的 Python script:
- 参数抽成 argparse / config
- 保留关键中间结果的日志输出
- 补充 docstring,遵守 ruff 默认规范
```

## 4. GitHub / 开发流程

- **让 Claude review PR**:`请 review 这个 PR:<链接>,重点看正确性和边界情况,
  用中文总结,行级评论用英文。`(Claude Code 会话中可直接用 `/review`)
- **CI 失败自动修**:在 Claude Code 里订阅 PR("帮我盯着这个 PR,CI 挂了就修"),
  它会监听 webhook 事件自动跟进。
- **本仓库(cookbook fork)可用的 slash commands**:`/notebook-review`、
  `/model-check`、`/link-review`。
- **快速起项目**:`用 uv 新建一个 Python 项目,带 ruff + pytest + pre-commit,
  目录结构参考 src layout。`

## 5. 邮件管理方案(Gmail)

现状(2026-07 扫描):近 14 天约 200+ 封收件,90% 以上是促销和自动通知,
现有 label 只有 `Yale` 和 `ByteByteGO`,重要信息容易被淹没。

### 5.1 Label 体系

| Label | 覆盖内容 | 典型发件人 |
|---|---|---|
| `Finance` | 券商成交、银行转账、账单 | robinhood.com, fidelity.com, venmo.com, wellsfargo.com |
| `Orders` | 订单、物流、包裹 | amazon.com (shipment-tracking), usps.com |
| `Newsletters` | 技术/行业订阅 | bytebytego, dailydoseofds.com, substack.com, sfirl.com, seekingalpha.com |
| `Promos` | 促销营销 | trip.com, lululemon, anthropologie, fresh.com 等 |
| `Life` | 健身、本地活动、生活服务 | clubready, myiclubonline, equinox.com, nextdoor.com |
| `Yale`(已有) | 校友邮件 | yale.edu |

### 5.2 一劳永逸:Gmail filter(在 Gmail 设置 → Filters 里创建,自动作用于未来邮件)

```text
Finance:      from:(robinhood.com OR fidelity.com OR venmo.com OR wellsfargo.com)
Orders:       from:(shipment-tracking@amazon.com OR auto-confirm@amazon.com OR usps.com)
Newsletters:  from:(bytebytego.com OR dailydoseofds.com OR substack.com OR sfirl.com OR seekingalpha.com)
Life:         from:(clubreadymail.com OR myiclubonline.com OR equinox.com OR nextdoor.com)
Promos:       建议动作选 "Skip Inbox + Apply label",让促销邮件不再出现在收件箱
```

### 5.3 让 Claude 执行(需先在 claude.ai → Settings → Connectors 重新授权 Gmail)

```text
按我手册里的 label 体系,把近 30 天 inbox 邮件归类打标;
促销邮件顺便 archive。完成后告诉我每类多少封。
```

### 5.4 日常 triage prompt

```text
看一下我今天的 inbox,过滤掉促销和自动通知,把真正需要我处理或值得一读的
邮件列出来:发件人、主题、一句话摘要、建议动作(回复/读/忽略)。
```

## 6. Notion 工作流

现状:有稳定的 Weekly Update 习惯和大量会议纪要(中英混用),但学习笔记
(Spark、系统设计等)比较分散。

### 6.1 Weekly update 自动生成(每周五最有用的一条)

```text
搜索我 Notion 里本周(<日期范围>)的所有 meeting notes 和相关页面,
按我的 "Weekly Work Template" 格式生成本周 weekly update 草稿:
- 工作:按项目分组,每条一句话,突出结论和进展
- 下周计划:从会议 action items 里提取
生成后创建为新页面,标题格式 "2026-Wxx Weekly Update"。
```

### 6.2 会议纪要 → action items

```text
读这页会议纪要:<Notion 链接>,提取所有 action items,
标注负责人和截止时间(没有就标 TBD),按优先级排序。
```

### 6.3 学习笔记归档

```text
把我 Notion 里散落的学习笔记(Spark、系统设计等)整理一个索引页:
按主题分组,每篇一句话摘要 + 链接,放在 <目标位置>。
```

## 7. 学习路径:本 cookbook 精选(按你的 agent eval 背景排序)

1. `tool_evaluation/tool_evaluation.ipynb` —— 工具调用的系统化评估,和你的日常工作最直接相关
2. `patterns/agents/evaluator_optimizer.ipynb` —— evaluator-optimizer 模式,eval 结果反哺 agent 改进
3. `patterns/agents/orchestrator_workers.ipynb` + `basic_workflows.ipynb` —— agent 架构的标准模式
4. `capabilities/text_to_sql/guide.ipynb` —— 带完整 evaluation 目录,SQL 背景看它的 eval 设计很有参考价值
5. `capabilities/classification/guide.ipynb` —— 同样带 evaluation,LLM 分类器的评估方法
6. `claude_agent_sdk/02_The_observability_agent.ipynb` —— 用 Agent SDK 做 observability,和 dashboard 工作相关
7. `observability/usage_cost_api.ipynb` —— API 用量/成本监控

建议节奏:每次会话让 Claude 带你过一个 notebook:
`带我过一遍 <路径>,先讲整体思路,然后逐段解释关键代码,最后我们讨论怎么应用到 agent eval 场景。`

## 8. 一句话指令速查表

| 场景 | 指令 |
|---|---|
| 邮件 triage | 看我今天的 inbox,列出真正需要处理的邮件和建议动作 |
| 周报 | 汇总我本周 Notion meeting notes,按模板生成 weekly update |
| PR review | review 这个 PR,重点正确性和边界情况:<链接> |
| SQL 优化 | 这个查询慢,找瓶颈并给改写:<SQL> |
| eval 分析 | 聚类这批 eval 失败 case,给 top 3 根因和改进建议 |
| 学习 | 带我过一遍 <notebook 路径>,讲思路和关键代码 |
| 起项目 | 用 uv 建 Python 项目,带 ruff/pytest/pre-commit |

## 9. 下一步自动化建议(有稳定订阅后再做)

- **每日邮件摘要 Routine**:工作日早上自动跑一次 5.4 的 triage prompt,推送摘要
- **每周五周报 Routine**:自动执行 6.1,生成 weekly update 草稿等你审阅
- **PR babysitter**:提 PR 后让 Claude 订阅,CI 失败自动修、review 意见自动处理
- **eval 报告模板化**:把 3.1 的分析流程固化成脚本 + prompt,每轮 eval 一键出报告
