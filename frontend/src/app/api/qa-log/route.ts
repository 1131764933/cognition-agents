import { NextResponse } from "next/server";
import { readJson, roundDir, writeText } from "@/lib/workspace";

export interface QALogEntry {
  question: string;
  userAnswer: string;
  aiFeedback?: string;
  timestamp: string;
}

export interface QALogData {
  roundId: string;
  entries: QALogEntry[];
}

// GET: 读取 qa-log.md
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = searchParams.get("roundId");

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const mdPath = `${roundDir(roundId)}/qa-log.md`;
  const data = await readJson<QALogData>(`${roundDir(roundId)}/qa-log.json`);

  return NextResponse.json(data ?? { roundId, entries: [] });
}

// POST: 添加问答记录
export async function POST(request: Request) {
  const entry = (await request.json()) as QALogEntry;
  const { searchParams } = new URL(request.url);
  const roundId = searchParams.get("roundId");

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const existing = (await readJson<QALogData>(`${roundDir(roundId)}/qa-log.json`)) ?? {
    roundId,
    entries: [],
  };

  const newEntry = {
    ...entry,
    timestamp: new Date().toISOString(),
  };

  const data: QALogData = {
    ...existing,
    entries: [...existing.entries, newEntry],
  };

  // 保存 JSON
  await writeText(
    `${roundDir(roundId)}/qa-log.json`,
    JSON.stringify(data, null, 2)
  );

  // 保存 Markdown
  const mdContent = `# 问答日志 - ${roundId}\n\n${data.entries
    .map(
      (e, i) => `## Q${i + 1}\n\n**问题**: ${e.question}\n\n**回答**: ${e.userAnswer}\n\n${
        e.aiFeedback ? `**反馈**: ${e.aiFeedback}\n\n` : ""
      }---\n`
    )
    .join("\n")}`;

  await writeText(`${roundDir(roundId)}/qa-log.md`, mdContent);

  return NextResponse.json(data);
}
