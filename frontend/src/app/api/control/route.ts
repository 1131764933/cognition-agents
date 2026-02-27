import { NextResponse } from "next/server";
import { readJson, roundDir, writeJson } from "@/lib/workspace";

export interface ControlConsole {
  taskId: string;
  learningTarget: string;
  currentPhase: "启动" | "对齐" | "执行" | "阻塞恢复" | "验收" | "复盘";
  dependencyStatus: "未满足" | "已满足";
  riskLevel: "低" | "中" | "高";
  cognitionHeat: number;
  learningFatigue: number;
  nextKeyAction: string;
}

export interface GateScore {
  gate1_cognition: number;
  gate2_action: number;
  gate3_insight: number;
  gate4_direction: number;
  total: number;
  passed: boolean;
}

export interface ControlData {
  roundId: string;
  console: ControlConsole;
  gateScore: GateScore;
  updatedAt: string;
}

export function defaultControlData(roundId: string): ControlData {
  return {
    roundId,
    console: {
      taskId: "",
      learningTarget: "",
      currentPhase: "启动",
      dependencyStatus: "未满足",
      riskLevel: "中",
      cognitionHeat: 5,
      learningFatigue: 5,
      nextKeyAction: "",
    },
    gateScore: {
      gate1_cognition: 0,
      gate2_action: 0,
      gate3_insight: 0,
      gate4_direction: 0,
      total: 0,
      passed: false,
    },
    updatedAt: "",
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = searchParams.get("roundId");

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const data = await readJson<ControlData>(
    `${roundDir(roundId)}/control.json`
  );

  return NextResponse.json(data ?? defaultControlData(roundId));
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<ControlData>;
  const roundId = payload.roundId;

  if (!roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  const existing = (await readJson<ControlData>(`${roundDir(roundId)}/control.json`)) ?? defaultControlData(roundId);

  // 计算 Gate 总分
  const gateScore = payload.gateScore ?? existing.gateScore;
  const total = (gateScore.gate1_cognition ?? 0) + 
                (gateScore.gate2_action ?? 0) + 
                (gateScore.gate3_insight ?? 0) + 
                (gateScore.gate4_direction ?? 0);
  
  const passed = total >= 6 && 
                 (gateScore.gate1_cognition ?? 0) >= 1 && 
                 (gateScore.gate2_action ?? 0) >= 1 && 
                 (gateScore.gate4_direction ?? 0) >= 1;

  const data: ControlData = {
    ...existing,
    ...payload,
    roundId,
    gateScore: {
      ...gateScore,
      total,
      passed,
    },
    updatedAt: new Date().toISOString(),
  };

  await writeJson(`${roundDir(roundId)}/control.json`, data);
  return NextResponse.json(data);
}
