# Cognition Frontend MVP Design // 认知前端 MVP 设计

## Goal // 目标
- Build a lightweight local-first frontend for the cognition workflow. // 为认知工作流构建轻量级、本地优先的前端应用。
- Keep human-in-the-loop: user and assistant continue collaborating in chat. // 保留“人在环中”模式：用户与助手通过聊天持续协作。
- Persist each learning round as local JSON files for replay and comparison. // 将每一轮学习过程以本地 JSON 文件形式持久化，支持回放和对比。

## Scope (MVP) // 范围（MVP 阶段）
- Three pages: // 三个核心页面：
  - Input Desk: upload/paste inputs and generate input package. // 输入工作台：上传/粘贴输入内容，生成输入包。
  - Action Desk: load/save action card and submit execution results. // 操作工作台：加载/保存操作卡片，提交执行结果。
  - Archive Desk: browse rounds and compare with previous round. // 归档工作台：浏览历史轮次，与上一轮内容对比。
- Data location: // 数据存储路径：
  - `study/workspace/session.json`
  - `study/workspace/rounds/round-XXX/{input-package.json,action-card.json,diagnosis.json,submission.json}`

## Architecture // 架构
- Stack: Next.js App Router + TypeScript + Tailwind. // 技术栈：Next.js App Router + TypeScript + Tailwind。
- Server-side file APIs under `src/app/api/*` using Node `fs/promises`. // 服务端文件接口：在 `src/app/api/*` 下基于 Node `fs/promises` 实现。
- Shared utilities: // 通用工具函数：
  - round id and path helpers // 轮次 ID 与路径辅助函数
  - safe JSON read/write with defaults // 带默认值的安全 JSON 读写方法
  - simple validation and normalization // 轻量的数据校验与标准化处理

## Data Flow // 数据流程
1. Input Desk // 输入工作台
   - Upload files and/or paste text. // 上传文件或粘贴文本内容。
   - Save pasted text into `materials/source-XXX.md`. // 将粘贴的文本保存至 `materials/source-XXX.md`。
   - Generate `input-package.json` for target round. // 为目标轮次生成 `input-package.json`。
2. Action Desk // 操作工作台
   - Load `action-card.json` and allow edits. // 加载 `action-card.json` 并允许编辑。
   - Submit `submission.json` (text/table/code/image paths). // 提交 `submission.json`（包含文本/表格/代码/图片路径）。
3. Archive Desk // 归档工作台
   - List all rounds by directory scan. // 扫描目录列出所有轮次。
   - Open selected round details. // 打开选中轮次的详情页。
   - Compare selected round with previous round on key fields. // 对比选中轮次与上一轮次的核心字段。

## Error Handling // 错误处理
- Missing round files: show empty defaults and allow creation. // 缺失轮次文件：展示空默认值并允许创建。
- Invalid JSON: surface readable error and keep app responsive. // 无效 JSON：展示易读的错误信息，保证应用响应正常。
- Unsupported upload type: reject with explicit message. // 不支持的上传类型：明确提示并拒绝上传。

## Acceptance Criteria // 验收标准
- User can create round input package from uploaded/pasted content. // 用户可基于上传/粘贴的内容创建轮次输入包。
- User can save action card and submission for a round. // 用户可保存某一轮次的操作卡片和提交内容。
- User can browse historical rounds and view previous-round differences. // 用户可浏览历史轮次，并查看与上一轮的差异。
- All outputs are persisted under `study/workspace` and survive reloads. // 所有输出内容持久化存储在 `study/workspace` 目录下，刷新后不丢失。

## Non-goals // 非目标范围
- No model API integration. // 不集成模型 API。
- No auth/multi-user concerns. // 不考虑鉴权/多用户场景。
- No database; local filesystem only. // 不使用数据库，仅依赖本地文件系统。