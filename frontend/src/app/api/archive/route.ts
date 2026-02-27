import { NextResponse } from "next/server";
import type { ActionCard, Diagnosis, InputPackage, Submission } from "@/lib/types";
import {
  defaultActionCard,
  defaultInputPackage,
  defaultSubmission,
  filePath,
  listRounds,
  normalizeRoundId,
  previousRound,
  readJson,
} from "@/lib/workspace";

type RoundBundle = {
  roundId: string;
  inputPackage: InputPackage;
  actionCard: ActionCard;
  diagnosis: Diagnosis | null;
  submission: Submission;
};

function diffBundle(current: RoundBundle, previous: RoundBundle | null): Record<string, string> {
  if (!previous) return {};
  const diffs: Record<string, string> = {};
  if (current.inputPackage.goal !== previous.inputPackage.goal) {
    diffs.goal = "目标已变化";
  }
  if (current.actionCard.one_key_point !== previous.actionCard.one_key_point) {
    diffs.one_key_point = "关键认识点已变化";
  }
  if (current.actionCard.next_action !== previous.actionCard.next_action) {
    diffs.next_action = "下一步动作已变化";
  }
  if (current.submission.text_result !== previous.submission.text_result) {
    diffs.text_result = "文本结果已变化";
  }
  if ((current.diagnosis?.gates.total ?? 0) !== (previous.diagnosis?.gates.total ?? 0)) {
    diffs.gate_total = "Gate 总分已变化";
  }
  return diffs;
}

async function readRoundBundle(roundId: string): Promise<RoundBundle> {
  const inputPackage =
    (await readJson<InputPackage>(filePath(roundId, "input-package.json"))) ??
    defaultInputPackage(roundId);
  const actionCard =
    (await readJson<ActionCard>(filePath(roundId, "action-card.json"))) ??
    defaultActionCard();
  const submission =
    (await readJson<Submission>(filePath(roundId, "submission.json"))) ??
    defaultSubmission();
  const diagnosis = await readJson<Diagnosis>(filePath(roundId, "diagnosis.json"));
  return {
    roundId,
    inputPackage,
    actionCard,
    diagnosis,
    submission,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetRound = searchParams.get("roundId");
  const rounds = await listRounds();

  if (!targetRound) {
    return NextResponse.json({ rounds });
  }

  const roundId = normalizeRoundId(targetRound);
  const current = await readRoundBundle(roundId);
  const prevId = previousRound(roundId, rounds);
  const previous = prevId ? await readRoundBundle(prevId) : null;
  const diff = diffBundle(current, previous);

  return NextResponse.json({
    rounds,
    current,
    previousRoundId: prevId,
    previous,
    diff,
  });
}
