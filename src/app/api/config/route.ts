import { NextResponse } from "next/server";
import { readConfig, writeConfig } from "@/lib/config";
import type { DeckConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await readConfig();
  return NextResponse.json(config);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DeckConfig;
    if (!body || !Array.isArray(body.pages)) {
      return NextResponse.json({ error: "Invalid config" }, { status: 400 });
    }
    await writeConfig(body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
