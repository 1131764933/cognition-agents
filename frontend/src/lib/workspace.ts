import { promises as fs } from "fs";
import path from "path";
import type { ActionCard, InputPackage, SessionData, Submission } from "./types";

const WORKSPACE_ROOT = path.resolve(process.cwd(), "../study/workspace");

export function roundDir(roundId: string): string {
  return path.join(WORKSPACE_ROOT, "rounds", roundId);
}

export function materialsDir(roundId: string): string {
  return path.join(roundDir(roundId), "materials");
}

export function filePath(roundId: string, fileName: string): string {
  return path.join(roundDir(roundId), fileName);
}

export function normalizeRoundId(value: string): string {
  const raw = value.trim();
  if (!raw) return "round-001";
  // 如果已经是 round-xxx 格式
  if (raw.startsWith("round-")) return raw;
  // 如果是纯数字，补全格式
  if (/^\d+$/.test(raw)) {
    return `round-${raw.padStart(3, "0")}`;
  }
  // 其他情况，强制加前缀
  return `round-${raw}`;
}

export async function ensureDirs(roundId?: string): Promise<void> {
  await fs.mkdir(path.join(WORKSPACE_ROOT, "rounds"), { recursive: true });
  if (roundId) {
    await fs.mkdir(roundDir(roundId), { recursive: true });
    await fs.mkdir(materialsDir(roundId), { recursive: true });
  }
}

export async function readJson<T>(targetPath: string): Promise<T | null> {
  try {
    const content = await fs.readFile(targetPath, "utf8");
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function writeJson(targetPath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, JSON.stringify(data, null, 2), "utf8");
}

export async function writeText(targetPath: string, data: string): Promise<void> {
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, data, "utf8");
}

export async function listRounds(): Promise<string[]> {
  await ensureDirs();
  const roundsRoot = path.join(WORKSPACE_ROOT, "rounds");
  const entries = await fs.readdir(roundsRoot, { withFileTypes: true });
  
  // 只返回有效的轮次（有资料或已完成至少一个阶段）
  const validRounds: string[] = [];
  for (const entry of entries) {
    if (entry.isDirectory() && entry.name.startsWith("round-")) {
      const roundPath = path.join(roundsRoot, entry.name);
      // 检查是否有input-package.json或materials文件夹
      try {
        const files = await fs.readdir(roundPath);
        if (files.includes("input-package.json") || files.includes("materials")) {
          validRounds.push(entry.name);
        }
      } catch {
        // 忽略错误
      }
    }
  }
  return validRounds.sort();
}

export function defaultSession(): SessionData {
  return {
    session_id: "default-session",
    title: "Cognition Study",
    current_round: 1,
    status: "active",
    created_at: new Date().toISOString(),
  };
}

export function defaultActionCard(): ActionCard {
  return {
    single_goal: "",
    one_key_point: "",
    minimum_practice: {
      input: "",
      action: "",
      output: "",
    },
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
}

export function defaultSubmission(): Submission {
  return {
    text_result: "",
    table_result_markdown: "",
    code_snippet: "",
    image_paths: [],
  };
}

export function defaultInputPackage(roundId: string): InputPackage {
  return {
    round_id: roundId,
    goal: "",
    materials: [],
    constraints: {
      time: "",
      tools: "",
      ability: "",
    },
    cognition_focus: "",
  };
}

export function sessionPath(): string {
  return path.join(WORKSPACE_ROOT, "session.json");
}

export function safeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export function previousRound(roundId: string, rounds: string[]): string | null {
  const index = rounds.indexOf(roundId);
  if (index <= 0) return null;
  return rounds[index - 1];
}
