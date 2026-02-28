"use client";

import { FormEvent, useState } from "react";
import type { ActionCard, Submission } from "@/lib/types";

function linesToArray(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(value: string[] | undefined): string {
  return value?.join("\n") ?? "";
}

// Helper to create a full process_guard object with defaults
function createProcessGuard(partial: Partial<ActionCard["process_guard"]>): NonNullable<ActionCard["process_guard"]> {
  return {
    task_id: "",
    learning_object: "",
    phase: "启动",
    dependency_status: "未满足",
    risk_level: "低",
    cognition_heat: 0,
    learning_fatigue: 0,
    next_key_action: "",
    coverage_percent: 0,
    single_task_name: "",
    evidence_summary: "",
    previous_round_diff: "",
    diff_explanation: "",
    stable_gain_note: "",
    ...partial,
  };
}

export default function ActionDeskPage() {
  const [roundId, setRoundId] = useState("round-001");
  const [status, setStatus] = useState("");
  const [learningTopic, setLearningTopic] = useState("");
  const [coreUnderstanding, setCoreUnderstanding] = useState("");
  const [miniPractice, setMiniPractice] = useState("");
  const [actionCard, setActionCard] = useState<ActionCard>({
    single_goal: "",
    one_key_point: "",
    minimum_practice: { input: "", action: "", output: "" },
    done_criteria: [],
    result_evidence: [],
    next_action: "",
    process_guard: {
      task_id: "",
      learning_object: "",
      phase: "启动",
      dependency_status: "未满足",
      risk_level: "低",
      cognition_heat: 0,
      learning_fatigue: 0,
      next_key_action: "",
      coverage_percent: 0,
      single_task_name: "",
      evidence_summary: "",
      previous_round_diff: "",
      diff_explanation: "",
      stable_gain_note: "",
    },
  });
  const [submission, setSubmission] = useState<Submission>({
    text_result: "",
    table_result_markdown: "",
    code_snippet: "",
    image_paths: [],
  });
  const [doneCriteriaText, setDoneCriteriaText] = useState("");
  const [resultEvidenceText, setResultEvidenceText] = useState("");
  const [imagePathsText, setImagePathsText] = useState("");
  const learningReady =
    learningTopic.trim().length > 0 &&
    coreUnderstanding.trim().length > 0 &&
    miniPractice.trim().length > 0;
  const guard = actionCard.process_guard ?? {
    task_id: "",
    learning_object: "",
    phase: "启动" as const,
    dependency_status: "未满足" as const,
    risk_level: "低" as const,
    cognition_heat: 0,
    learning_fatigue: 0,
    next_key_action: "",
    coverage_percent: 0,
    single_task_name: "",
    evidence_summary: "",
    previous_round_diff: "",
    diff_explanation: "",
    stable_gain_note: "",
  };
  const principleReady =
    guard.coverage_percent >= 80 &&
    guard.single_task_name.trim().length > 0 &&
    guard.evidence_summary.trim().length > 0 &&
    guard.diff_explanation.trim().length > 0 &&
    guard.stable_gain_note.trim().length > 0;

  async function loadRound() {
    setStatus("加载中...");
    const [actionRes, submissionRes] = await Promise.all([
      fetch(`/api/action-card?roundId=${encodeURIComponent(roundId)}`),
      fetch(`/api/submission?roundId=${encodeURIComponent(roundId)}`),
    ]);

    if (!actionRes.ok || !submissionRes.ok) {
      setStatus("加载失败。");
      return;
    }

    const actionJson = (await actionRes.json()) as ActionCard;
    const submissionJson = (await submissionRes.json()) as Submission;
    setActionCard(actionJson);
    setSubmission(submissionJson);
    setDoneCriteriaText(arrayToLines(actionJson.done_criteria));
    setResultEvidenceText(arrayToLines(actionJson.result_evidence));
    setImagePathsText(arrayToLines(submissionJson.image_paths));
    setStatus("加载完成。");
  }

  async function saveAction(event: FormEvent) {
    event.preventDefault();
    setStatus("正在保存行动卡...");
    const payload = {
      roundId,
      ...actionCard,
      done_criteria: linesToArray(doneCriteriaText),
      result_evidence: linesToArray(resultEvidenceText),
    };
    const res = await fetch("/api/action-card", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setStatus(res.ok ? "行动卡已保存。" : `行动卡保存失败：${res.status}`);
  }

  async function saveSubmission(event: FormEvent) {
    event.preventDefault();
    setStatus("正在保存提交结果...");
    const payload = {
      roundId,
      ...submission,
      image_paths: linesToArray(imagePathsText),
    };
    const res = await fetch("/api/submission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setStatus(res.ok ? "提交结果已保存。" : `提交结果保存失败：${res.status}`);
  }

  return (
    <div className="grid gap-4">
      <section className="card">
        <h1 className="text-xl font-semibold">执行台</h1>
        <p className="muted">
          先学后提交流程：先完成学习引导，再填写行动卡与提交结果。
        </p>
      </section>

      <section className="card">
        <div className="row">
          <div className="field">
            <label className="label">轮次 ID</label>
            <input value={roundId} onChange={(e) => setRoundId(e.target.value)} />
          </div>
          <button onClick={loadRound}>加载轮次</button>
          <span className="muted">{status}</span>
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">学习引导（先完成这一步）</h2>
        <p className="muted">
          这个区域的作用是把“对话里的学习”落到界面流程中，避免直接跳到提交。
        </p>
        <div className="field">
          <label className="label">学习主题（你现在在学什么）</label>
          <input
            value={learningTopic}
            onChange={(e) => setLearningTopic(e.target.value)}
            placeholder="例如：区块链为什么能在不互信环境下达成一致"
          />
        </div>
        <div className="field">
          <label className="label">一句话理解检查（学完后你怎么讲）</label>
          <textarea
            value={coreUnderstanding}
            onChange={(e) => setCoreUnderstanding(e.target.value)}
            placeholder="例如：区块链用共识机制和密码学，让不互信节点共享同一状态。"
          />
        </div>
        <div className="field">
          <label className="label">最小练习结果（先做一个1-3分钟动作）</label>
          <textarea
            value={miniPractice}
            onChange={(e) => setMiniPractice(e.target.value)}
            placeholder="例如：我列了 CAP / 拜占庭 / PoW 各自解决的问题和代价。"
          />
        </div>
        <p className="muted">
          学习状态：{learningReady ? "已完成，可进入提交。" : "未完成，请先完成上面三项。"}
        </p>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">运行原则校验（强制）</h2>
        <p className="muted">不通过以下校验，系统不允许保存行动卡和提交结果。</p>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">1) 认知对齐覆盖率（&gt;=80）</label>
            <input
              type="number"
              min={0}
              max={100}
              value={guard.coverage_percent}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    coverage_percent: Number(e.target.value || 0),
                  },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">2) 单轮单任务（任务名）</label>
            <input
              value={guard.single_task_name}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    single_task_name: e.target.value,
                  },
                }))
              }
              placeholder="例如：完成CAP-机制-代价三列表"
            />
          </div>
          <div className="field">
            <label className="label">3) 可验证证据摘要</label>
            <textarea
              value={guard.evidence_summary}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    evidence_summary: e.target.value,
                  },
                }))
              }
              placeholder="例如：已产出表格截图、结果文本、可复现步骤"
            />
          </div>
          <div className="field">
            <label className="label">4) 与上一轮差异</label>
            <textarea
              value={guard.previous_round_diff}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    previous_round_diff: e.target.value,
                  },
                }))
              }
              placeholder="例如：本轮增加了机制-代价映射，不再只记定义"
            />
          </div>
          <div className="field">
            <label className="label">4) 差异解释（为什么有变化）</label>
            <textarea
              value={guard.diff_explanation}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    diff_explanation: e.target.value,
                  },
                }))
              }
              placeholder="例如：通过最小实践发现原先理解缺少代价维度"
            />
          </div>
          <div className="field">
            <label className="label">5) 稳定增益说明（不追求大突破）</label>
            <textarea
              value={guard.stable_gain_note}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(createProcessGuard(prev.process_guard)),
                    stable_gain_note: e.target.value,
                  },
                }))
              }
              placeholder="例如：本轮仅跑通一个可复现动作，目标是稳定进步"
            />
          </div>
        </div>
        <p className="muted">
          原则状态：{principleReady ? "已通过，可进入保存。" : "未通过，请补全上述约束字段。"}
        </p>
      </section>

      <form className="card" onSubmit={saveAction}>
        <h2 className="text-lg font-semibold">行动卡</h2>
        <div className="field">
          <label className="label">单一目标</label>
          <input
            value={actionCard.single_goal}
            onChange={(e) =>
              setActionCard((prev) => ({ ...prev, single_goal: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label className="label">唯一关键点</label>
          <input
            value={actionCard.one_key_point}
            onChange={(e) =>
              setActionCard((prev) => ({ ...prev, one_key_point: e.target.value }))
            }
          />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">最小实践输入</label>
            <textarea
              value={actionCard.minimum_practice.input}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  minimum_practice: { ...prev.minimum_practice, input: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">最小实践动作</label>
            <textarea
              value={actionCard.minimum_practice.action}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  minimum_practice: { ...prev.minimum_practice, action: e.target.value },
                }))
              }
            />
          </div>
        </div>
        <div className="field">
          <label className="label">最小实践输出</label>
          <textarea
            value={actionCard.minimum_practice.output}
            onChange={(e) =>
              setActionCard((prev) => ({
                ...prev,
                minimum_practice: { ...prev.minimum_practice, output: e.target.value },
              }))
            }
          />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">完成判据（每行一条）</label>
            <textarea value={doneCriteriaText} onChange={(e) => setDoneCriteriaText(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">结果证据（每行一条）</label>
            <textarea value={resultEvidenceText} onChange={(e) => setResultEvidenceText(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="label">下一步动作</label>
          <input
            value={actionCard.next_action}
            onChange={(e) =>
              setActionCard((prev) => ({ ...prev, next_action: e.target.value }))
            }
          />
        </div>
        <button type="submit" disabled={!learningReady || !principleReady}>
          保存行动卡
        </button>
        {!learningReady || !principleReady ? (
          <p className="muted">请先完成“学习引导”三项内容，再保存行动卡。</p>
        ) : null}
      </form>

      <form className="card" onSubmit={saveSubmission}>
        <h2 className="text-lg font-semibold">提交结果</h2>
        <div className="field">
          <label className="label">文本结果</label>
          <textarea
            value={submission.text_result}
            onChange={(e) => setSubmission((prev) => ({ ...prev, text_result: e.target.value }))}
          />
        </div>
        <div className="field">
          <label className="label">表格结果（Markdown）</label>
          <textarea
            value={submission.table_result_markdown}
            onChange={(e) =>
              setSubmission((prev) => ({ ...prev, table_result_markdown: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label className="label">代码片段</label>
          <textarea
            value={submission.code_snippet}
            onChange={(e) => setSubmission((prev) => ({ ...prev, code_snippet: e.target.value }))}
          />
        </div>
        <div className="field">
          <label className="label">图片路径（每行一条）</label>
          <textarea value={imagePathsText} onChange={(e) => setImagePathsText(e.target.value)} />
        </div>
        <button type="submit" disabled={!learningReady || !principleReady}>
          保存提交结果
        </button>
        {!learningReady || !principleReady ? (
          <p className="muted">请先完成“学习引导”三项内容，再提交结果。</p>
        ) : null}
      </form>
    </div>
  );
}
