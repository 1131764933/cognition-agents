import { NextResponse } from "next/server";
import { defaultSession, readJson, sessionPath, writeJson } from "@/lib/workspace";
import type { SessionData } from "@/lib/types";

export async function GET() {
  const existing = await readJson<SessionData>(sessionPath());
  return NextResponse.json(existing ?? defaultSession());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<SessionData>;
  const existing = (await readJson<SessionData>(sessionPath())) ?? defaultSession();
  const next: SessionData = {
    ...existing,
    ...payload,
  };
  await writeJson(sessionPath(), next);
  return NextResponse.json(next);
}
