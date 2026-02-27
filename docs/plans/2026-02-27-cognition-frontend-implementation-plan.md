# Cognition Frontend Full Implementation Plan // 认知前端完整实现计划

> **开发管理规范**
> - **每阶段开发流程**：
>   1. 检查现有代码是否满足任务要求
>   2. 如满足则标记完成，如不满足则开始开发
>   3. 开发完成后测试验证（`npm run dev`）
>   4. 测试通过后再提交 git
>   5. 提交信息格式：`feat: [任务描述]`
>   6. 进行下一阶段

> **基于 cognition-implementation-plan.md 和 cognition-learning-control-plan.md 完整功能展开**
> // 结合两个计划文档的完整功能需求

**Goal:** Build a comprehensive cognition learning frontend supporting the full workflow from input to diagnosis. // 目标：构建支持从输入到诊断完整流程的认知学习前端。

**Architecture:** Next.js App Router with server APIs that read/write files under `study/workspace`. // 架构：使用 Next.js App Router 配合服务端 API 读写 `study/workspace` 目录下的文件。

**Tech Stack:** Next.js, React, TypeScript, Tailwind, Node fs/promises // 技术栈：Next.js、React、TypeScript、Tailwind、Node fs/promises

---

## Phase 1: Foundation // 基础阶段

### Task 1: Scaffold app layout and navigation // 任务 1：搭建应用布局与导航

**Files:** // 涉及文件：
- Modify: `frontend/src/app/layout.tsx`
- Modify: `frontend/src/app/page.tsx`
- Modify: `frontend/src/app/globals.css`

**Step 1: Create shell layout with top nav links** // 步骤 1：创建带顶部导航链接的基础布局壳  
**Step 2: Replace default landing page with dashboard links** // 步骤 2：将默认落地页替换为工作台导航链接  
**Step 3: Add lightweight styling variables for clean readable UI** // 步骤 3：添加轻量样式变量，打造简洁易读的 UI

---

### Task 2: Implement shared data helpers and types // 任务 2：实现通用数据工具与类型定义

**Files:** // 涉及文件：
- Create: `frontend/src/lib/workspace.ts`
- Create: `frontend/src/lib/types.ts`

**Step 1: Add round id and path helper functions** // 步骤 1：添加轮次 ID 与路径辅助函数  
**Step 2: Add safe JSON read/write helpers** // 步骤 2：添加安全的 JSON 读写辅助函数  
**Step 3: Define core data types** // 步骤 3：定义核心数据类型

```typescript
// types.ts 需要定义以下类型
interface KnowledgeStatus {
  chapter: string;      // 章节
  section: string;      // 小节  
  point: string;        // 知识点
  status: '✓' | '○' | '✗';  // 知识状态
}

interface QALog {
  question: string;     // 问题
  userAnswer: string;   // 用户原始回答
  aiFeedback?: string;  // AI反馈
}

interface ActionCard {
  roundId: string;
  uniqueGoal: string;
  keyInsight: string;
  minPractice: { input: string; action: string; output: string };
  completionCriteria: string;
  resultEvidence: string;
  differenceFromPrevious: string;
  nextRoundAction: string;
}

interface DiagnosisReport {
  roundId: string;
  currentGap: 'understanding' | 'judgment';
  coveragePercent: number;
  mainBlocker: string;
  valuableInsight: string;
  nextRoundStrategy: string;
}

interface ControlConsole {
  taskId: string;
  learningTarget: string;
  currentPhase: 'start' | 'alignment' | 'execution' | 'block' | 'review' | 'reflection';
  dependencyStatus: 'unsatisfied' | 'satisfied';
  riskLevel: 'low' | 'medium' | 'high';
  cognitionHeat: number;      // 0-10
  learningFatigue: number;   // 0-10
  nextKeyAction: string;
}

interface GateScore {
  gate1_cognition: number;   // 0-2
  gate2_action: number;      // 0-2
  gate3_insight: number;      // 0-2
  gate4_direction: number;   // 0-2
  total: number;
  passed: boolean;
}
```

