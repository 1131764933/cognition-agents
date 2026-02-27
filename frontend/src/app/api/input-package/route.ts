import path from "path";
import { NextResponse } from "next/server";
import type { InputPackage, MaterialItem } from "@/lib/types";
import {
  defaultInputPackage,
  ensureDirs,
  filePath,
  materialsDir,
  normalizeRoundId,
  readJson,
  safeFileName,
  writeJson,
  writeText,
} from "@/lib/workspace";
import { promises as fs } from "fs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roundId = normalizeRoundId(searchParams.get("roundId") ?? "round-001");
  await ensureDirs(roundId);
  const existing = await readJson<InputPackage>(filePath(roundId, "input-package.json"));
  return NextResponse.json(existing ?? defaultInputPackage(roundId));
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const roundId = normalizeRoundId(String(formData.get("roundId") ?? "round-001"));
  const goal = String(formData.get("goal") ?? "");
  const cognitionFocus = String(formData.get("cognitionFocus") ?? "");
  const time = String(formData.get("time") ?? "");
  const tools = String(formData.get("tools") ?? "");
  const ability = String(formData.get("ability") ?? "");
  const pastedText = String(formData.get("pastedText") ?? "");

  await ensureDirs(roundId);
  const materials: MaterialItem[] = [];

  if (pastedText.trim()) {
    const textFileName = `source-${Date.now()}.md`;
    await writeText(path.join(materialsDir(roundId), textFileName), pastedText);
    materials.push({
      type: "text",
      name: textFileName,
      path: `materials/${textFileName}`,
    });
  }

  const uploads = formData.getAll("uploads");
  for (const item of uploads) {
    if (typeof item === "string") continue;
    const sanitized = safeFileName(item.name || `upload-${Date.now()}`);
    const bytes = Buffer.from(await item.arrayBuffer());
    await fs.writeFile(path.join(materialsDir(roundId), sanitized), bytes);
    materials.push({
      type: "file",
      name: sanitized,
      path: `materials/${sanitized}`,
    });
  }

  const inputPackage: InputPackage = {
    round_id: roundId,
    goal,
    materials,
    constraints: {
      time,
      tools,
      ability,
    },
    cognition_focus: cognitionFocus,
  };

  await writeJson(filePath(roundId, "input-package.json"), inputPackage);
  return NextResponse.json(inputPackage);
}
