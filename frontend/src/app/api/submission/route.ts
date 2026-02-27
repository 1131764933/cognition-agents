import { NextResponse } from "next/server";
import type { ActionCard, Diagnosis, Submission } from "@/lib/types";
import {
  defaultSubmission,
  ensureDirs,
  filePath,
  normalizeRoundId,
  readJson,
  writeJson,
} from "@/lib/workspace";

function hasText(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = normalizeRoundId(searchParams.get("roundId") ?? "round-001");
  await ensureDirs(roundId);
  const existing = await readJson<Submission>(filePath(roundId, "submission.json"));
  return NextResponse.json(existing ?? defaultSubmission());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<Submission> & { roundId?: string };
  const roundId = normalizeRoundId(payload.roundId ?? "round-001");
  await ensureDirs(roundId);
  const existing = (await readJson<Submission>(filePath(roundId, "submission.json"))) ?? defaultSubmission();
  const actionCard = await readJson<ActionCard>(filePath(roundId, "action-card.json"));
  const diagnosis = await readJson<Diagnosis>(filePath(roundId, "diagnosis.json"));

  if (!actionCard || !diagnosis) {
    return NextResponse.json(
      { error: "MISSING_PREREQUISITES", message: "请先保存行动卡和学习诊断报告。" },
      { status: 400 }
    );
  }

  const gatePass =
    diagnosis.gates.total >= 6 &&
    diagnosis.gates.g1 >= 1 &&
    diagnosis.gates.g2 >= 1 &&
    diagnosis.gates.g4 >= 1;

  if (!gatePass) {
    return NextResponse.json(
      { error: "GATE_NOT_PASSED", message: "Gate 未通过，请先执行阻塞恢复协议。" },
      { status: 400 }
    );
  }

  if (
    !hasText(payload.text_result ?? existing.text_result) &&
    !hasText(payload.table_result_markdown ?? existing.table_result_markdown) &&
    !hasText(payload.code_snippet ?? existing.code_snippet) &&
    (payload.image_paths ?? existing.image_paths).length === 0
  ) {
    return NextResponse.json(
      { error: "NO_EVIDENCE", message: "提交结果不能为空，至少提供一种证据。" },
      { status: 400 }
    );
  }

  const next: Submission = {
    ...existing,
    ...payload,
    image_paths: payload.image_paths ?? existing.image_paths,
  };
  await writeJson(filePath(roundId, "submission.json"), next);
  return NextResponse.json(next);
}