---

### Task 3: Implement workspace APIs // 任务 3：实现工作台 API 接口

**Files:** // 涉及文件：
- Create: `frontend/src/app/api/session/route.ts`
- Create: `frontend/src/app/api/input-package/route.ts`
- Create: `frontend/src/app/api/action-card/route.ts`
- Create: `frontend/src/app/api/submission/route.ts`
- Create: `frontend/src/app/api/archive/route.ts`
- Create: `frontend/src/app/api/knowledge-status/route.ts`
- Create: `frontend/src/app/api/qa-log/route.ts`
- Create: `frontend/src/app/api/diagnosis/route.ts`
- Create: `frontend/src/app/api/control-console/route.ts`

**Step 1: Build GET/POST session endpoints** // 步骤 1：实现会话的 GET/POST 接口端点  
**Step 2: Build upsert endpoints for all data types** // 步骤 2：实现所有数据类型的新增/更新接口端点  
**Step 3: Build archive list/detail endpoint** // 步骤 3：实现归档列表/详情接口端点

---

## Phase 2: Input Module // 输入模块

### Task 4: Input Desk Page (Step 1) // 任务 4：输入工作台页面

**Files:** // 涉及文件：
- Create/Modify: `frontend/src/app/input/page.tsx`

**Step 1: Add form for round/goal/constraints** // 步骤 1：添加轮次/目标/条件输入表单
- 轮次 ID（自动生成或手动输入）
- 本轮目标（1句话）
- 条件：时间/工具/能力

**Step 2: Add file/text upload area** // 步骤 2：添加文件/文本上传区域
- 支持粘贴文本
- 支持上传文件

**Step 3: Save materials and generate input-package** // 步骤 3：保存素材并生成 input-package.json
- 文本保存至 `materials/source-XXX.md`
- 生成 `input-package.json`

**Step 4: Show success/error feedback** // 步骤 4：展示操作成功/失败的反馈提示

---

## Phase 3: Cognition Module // 认知推导模块

### Task 5: Mind Map & Knowledge Status Page (Step 2.1 - 2.2) // 任务 5：思维导图与知识状态页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/cognition/mindmap/page.tsx`

**Step 1: AI generates 3-level mind map** // 步骤 1：AI生成3级思维导图
- Level 1: 章节
- Level 2: 小节
- Level 3: 知识点
- 使用 AI 调用生成（预留接口）

**Step 2: Render mind map with collapsible tree** // 步骤 2：渲染可折叠的思维导图树
- 支持展开/收起
- 高亮当前选中节点

**Step 3: Add knowledge status marking** // 步骤 3：添加知识状态标记功能
- 点击节点标记 ✓/○/✗
- 状态持久化到 `knowledge-status.json`

**Step 4: Show status summary** // 步骤 4：展示状态汇总
- ✓ 多少 / ○ 多少 / ✗ 多少
- 覆盖率百分比

---

### Task 6: QA Verification Page (Step 2.3) // 任务 6：问答验证页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/cognition/qa/page.tsx`

**Step 1: Load knowledge status and filter questions** // 步骤 1：加载知识状态，过滤出问题（○ 和 ✗）
- 按由易到难排序

**Step 2: Display Q&A interface** // 步骤 2：展示问答界面
- 显示问题（单选/多选/简答）
- 用户输入回答

**Step 3: Record user original answer** // 步骤 3：记录用户原始回答
- 完整保留用户思考过程
- 保存至 `qa-log.md`

**Step 4: AI feedback after each answer** // 步骤 4：每次回答后 AI 反馈
- 正确：确认通过
- 错误：解释并追问

**Step 5: Progress tracking** // 步骤 5：进度追踪
- 已完成 / 总数
- 100% 后提示进入 Gate 0

---

### Task 7: Gate 0 Alignment Page (Step 3) // 任务 7：Gate 0 对齐页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/cognition/gate0/page.tsx`

