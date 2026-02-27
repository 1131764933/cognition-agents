import { NextResponse } from "next/server";
import { readJson, roundDir, writeJson } from "@/lib/workspace";
import type { InputPackage } from "@/lib/types";

export interface KnowledgeStatus {
  chapter: string;
  section: string;
  point: string;
  status: "✓" | "○" | "✗";
}

export interface KnowledgeStatusData {
  roundId: string;
  items: KnowledgeStatus[];
  updatedAt: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = searchParams.get("roundId");

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const data = await readJson<KnowledgeStatusData>(
    `${roundDir(roundId)}/knowledge-status.json`
  );

  return NextResponse.json(data ?? { roundId, items: [], updatedAt: "" });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as KnowledgeStatusData;
  const { roundId, items } = payload;

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const data: KnowledgeStatusData = {
    roundId,
    items,
    updatedAt: new Date().toISOString(),
  };

  await writeJson(`${roundDir(roundId)}/knowledge-status.json`, data);
  return NextResponse.json(data);
}
