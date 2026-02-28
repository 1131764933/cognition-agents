"use client";

import { FormEvent, useState } from "react";

export default function InputDeskPage() {
  const [roundId, setRoundId] = useState("round-001");
  const [goal, setGoal] = useState("");
  const [cognitionFocus, setCognitionFocus] = useState("");
  const [time, setTime] = useState("40m");
  const [tools, setTools] = useState("markdown");
  const [ability, setAbility] = useState("beginner");
  const [pastedText, setPastedText] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [status, setStatus] = useState("");
  const [response, setResponse] = useState<unknown>(null);

  // 自动获取下一个轮次
  async function getNextRoundId() {
    try {
      const res = await fetch("/api/archive");
      const data = await res.json();
      const rounds = data.rounds || [];
      
      // 找到有效轮次（有 materials 文件的）
      let maxNum = 0;
      for (const roundId of rounds) {
        const num = parseInt(roundId.replace("round-", ""));
        if (num > maxNum) maxNum = num;
      }
      
      // 下一个轮次
      const nextNum = maxNum + 1;
      setRoundId(`round-${nextNum.toString().padStart(3, "0")}`);
    } catch (e) {
      setRoundId("round-001");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("保存中...");

    const formData = new FormData();
    formData.set("roundId", roundId);
    formData.set("goal", goal);
    formData.set("cognitionFocus", cognitionFocus);
    formData.set("time", time);
    formData.set("tools", tools);
    formData.set("ability", ability);
    formData.set("pastedText", pastedText);
    if (files) {
      for (const file of Array.from(files)) {
        formData.append("uploads", file);
      }
    }

    const res = await fetch("/api/input-package", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      setStatus(`保存失败：${res.status}`);
      return;
    }

    const json = await res.json();
    setResponse(json);
    setStatus("已保存到 study/workspace。");
    // 保存当前轮次到 sessionStorage
    sessionStorage.setItem("currentRoundId", roundId);
  }

  return (
    <div className="grid gap-4">
      <section className="card">
        <h1 className="text-xl font-semibold">输入台</h1>
        <p className="muted">
          上传文件和/或粘贴文本。系统会生成轮次输入包 JSON，并将资料保存到本地工作区。
        </p>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">怎么填（新手版）</h2>
        <div className="grid gap-2">
          <p className="muted">
            1. 先填「本轮目标」：一句话写你这轮想学会什么。
          </p>
          <p className="muted">
            2. 再粘贴资料或上传文件：至少二选一，不然我无法分析内容。
          </p>
          <p className="muted">
            3. 最后点「生成输入包」：然后回聊天告诉我“已生成 round-xxx”。
          </p>
        </div>
      </section>

      <form className="card" onSubmit={onSubmit}>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">轮次 ID</label>
            <div className="row">
              <input
                value={roundId}
                onChange={(e) => setRoundId(e.target.value)}
                placeholder="例如：round-001（自动按轮次递增）"
              />
              <button type="button" onClick={getNextRoundId} className="secondary">
                自动轮次
              </button>
            </div>
            <p className="muted">填什么：本次学习编号。示例：round-001、round-002。</p>
          </div>
          <div className="field">
            <label className="label">本轮目标</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="例如：理解区块链里 CAP 定理和三难问题的关系"
            />
            <p className="muted">填什么：一句话目标。不要写“学区块链”，要写具体要点。</p>
          </div>
          <div className="field">
            <label className="label">可用时间</label>
            <input
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="例如：30m / 60m / 90m"
            />
            <p className="muted">填什么：你这轮能投入多久。示例：40m。</p>
          </div>
          <div className="field">
            <label className="label">可用工具</label>
            <input
              value={tools}
              onChange={(e) => setTools(e.target.value)}
              placeholder="例如：markdown、vscode、终端"
            />
            <p className="muted">填什么：你这轮能用的工具，逗号分隔即可。</p>
          </div>
          <div className="field">
            <label className="label">当前能力</label>
            <input
              value={ability}
              onChange={(e) => setAbility(e.target.value)}
              placeholder="例如：初学 / 入门 / 中级"
            />
            <p className="muted">填什么：你对该主题的自评水平。</p>
          </div>
          <div className="field">
            <label className="label">认知焦点</label>
            <input
              value={cognitionFocus}
              onChange={(e) => setCognitionFocus(e.target.value)}
              placeholder="例如：先搞懂它解决什么问题，再动手"
            />
            <p className="muted">填什么：你最想搞清楚的“一个重点”。</p>
          </div>
        </div>

        <div className="field">
          <label className="label">粘贴文本</label>
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="在这里粘贴文章或笔记..."
          />
          <p className="muted">填什么：课程讲义、文章内容、代码片段都可以直接贴。</p>
        </div>

        <div className="field">
          <label className="label">上传文件</label>
          <input
            type="file"
            multiple
            onChange={(e) => setFiles(e.target.files)}
            accept=".md,.txt,.pdf,.doc,.docx,.ppt,.pptx,.csv,.xlsx,.json,.zip"
          />
          <p className="muted">支持：md、txt、pdf、Office 文档、csv、xlsx、zip。</p>
          <p className="muted">不会选文件就先只用“粘贴文本”，一样可以学习。</p>
        </div>

        <div className="row">
          <button type="submit">生成输入包</button>
          <span className="muted">{status}</span>
        </div>
      </form>

      {response ? (
        <section className="card">
          <h2 className="text-lg font-semibold">保存结果</h2>
          <pre className="code-block">{JSON.stringify(response, null, 2)}</pre>
        </section>
      ) : null}
    </div>
  );
}