**Step 1: Display coverage check** // 步骤 1：展示覆盖率检查
- 覆盖率 100% 进度条
- 知识状态汇总（✓/○/✗ 各多少）

**Step 2: Show uncovered points** // 步骤 2：展示未覆盖的点
- 未解释部分列表

**Step 3: Pass/Fail decision** // 步骤 3：通过/失败判定
- 通过：进入 Step 4
- 不通过：返回 Step 2.3

---

### Task 8: Min Practice Design Page (Step 4) // 任务 8：最小实践设计页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/cognition/practice/page.tsx`

**Step 1: Input/Action/Output form** // 步骤 1：输入/动作/输出表单（三栏）
- 输入：
- 动作：
- 输出：

**Step 2: Constraints checklist** // 步骤 2：约束检查清单
- 可观测：结果可看见
- 可复现：步骤可重做
- 可对比：能和上一轮比较

**Step 3: Time estimate & criteria** // 步骤 3：时间估计与完成判据
- 预计时长：
- 完成判据：

---

## Phase 4: Execution Module // 执行模块

### Task 9: Execution & Evidence Page (Step 5) // 任务 9：执行与证据页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/execution/page.tsx`

**Step 1: Display min practice task** // 步骤 1：展示最小实践任务

**Step 2: Result evidence input** // 步骤 2：结果证据输入
- 文本输入
- 支持截图/文件上传

**Step 3: Record original answer** // 步骤 3：记录用户原始回答

**Step 4: Difference from previous round** // 步骤 4：与上一轮差异
- 自动拉取上一轮对比

---

### Task 10: Auto-generate Output Documents (Step 5.1) // 任务 10：自动生成输出文档

**Files:** // 涉及文件：
- Modify: `frontend/src/app/api/*` 相关接口

**Step 1: Generate action-card.md** // 步骤 1：生成 action-card.md
- 保存路径：`workspace/rounds/<round-id>/action-card.md`

**Step 2: Generate diagnosis-report.md** // 步骤 2：生成 diagnosis-report.md
- 保存路径：`workspace/rounds/<round-id>/diagnosis-report.md`

**Step 3: Generate knowledge-status.json** // 步骤 3：生成 knowledge-status.json
- 保存路径：`workspace/rounds/<round-id>/knowledge-status.json`

**Step 4: Generate qa-log.md** // 步骤 4：生成 qa-log.md
- 保存路径：`workspace/rounds/<round-id>/qa-log.md`

---

## Phase 5: Feedback Module // 反馈模块

### Task 11: Feedback & Next Round Page (Step 6) // 任务 11：反馈与下一轮页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/feedback/page.tsx`

**Step 1: New insight input** // 步骤 1：新洞见输入
- 至少1条

**Step 2: Guide next round** // 步骤 2：指导下一轮
- 是否可指导下一轮（是/否）
- 下一轮唯一动作

---

## Phase 6: Control Module // 控制模块

### Task 12: Control Console Page // 任务 12：总控制台页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/control/console/page.tsx`

**Step 1: Task info form** // 步骤 1：任务信息表单
- 任务 ID
- 学习对象
- 当前阶段（启动/对齐/执行/阻塞恢复/验收/复盘）
- 依赖状态（未满足/已满足）
- 风险等级（低/中/高）

**Step 2: Heat & fatigue sliders** // 步骤 2：热度与疲劳滑块
- 认知热度（0-10）
- 学习疲劳（0-10）

**Step 3: Next key action** // 步骤 3：下一关键动作输入

**Step 4: Auto-suggest based on heat/fatigue** // 步骤 4：根据热度/疲劳自动建议
- 热度<=4：回到理解层
- 疲劳>=7：换任务
- 热度>=7且疲劳<=5：标准/强化执行

---

### Task 13: Gate Score Page // 任务 13：Gate 评分页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/control/gate/page.tsx`

**Step 1: Gate score input** // 步骤 1：Gate 评分输入
- Gate1 认知：0-2
- Gate2 行动：0-2
- Gate3 洞见：0-2
- Gate4 方向：0-2

