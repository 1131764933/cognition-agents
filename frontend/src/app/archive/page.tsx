"use client";

import { useEffect, useState } from "react";

export default function ArchiveDeskPage() {
  const [rounds, setRounds] = useState<string[]>([]);
  const [selectedRound, setSelectedRound] = useState("");
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"report" | "detail">("detail");

  // 加载轮次列表
  useEffect(() => {
    fetch("/api/archive")
      .then(res => res.json())
      .then(data => {
        setRounds(data.rounds || []);
        if (data.rounds && data.rounds.length > 0) {
          setSelectedRound(data.rounds[0]);
        }
      });
  }, []);

  async function loadReport(roundId: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/report/view?round=${roundId}`);
      if (res.ok) {
        const html = await res.text();
        setReportData({ html, roundId });
      }
    } catch {}
    setLoading(false);
  }

  async function generateAndShowReport() {
    if (!selectedRound) return;
    setLoading(true);
    try {
      await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roundId: selectedRound }),
      });
      await loadReport(selectedRound);
      setViewMode("report");
    } catch (e) {
      alert("生成失败");
    }
    setLoading(false);
  }

  // 如果显示报告模式
  if (viewMode === "report" && reportData) {
    return (
      <div className="grid gap-4">
        <section className="card">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-semibold">📋 学习报告 - {reportData.roundId}</h1>
            <div className="flex gap-2">
              <button onClick={() => setViewMode("detail")} className="secondary">
                📊 学习轨迹
              </button>
              <button onClick={() => setReportData(null)}>
                ← 返回
              </button>
            </div>
          </div>
        </section>
        <section className="card">
          <div 
            className="report-view"
            dangerouslySetInnerHTML={{ __html: reportData.html }} 
          />
        </section>
      </div>
    );
  }

  // 显示学习轨迹模式
  return (
    <div className="grid gap-4">
      <section className="card">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold">📚 归档台</h1>
            <p className="muted">查看学习轨迹与报告</p>
          </div>
          <button onClick={generateAndShowReport} disabled={loading} className="primary-btn">
            {loading ? "生成中..." : "📄 生成报告"}
          </button>
        </div>
      </section>

      {/* 学习轨迹 */}
      <section className="card">
        <h2 className="text-lg font-semibold">📊 学习轨迹</h2>
        <p className="muted mb-4">选择轮次查看详细学习记录</p>
        
        <div className="field">
          <select 
            value={selectedRound} 
            onChange={(e) => setSelectedRound(e.target.value)}
            className="w-full"
          >
            {rounds.map((round) => (
              <option key={round} value={round}>{round}</option>
            ))}
          </select>
        </div>

        <LearningRecord roundId={selectedRound} />
      </section>
    </div>
  );
}

// 学习记录组件
function LearningRecord({ roundId }: { roundId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roundId) return;
    setLoading(true);
    
    Promise.all([
      fetch(`/api/knowledge-status?roundId=${roundId}`).then(r => r.json()),
      fetch(`/api/qa-log?roundId=${roundId}`).then(r => r.json()),
      fetch(`/api/practice?roundId=${roundId}`).then(r => r.json()),
      fetch(`/api/feedback?roundId=${roundId}`).then(r => r.json()),
      fetch(`/api/archive?roundId=${roundId}`).then(r => r.json()).catch(() => ({})),
    ]).then(([ks, qa, practice, feedback, archiveData]) => {
      setData({ 
        knowledgeStatus: ks, 
        qaLog: qa, 
        practice, 
        feedback,
        inputMaterial: archiveData?.current?.inputPackage?.evidence || archiveData?.current?.inputPackage?.material || null 
      });
      setLoading(false);
    });
  }, [roundId]);

  if (loading) return <p className="muted">加载中...</p>;
  if (!data) return null;

  const passed = data.knowledgeStatus?.items?.filter((i: any) => i.status === "✓").length || 0;
  const partial = data.knowledgeStatus?.items?.filter((i: any) => i.status === "○").length || 0;
  const unknown = data.knowledgeStatus?.items?.filter((i: any) => i.status === "✗").length || 0;
  const total = data.knowledgeStatus?.items?.length || 0;
  // 去重：问题+回答都相同才去重
  const uniqueQaEntries = data.qaLog?.entries 
    ? Array.from(new Map(data.qaLog.entries.map((e: any) => [`${e.question}|||${e.userAnswer}`, e])).values())
    : [];
  const qaCount = uniqueQaEntries.length;
  const coverage = total > 0 ? Math.round((passed / total) * 100) : 0;

  // Gate scores
  const gateScores = data.feedback?.gateScores || {};

  return (
    <div className="learning-trajectory">
      {/* 学习统计 */}
      <div className="trajectory-stats">
        <div className="stat-box">
          <span className="stat-num">{total}</span>
          <span className="stat-label">知识点</span>
        </div>
        <div className="stat-box stat-green">
          <span className="stat-num">{passed}</span>
          <span className="stat-label">✓ 已懂</span>
        </div>
        <div className="stat-box" style={{background: 'linear-gradient(135deg, #fef9c3 0%, #fde68a 100%)', borderColor: '#fde68a'}}>
          <span className="stat-num">{partial}</span>
          <span className="stat-label">○ 部分懂</span>
        </div>
        <div className="stat-box stat-blue">
          <span className="stat-num">{qaCount}</span>
          <span className="stat-label">问答数</span>
        </div>
        <div className="stat-box stat-purple">
          <span className="stat-num">{coverage}%</span>
          <span className="stat-label">覆盖率</span>
        </div>
      </div>

      {/* 学习进度条 */}
      <div className="progress-section">
        <div className="progress-header">
          <span>学习进度</span>
          <span>{coverage}%</span>
        </div>
        <div className="progress-bar-lg">
          <div className="progress-fill-lg" style={{ width: `${coverage}%` }}></div>
        </div>
      </div>

      {/* 阶段完成情况 */}
      <div className="stages">
        <div className={`stage ${data.knowledgeStatus?.items?.length ? 'done' : ''}`}>
          <span className="stage-icon">🧠</span>
          <span className="stage-name">认知推导</span>
        </div>
        <div className="stage-line"></div>
        <div className={`stage ${qaCount > 0 ? 'done' : ''}`}>
          <span className="stage-icon">❓</span>
          <span className="stage-name">问答验证</span>
        </div>
        <div className="stage-line"></div>
        <div className={`stage ${data.practice?.input ? 'done' : ''}`}>
          <span className="stage-icon">⚡</span>
          <span className="stage-name">执行台</span>
        </div>
        <div className="stage-line"></div>
        <div className={`stage ${data.feedback?.newInsights ? 'done' : ''}`}>
          <span className="stage-icon">💬</span>
          <span className="stage-name">反馈</span>
        </div>
      </div>

      {/* 详细学习轨迹 */}
      <div className="trajectory-detail">
        
        {/* 1. 证据数据 */}
        {data.inputMaterial && (
          <div className="detail-section">
            <h3><span>📄</span> 证据数据 (输入材料)</h3>
            <div className="evidence-preview">
              {data.inputMaterial.substring(0, 500)}
              {data.inputMaterial.length > 500 && '...'}
            </div>
          </div>
        )}

        {/* 2. 知识状态 */}
        {data.knowledgeStatus?.items?.length > 0 && (
          <div className="detail-section">
            <h3><span>🧠</span> 知识状态 ({total}个知识点)</h3>
            <div className="knowledge-preview">
              {data.knowledgeStatus.items.map((item: any, idx: number) => (
                <span key={idx} className={`knowledge-tag ${
                  item.status === '✓' ? 'known' : item.status === '○' ? 'partial' : 'unknown'
                }`}>
                  {item.status} {item.point}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 3. 问答记录 */}
        {data.qaLog?.entries?.length > 0 && (() => {
          // 去重：问题+回答都相同才去重
          const uniqueEntries = Array.from(
            new Map(data.qaLog.entries.map((e: any) => [`${e.question}|||${e.userAnswer}`, e])).values()
          );
          return (
            <div className="detail-section">
              <h3><span>❓</span> 问答记录 ({uniqueEntries.length}条)</h3>
              <div className="qa-list">
                {uniqueEntries.map((entry: any, idx: number) => (
                  <div key={idx} className="qa-item">
                    <div className="qa-question">Q{idx + 1}: {entry.question}</div>
                    {entry.userAnswer && <div className="qa-answer">你的回答: {entry.userAnswer}</div>}
                    {entry.aiFeedback && <div className="qa-feedback">AI反馈: {entry.aiFeedback}</div>}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 4. 实践计划 */}
        {(data.practice?.input || data.practice?.action || data.practice?.output || data.practice?.evidence) && (
          <div className="detail-section">
            <h3><span>⚡</span> 实践计划</h3>
            <div className="practice-preview">
              {data.practice.input && (
                <p><strong>输入：</strong>{data.practice.input}</p>
              )}
              {data.practice.action && (
                <p><strong>动作：</strong>{data.practice.action}</p>
              )}
              {data.practice.output && (
                <p><strong>输出：</strong>{data.practice.output}</p>
              )}
              {data.practice.duration && (
                <p><strong>预计时长：</strong>{data.practice.duration}</p>
              )}
              {data.practice.criteria && (
                <p><strong>完成判据：</strong>{data.practice.criteria}</p>
              )}
              {data.practice.evidence && (
                <p><strong>执行证据：</strong>{data.practice.evidence}</p>
              )}
            </div>
          </div>
        )}

        {/* 5. 反馈洞见 & Gate评分 */}
        {(data.feedback?.newInsights || data.feedback?.nextAction || Object.keys(gateScores).length > 0) && (
          <div className="detail-section">
            <h3><span>💬</span> 反馈洞见</h3>
            
            {/* Gate 评分 */}
            {Object.keys(gateScores).length > 0 && (
              <div className="gate-scores-preview">
                {Object.entries(gateScores).map(([gate, score]: [string, any]) => (
                  <div key={gate} className={`gate-badge ${score > 0 ? 'pass' : ''}`}>
                    {gate}: {score}分
                  </div>
                ))}
              </div>
            )}
            
            {data.feedback.newInsights && (
              <div className="insight-preview" style={{marginTop: '12px'}}>
                <p><strong>新洞见：</strong>{data.feedback.newInsights}</p>
                {data.feedback.nextAction && <p><strong>下一轮动作：</strong>{data.feedback.nextAction}</p>}
              </div>
            )}
          </div>
        )}

      </div>

      {/* 下一轮动作已包含在反馈洞见中 */}
    </div>
  );
}
