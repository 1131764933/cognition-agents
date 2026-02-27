import { NextResponse } from "next/server";
import type { Diagnosis } from "@/lib/types";
import { ensureDirs, filePath, normalizeRoundId, readJson, writeJson } from "@/lib/workspace";

function defaultDiagnosis(): Diagnosis {
  return {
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
}

function normalizeGate(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 2) return 2;
  return Math.floor(value);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = normalizeRoundId(searchParams.get("roundId") ?? "round-001");
  await ensureDirs(roundId);
  const existing = await readJson<Diagnosis>(filePath(roundId, "diagnosis.json"));
  return NextResponse.json(existing ?? defaultDiagnosis());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<Diagnosis> & { roundId?: string };
  const roundId = normalizeRoundId(payload.roundId ?? "round-001");
  await ensureDirs(roundId);
  const existing = (await readJson<Diagnosis>(filePath(roundId, "diagnosis.json"))) ?? defaultDiagnosis();

  const g1 = normalizeGate(payload.gates?.g1 ?? existing.gates.g1);
  const g2 = normalizeGate(payload.gates?.g2 ?? existing.gates.g2);
  const g3 = normalizeGate(payload.gates?.g3 ?? existing.gates.g3);
  const g4 = normalizeGate(payload.gates?.g4 ?? existing.gates.g4);
  const total = g1 + g2 + g3 + g4;

  const next: Diagnosis = {
    ...existing,
    ...payload,
    coverage_percent: Number(payload.coverage_percent ?? existing.coverage_percent),
    gates: {
      g1,
      g2,
      g3,
      g4,
      total,
    },
    blockers: payload.blockers ?? existing.blockers,
    gap_type: payload.gap_type ?? existing.gap_type,
    insight: payload.insight ?? existing.insight,
    optimization_next_round: payload.optimization_next_round ?? existing.optimization_next_round,
  };

  await writeJson(filePath(roundId, "diagnosis.json"), next);
  return NextResponse.json(next);
}