**Step 2: Calculate total and pass/fail** // 步骤 2：计算总分与通过/失败
- 总分 >= 6
- 且 Gate1>=1, Gate2>=1, Gate4>=1

**Step 3: Auto-trigger block recovery if failed** // 步骤 3：失败时自动触发阻塞恢复
- 显示恢复步骤

---

### Task 14: Block Recovery Protocol Page // 任务 14：阻塞恢复协议页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/control/recovery/page.tsx`

**Step 1: Display trigger conditions** // 步骤 1：展示触发条件
- 连续两次无有效产出
- 缺关键信息
- 结果反复偏离目标

**Step 2: Recovery steps guide** // 步骤 2：恢复步骤引导
- Step 0：回答唯一认识点
- 重述目标
- 任务粒度砍半
- 替换路径
- 重启执行

---

### Task 15: Reflection/Review Page // 任务 15：复盘页面

**Files:** // 涉及文件：
- Create: `frontend/src/app/control/review/page.tsx`

**Step 1: Review form** // 步骤 1：复盘表单
- 本轮总分：
- 最有效动作：
- 最大阻塞点：
- 最有价值新洞见：
- 下一轮优先优化项：

**Step 2: Phase completion check** // 步骤 2：阶段完成检查
- 至少完成3轮闭环且通过 Gate
- 连续2轮稳定产出
- 10分钟首轮对齐

---

## Phase 7: Archive Module // 归档模块

### Task 16: Archive Desk Page // 任务 16：归档工作台页面

**Files:** // 涉及文件：
- Create/Modify: `frontend/src/app/archive/page.tsx`

**Step 1: Round list** // 步骤 1：轮次列表
- 扫描目录展示所有轮次

**Step 2: Round detail view** // 步骤 2：轮次详情查看
- 展示选中轮次的所有输出

**Step 3: Compare with previous round** // 步骤 3：与上一轮对比
- 关键字段差异对比

---

## Phase 8: Navigation & Integration // 导航与集成

### Task 17: Unified navigation // 任务 17：统一导航

**Files:** // 涉及文件：
- Modify: `frontend/src/app/layout.tsx`

**Step 1: Main nav structure** // 步骤 1：主导航结构
- 输入工作台 (Input Desk)
- 认知工作台 (Cognition) - 子菜单
  - 思维导图
  - 问答验证
  - Gate 0
  - 最小实践
- 执行工作台 (Execution)
- 反馈 (Feedback)
- 控制台 (Control) - 子菜单
  - 总控台
  - Gate评分
  - 阻塞恢复
  - 复盘
- 归档 (Archive)

**Step 2: Progress indicator** // 步骤 2：进度指示器
- 当前在哪个 Step

---

## Phase 9: Verification & Docs // 验证与文档

### Task 18: Verification and run guide // 任务 18：验证与运行指南

**Files:** // 涉及文件：
- Modify: `frontend/README.md`

**Step 1: Document local run commands** // 步骤 1：编写本地运行命令说明  
**Step 2: Document workspace directory structure** // 步骤 2：编写工作台目录结构说明  
**Step 3: Document expected outputs for each module** // 步骤 3：编写各模块的预期输出说明

---

## Summary // 总结

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | Task 1-3 | 基础：布局、工具、API |
| 2 | Task 4 | 输入模块 |
| 3 | Task 5-8 | 认知推导模块（思维导图、问答、Gate0、最小实践）|
| 4 | Task 9-10 | 执行模块（执行记录、自动生成文档）|
| 5 | Task 11 | 反馈模块 |
| 6 | Task 12-15 | 控制模块（控制台、评分、恢复、复盘）|
| 7 | Task 16 | 归档模块 |
| 8 | Task 17 | 导航集成 |
| 9 | Task 18 | 验证文档 |

**Total: 18 Tasks, 9 Phases** // 共 18 个任务，9 个阶段