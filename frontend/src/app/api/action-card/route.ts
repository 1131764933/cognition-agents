import { NextResponse } from "next/server";
import type { ActionCard } from "@/lib/types";
import {
  defaultActionCard,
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
  const existing = await readJson<ActionCard>(filePath(roundId, "action-card.json"));
  return NextResponse.json(existing ?? defaultActionCard());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<ActionCard> & { roundId?: string };
  const roundId = normalizeRoundId(payload.roundId ?? "round-001");
  await ensureDirs(roundId);
  const existing = (await readJson<ActionCard>(filePath(roundId, "action-card.json"))) ?? defaultActionCard();
  const next: ActionCard = {
    ...existing,
    ...payload,
    minimum_practice: {
      ...existing.minimum_practice,
      ...(payload.minimum_practice ?? {}),
    },
    done_criteria: payload.done_criteria ?? existing.done_criteria,
    result_evidence: payload.result_evidence ?? existing.result_evidence,
    learning_prep: {
      ...(existing.learning_prep ?? defaultActionCard().learning_prep ?? { learning_topic: "", core_understanding: "", mini_practice_result: "" }),
      ...(payload.learning_prep ?? {}),
    },
    process_guard: {
      ...(existing.process_guard ?? defaultActionCard().process_guard ?? {
        task_id: "", learning_object: "", phase: "启动" as const, dependency_status: "未满足" as const, risk_level: "低" as const,
        cognition_heat: 0, learning_fatigue: 0, next_key_action: "", coverage_percent: 0, single_task_name: "",
        evidence_summary: "", previous_round_diff: "", diff_explanation: "", stable_gain_note: ""
      }),
      ...(payload.process_guard ?? {}),
    },
    recovery: {
      ...(existing.recovery ?? defaultActionCard().recovery ?? {
        trigger_reason: "", unique_point: "", restated_goal: "", reduced_task: "", replacement_path: "", restart_note: ""
      }),
      ...(payload.recovery ?? {}),
    },
  };

  const guard = next.process_guard ?? defaultActionCard().process_guard!;
  const prep = next.learning_prep ?? defaultActionCard().learning_prep!;

  const principleReady =
    guard.coverage_percent >= 80 &&
    hasText(guard.single_task_name) &&
    hasText(guard.evidence_summary) &&
    hasText(guard.previous_round_diff) &&
    hasText(guard.diff_explanation) &&
    hasText(guard.stable_gain_note);

  const learningReady =
    hasText(prep.learning_topic) &&
    hasText(prep.core_understanding) &&
    hasText(prep.mini_practice_result);

  const actionCardReady =
    hasText(next.single_goal) &&
    hasText(next.one_key_point) &&
    hasText(next.minimum_practice.input) &&
    hasText(next.minimum_practice.action) &&
    hasText(next.minimum_practice.output) &&
    next.done_criteria.length > 0 &&
    next.result_evidence.length > 0 &&
    hasText(next.next_action);

  if (!(learningReady && principleReady && actionCardReady)) {
    return NextResponse.json(
      {
        error: "ACTION_CARD_CONSTRAINT_FAILED",
        message: "学习前置、运行原则或行动卡字段未满足硬性约束。",
      },
      { status: 400 }
    );
  }

  await writeJson(filePath(roundId, "action-card.json"), next);
  return NextResponse.json(next);
}
