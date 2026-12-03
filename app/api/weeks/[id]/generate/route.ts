import { NextResponse } from "next/server";
import { generateWeekPack, parsePackId } from "@/lib/engine/weekpack";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!parsePackId(id)) return NextResponse.json({ error: "Settimana non valida" }, { status: 400 });
    const body = (await req.json().catch(() => ({}))) as { part?: string };
    const PARTS = ["episode", "materials", "exercises", "simplify", "glossary"] as const;
    const part = PARTS.find((p) => p === body.part);
    return NextResponse.json(await generateWeekPack(id, part));
  } catch (err) {
    return errorResponse(err);
  }
}
