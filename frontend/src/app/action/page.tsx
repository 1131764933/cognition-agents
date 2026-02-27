"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ActionCard, Diagnosis, Submission } from "@/lib/types";

type GuardState = NonNullable<ActionCard["process_guard"]>;

function linesToArray(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(value: string[] | undefined): string {
  return value?.join("\n") ?? "";
}

function hasText(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

const defaultActionCard: ActionCard = {
  single_goal: "",
  one_key_point: "",
  minimum_practice: { input: "", action: "", output: "" },
  done_criteria: [],
  result_evidence: [],
  next_action: "",
  learning_prep: {
    learning_topic: "",
    core_understanding: "",
    mini_practice_result: "",
  },
  process_guard: {
    task_id: "",
    learning_object: "",
    phase: "启动",
    dependency_status: "未满足",
    risk_level: "中",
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
  recovery: {
    trigger_reason: "",
    unique_point: "",
    restated_goal: "",
    reduced_task: "",
    replacement_path: "",
    restart_note: "",
  },
};

const defaultDiagnosis: Diagnosis = {
  gap_type: "understanding",
  coverage_percent: 0,
  gates: {
    g1: 0,
    g2: 0,
    g3: 0,
    g4: 0,
    total: 0,
  },
  blockers: [],
  insight: "",
  optimization_next_round: "",
};

const defaultSubmission: Submission = {
  text_result: "",
  table_result_markdown: "",
  code_snippet: "",
  image_paths: [],
};

export default function ActionDeskPage() {
  const [roundId, setRoundId] = useState("round-001");
  const [status, setStatus] = useState("");
  const [actionCard, setActionCard] = useState<ActionCard>(defaultActionCard);
  const [diagnosis, setDiagnosis] = useState<Diagnosis>(defaultDiagnosis);
  const [submission, setSubmission] = useState<Submission>(defaultSubmission);
  const [doneCriteriaText, setDoneCriteriaText] = useState("");
  const [resultEvidenceText, setResultEvidenceText] = useState("");
  const [blockersText, setBlockersText] = useState("");
  const [imagePathsText, setImagePathsText] = useState("");

  const guard: GuardState = actionCard.process_guard ?? (defaultActionCard.process_guard as GuardState);
  const prep = actionCard.learning_prep ?? defaultActionCard.learning_prep!;
  const recovery = actionCard.recovery ?? defaultActionCard.recovery!;

  const gateTotal = diagnosis.gates.g1 + diagnosis.gates.g2 + diagnosis.gates.g3 + diagnosis.gates.g4;
  const gatePass =
    gateTotal >= 6 && diagnosis.gates.g1 >= 1 && diagnosis.gates.g2 >= 1 && diagnosis.gates.g4 >= 1;

  const learningReady =
    hasText(prep.learning_topic) &&
    hasText(prep.core_understanding) &&
    hasText(prep.mini_practice_result);

  const principleReady =
    guard.coverage_percent >= 80 &&
    hasText(guard.single_task_name) &&
    hasText(guard.evidence_summary) &&
    hasText(guard.previous_round_diff) &&
    hasText(guard.diff_explanation) &&
    hasText(guard.stable_gain_note);

  const controlReady =
    hasText(guard.task_id) &&
    hasText(guard.learning_object) &&
    hasText(guard.next_key_action) &&
    guard.cognition_heat >= 0 &&
    guard.cognition_heat <= 10 &&
    guard.learning_fatigue >= 0 &&
    guard.learning_fatigue <= 10;

  const actionCardReady =
    hasText(actionCard.single_goal) &&
    hasText(actionCard.one_key_point) &&
    hasText(actionCard.minimum_practice.input) &&
    hasText(actionCard.minimum_practice.action) &&
    hasText(actionCard.minimum_practice.output) &&
    doneCriteriaText.trim().length > 0 &&
    resultEvidenceText.trim().length > 0 &&
    hasText(actionCard.next_action);

  const diagnosisReady =
    diagnosis.coverage_percent >= 0 &&
    diagnosis.coverage_percent <= 100 &&
    hasText(diagnosis.insight) &&
    hasText(diagnosis.optimization_next_round);

  const recoveryReady =
    hasText(recovery.unique_point) &&
    hasText(recovery.restated_goal) &&
    hasText(recovery.reduced_task) &&
    hasText(recovery.replacement_path) &&
    hasText(recovery.restart_note);

  const canSaveAction = learningReady && principleReady && controlReady && actionCardReady;
  const canSaveDiagnosis = canSaveAction && diagnosisReady;
  const canSaveSubmission = canSaveDiagnosis && gatePass;

  const workflowStatus = useMemo(() => {
    if (!learningReady) return "未完成学习引导";
    if (!principleReady) return "未通过运行原则校验";
    if (!controlReady) return "总控制台字段不完整";
    if (!actionCardReady) return "行动卡字段不完整";
    if (!diagnosisReady) return "学习诊断报告未完成";
    if (!gatePass) return "Gate 未通过，需执行阻塞恢复";
    return "全部通过，可提交结果";
  }, [learningReady, principleReady, controlReady, actionCardReady, diagnosisReady, gatePass]);

  async function loadRound() {
    setStatus("加载中...");
    const [actionRes, submissionRes, diagnosisRes] = await Promise.all([
      fetch(`/api/action-card?roundId=${encodeURIComponent(roundId)}`),
      fetch(`/api/submission?roundId=${encodeURIComponent(roundId)}`),
      fetch(`/api/diagnosis?roundId=${encodeURIComponent(roundId)}`),
    ]);

    if (!actionRes.ok || !submissionRes.ok || !diagnosisRes.ok) {
      setStatus("加载失败。");
      return;
    }

    const actionJson = (await actionRes.json()) as ActionCard;
    const submissionJson = (await submissionRes.json()) as Submission;
    const diagnosisJson = (await diagnosisRes.json()) as Diagnosis;
    setActionCard({ ...defaultActionCard, ...actionJson });
    setSubmission({ ...defaultSubmission, ...submissionJson });
    setDiagnosis({
      ...defaultDiagnosis,
      ...diagnosisJson,
      gates: {
        ...defaultDiagnosis.gates,
        ...diagnosisJson.gates,
      },
    });
    setDoneCriteriaText(arrayToLines(actionJson.done_criteria));
    setResultEvidenceText(arrayToLines(actionJson.result_evidence));
    setImagePathsText(arrayToLines(submissionJson.image_paths));
    setBlockersText(arrayToLines(diagnosisJson.blockers));
    setStatus("加载完成。");
  }

  async function saveAction(event: FormEvent) {
    event.preventDefault();
    setStatus("正在保存行动卡...");
    const payload: ActionCard & { roundId: string } = {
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
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      setStatus(`行动卡保存失败：${err.message ?? res.status}`);
      return;
    }
    setStatus("行动卡已保存。");
  }

  async function saveDiagnosis(event: FormEvent) {
    event.preventDefault();
    setStatus("正在保存学习诊断...");
    const payload: Diagnosis & { roundId: string } = {
      roundId,
      ...diagnosis,
      blockers: linesToArray(blockersText),
      gates: {
        ...diagnosis.gates,
        total: gateTotal,
      },
    };
    const res = await fetch("/api/diagnosis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setStatus(`学习诊断保存失败：${res.status}`);
      return;
    }
    setStatus("学习诊断已保存。");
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
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      setStatus(`提交结果保存失败：${err.message ?? res.status}`);
      return;
    }
    setStatus("提交结果已保存。");
  }

  return (
    <div className="grid gap-4">
      <section className="card">
        <h1 className="text-xl font-semibold">执行台</h1>
        <p className="muted">严格按 cognition 模板执行：学习引导 → 运行原则 → 行动卡 → 诊断 → Gate → 提交。</p>
        <p className="muted">当前状态：{workflowStatus}</p>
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
        <h2 className="text-lg font-semibold">1) 学习引导（强制）</h2>
        <div className="field">
          <label className="label">学习主题</label>
          <input
            value={prep.learning_topic}
            onChange={(e) =>
              setActionCard((prev) => ({
                ...prev,
                learning_prep: { ...(prev.learning_prep ?? prep), learning_topic: e.target.value },
              }))
            }
          />
        </div>
        <div className="field">
          <label className="label">一句话理解检查</label>
          <textarea
            value={prep.core_understanding}
            onChange={(e) =>
              setActionCard((prev) => ({
                ...prev,
                learning_prep: { ...(prev.learning_prep ?? prep), core_understanding: e.target.value },
              }))
            }
          />
        </div>
        <div className="field">
          <label className="label">最小练习结果（1-3 分钟）</label>
          <textarea
            value={prep.mini_practice_result}
            onChange={(e) =>
              setActionCard((prev) => ({
                ...prev,
                learning_prep: { ...(prev.learning_prep ?? prep), mini_practice_result: e.target.value },
              }))
            }
          />
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">2) 总控制台（强制）</h2>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">任务 ID</label>
            <input
              value={guard.task_id}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), task_id: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">学习对象</label>
            <input
              value={guard.learning_object}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), learning_object: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">当前阶段</label>
            <select
              value={guard.phase}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    phase: e.target.value as GuardState["phase"],
                  },
                }))
              }
            >
              {["启动", "对齐", "执行", "阻塞恢复", "验收", "复盘"].map((phase) => (
                <option key={phase} value={phase}>
                  {phase}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">依赖状态</label>
            <select
              value={guard.dependency_status}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    dependency_status: e.target.value as GuardState["dependency_status"],
                  },
                }))
              }
            >
              <option value="未满足">未满足</option>
              <option value="已满足">已满足</option>
            </select>
          </div>
          <div className="field">
            <label className="label">风险等级</label>
            <select
              value={guard.risk_level}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    risk_level: e.target.value as GuardState["risk_level"],
                  },
                }))
              }
            >
              <option value="低">低</option>
              <option value="中">中</option>
              <option value="高">高</option>
            </select>
          </div>
          <div className="field">
            <label className="label">认知热度（0-10）</label>
            <input
              type="number"
              min={0}
              max={10}
              value={guard.cognition_heat}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    cognition_heat: Number(e.target.value || 0),
                  },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">学习疲劳（0-10）</label>
            <input
              type="number"
              min={0}
              max={10}
              value={guard.learning_fatigue}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    learning_fatigue: Number(e.target.value || 0),
                  },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">下一关键动作</label>
            <input
              value={guard.next_key_action}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), next_key_action: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">3) 运行原则校验（强制）</h2>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">认知对齐覆盖率（大于等于 80）</label>
            <input
              type="number"
              min={0}
              max={100}
              value={guard.coverage_percent}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: {
                    ...(prev.process_guard ?? guard),
                    coverage_percent: Number(e.target.value || 0),
                  },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">单轮单任务（任务名）</label>
            <input
              value={guard.single_task_name}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), single_task_name: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">可验证证据摘要</label>
            <textarea
              value={guard.evidence_summary}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), evidence_summary: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">与上一轮差异</label>
            <textarea
              value={guard.previous_round_diff}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), previous_round_diff: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">差异解释（原因）</label>
            <textarea
              value={guard.diff_explanation}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), diff_explanation: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">稳定增益说明</label>
            <textarea
              value={guard.stable_gain_note}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  process_guard: { ...(prev.process_guard ?? guard), stable_gain_note: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </section>

      <form className="card" onSubmit={saveAction}>
        <h2 className="text-lg font-semibold">4) 一页执行卡（Action Card）</h2>
        <div className="field">
          <label className="label">本轮唯一目标</label>
          <input
            value={actionCard.single_goal}
            onChange={(e) => setActionCard((prev) => ({ ...prev, single_goal: e.target.value }))}
          />
        </div>
        <div className="field">
          <label className="label">我该认识什么（唯一点）</label>
          <input
            value={actionCard.one_key_point}
            onChange={(e) => setActionCard((prev) => ({ ...prev, one_key_point: e.target.value }))}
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
          <label className="label">下一轮唯一动作</label>
          <input
            value={actionCard.next_action}
            onChange={(e) => setActionCard((prev) => ({ ...prev, next_action: e.target.value }))}
          />
        </div>
        <button type="submit" disabled={!canSaveAction}>
          保存执行卡
        </button>
        {!canSaveAction ? <p className="muted">执行卡未满足硬性要求，无法保存。</p> : null}
      </form>

      <form className="card" onSubmit={saveDiagnosis}>
        <h2 className="text-lg font-semibold">5) 学习诊断报告（Diagnosis Report）</h2>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">当前缺口</label>
            <select
              value={diagnosis.gap_type}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  gap_type: e.target.value as Diagnosis["gap_type"],
                }))
              }
            >
              <option value="understanding">理解</option>
              <option value="judgment">判断</option>
            </select>
          </div>
          <div className="field">
            <label className="label">认知覆盖率（%）</label>
            <input
              type="number"
              min={0}
              max={100}
              value={diagnosis.coverage_percent}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  coverage_percent: Number(e.target.value || 0),
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">主要阻塞点（每行一条）</label>
            <textarea value={blockersText} onChange={(e) => setBlockersText(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">最有价值新洞见</label>
            <textarea
              value={diagnosis.insight}
              onChange={(e) => setDiagnosis((prev) => ({ ...prev, insight: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label">下轮优化策略</label>
            <textarea
              value={diagnosis.optimization_next_round}
              onChange={(e) =>
                setDiagnosis((prev) => ({ ...prev, optimization_next_round: e.target.value }))
              }
            />
          </div>
        </div>
        <button type="submit" disabled={!canSaveDiagnosis}>
          保存学习诊断
        </button>
        {!canSaveDiagnosis ? <p className="muted">请先完成执行卡与前置校验，再保存诊断。</p> : null}
      </form>

      <section className="card">
        <h2 className="text-lg font-semibold">6) Gate 评分（0-2）</h2>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">Gate1 认知</label>
            <input
              type="number"
              min={0}
              max={2}
              value={diagnosis.gates.g1}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  gates: { ...prev.gates, g1: Number(e.target.value || 0) },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">Gate2 行动</label>
            <input
              type="number"
              min={0}
              max={2}
              value={diagnosis.gates.g2}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  gates: { ...prev.gates, g2: Number(e.target.value || 0) },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">Gate3 洞见</label>
            <input
              type="number"
              min={0}
              max={2}
              value={diagnosis.gates.g3}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  gates: { ...prev.gates, g3: Number(e.target.value || 0) },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">Gate4 方向</label>
            <input
              type="number"
              min={0}
              max={2}
              value={diagnosis.gates.g4}
              onChange={(e) =>
                setDiagnosis((prev) => ({
                  ...prev,
                  gates: { ...prev.gates, g4: Number(e.target.value || 0) },
                }))
              }
            />
          </div>
        </div>
        <p className="muted">
          总分：{gateTotal} | 通关条件：总分&gt;=6 且 G1/G2/G4&gt;=1 | 当前：{gatePass ? "通过" : "未通过"}
        </p>
      </section>

      {!gatePass ? (
        <section className="card">
          <h2 className="text-lg font-semibold">7) 阻塞恢复协议（Gate 未通过时强制）</h2>
          <p className="muted">未答清“唯一认识点”前，不得进入提交层。</p>
          <div className="field">
            <label className="label">触发原因</label>
            <textarea
              value={recovery.trigger_reason}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), trigger_reason: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">Step0：唯一认识点</label>
            <input
              value={recovery.unique_point}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), unique_point: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">重述目标</label>
            <input
              value={recovery.restated_goal}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), restated_goal: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">砍半后的任务</label>
            <input
              value={recovery.reduced_task}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), reduced_task: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">替换路径（工具/方法/资料）</label>
            <input
              value={recovery.replacement_path}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), replacement_path: e.target.value },
                }))
              }
            />
          </div>
          <div className="field">
            <label className="label">重启动作</label>
            <textarea
              value={recovery.restart_note}
              onChange={(e) =>
                setActionCard((prev) => ({
                  ...prev,
                  recovery: { ...(prev.recovery ?? recovery), restart_note: e.target.value },
                }))
              }
            />
          </div>
          {!recoveryReady ? <p className="muted">阻塞恢复未完成，当前轮禁止提交结果。</p> : null}
        </section>
      ) : null}

      <form className="card" onSubmit={saveSubmission}>
        <h2 className="text-lg font-semibold">8) 提交结果</h2>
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
        <button type="submit" disabled={!canSaveSubmission}>
          保存提交结果
        </button>
        {!canSaveSubmission ? <p className="muted">请先完成并通过前面全部硬性步骤。</p> : null}
      </form>
    </div>
  );
}
