# 认知学习前端工作台（中文说明）

这是一个本地优先的学习工作台，用来配合我们对话式学习。

你负责在页面里整理输入和提交结果，我负责在聊天里给你每轮学习指导与评估。

## 1. 启动方式

```bash
cd /Users/yhb/Desktop/sui-agents/cognition-agents/frontend
npm install
npm run dev
```

浏览器打开：`http://localhost:3000`

## 2. 页面说明（怎么玩）

### 总览
- 入口页面，只是导航中心。

### 输入台（`/input`）
- 用途：把学习资料整理成“本轮输入包”。
- 你可以：
  - 上传文件（md/txt/pdf/docx/pptx/csv/xlsx/zip 等）
  - 粘贴长文本
  - 填写目标、时间、工具、能力、认知焦点
- 点击“生成输入包”后，会写入本地 JSON。

### 执行台（`/action`）
- 用途：执行我给你的“本轮行动”。
- 分两块：
  - 行动卡：单一目标、关键认识点、最小实践（输入/动作/输出）、完成判据、证据、下一步
  - 提交结果：文本、表格（Markdown）、代码、图片路径
- 先“加载轮次”，再编辑保存。

### 归档台（`/archive`）
- 用途：回看历史轮次并和上一轮对比。
- 你可以：
  - 选择轮次
  - 查看当前轮次完整数据
  - 查看和上一轮的关键字段差异

## 3. 推荐使用流程（重点）

1. 在聊天里告诉我你的学习主题（文章/代码/系统）。
2. 去输入台上传或粘贴资料，生成输入包。
3. 回到聊天，我按 `cognition` 模板给你本轮“行动卡 + 诊断”。
4. 去执行台填写行动卡并提交你的结果。
5. 回到聊天，我给你下一轮建议。
6. 去归档台复盘每一轮变化。

## 4. 数据保存位置

工作台数据不会进数据库，全部写本地：

`/Users/yhb/Desktop/sui-agents/cognition-agents/study/workspace`

结构示例：

```text
study/workspace/
  session.json
  rounds/
    round-001/
      materials/
      input-package.json
      action-card.json
      diagnosis.json
      submission.json
```

## 5. 当前版本边界

- 这是 MVP：不直接调用模型 API。
- 学习引导仍通过我和你的对话完成。
- 这个前端的价值是：降低输入/输出整理负担，保留完整学习轨迹。
