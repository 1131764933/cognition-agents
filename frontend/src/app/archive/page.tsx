"use client";

import { useEffect, useState } from "react";

type ArchiveListResponse = { rounds: string[] };

type ArchiveDetailResponse = {
  rounds: string[];
  current: unknown;
  previousRoundId: string | null;
  previous: unknown;
  diff: Record<string, string>;
};

export default function ArchiveDeskPage() {
  const [rounds, setRounds] = useState<string[]>([]);
  const [selectedRound, setSelectedRound] = useState("");
  const [detail, setDetail] = useState<ArchiveDetailResponse | null>(null);
  const [status, setStatus] = useState("");

  async function loadRounds() {
    const res = await fetch("/api/archive");
    if (!res.ok) {
      setStatus("加载轮次失败。");
      return;
    }
    const json = (await res.json()) as ArchiveListResponse;
    setRounds(json.rounds);
    if (!selectedRound && json.rounds.length > 0) {
      setSelectedRound(json.rounds[json.rounds.length - 1]);
    }
  }

  async function loadDetail(roundId: string) {
    if (!roundId) return;
    setStatus("加载详情中...");
    const res = await fetch(`/api/archive?roundId=${encodeURIComponent(roundId)}`);
    if (!res.ok) {
      setStatus("加载轮次详情失败。");
      return;
    }
    const json = (await res.json()) as ArchiveDetailResponse;
    setDetail(json);
    setStatus("加载完成。");
  }

  useEffect(() => {
    void loadRounds();
  }, []);

  return (
    <div className="grid gap-4">
      <section className="card">
        <h1 className="text-xl font-semibold">归档台</h1>
        <p className="muted">
          查看已保存轮次，并对比上一轮关键字段差异。
        </p>
      </section>

      <section className="card">
        <div className="row">
          <select
            value={selectedRound}
            onChange={(e) => setSelectedRound(e.target.value)}
          >
            <option value="">选择轮次</option>
            {rounds.map((round) => (
              <option key={round} value={round}>
                {round}
              </option>
            ))}
          </select>
          <button onClick={() => loadDetail(selectedRound)}>加载轮次</button>
          <button className="secondary" onClick={loadRounds}>
            刷新
          </button>
          <span className="muted">{status}</span>
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">轮次列表</h2>
        <p className="muted">{rounds.length > 0 ? rounds.join(", ") : "还没有轮次数据。"}</p>
      </section>

      {detail ? (
        <>
          <section className="card">
            <h2 className="text-lg font-semibold">与上一轮差异</h2>
            {Object.keys(detail.diff).length === 0 ? (
              <p className="muted">
                {detail.previousRoundId
                  ? "未检测到关键字段变化。"
                  : "没有上一轮可对比。"}
              </p>
            ) : (
              <ul>
                {Object.entries(detail.diff).map(([key, value]) => (
                  <li key={key}>
                    <code>{key}</code>: {value}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card">
            <h2 className="text-lg font-semibold">当前轮次数据</h2>
            <pre className="code-block">{JSON.stringify(detail.current, null, 2)}</pre>
          </section>
          <section className="card">
            <h2 className="text-lg font-semibold">上一轮数据</h2>
            <pre className="code-block">{JSON.stringify(detail.previous, null, 2)}</pre>
          </section>
        </>
      ) : null}
    </div>
  );
}
