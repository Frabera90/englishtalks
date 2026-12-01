import { NextResponse } from "next/server";
import { generateWeekPack, parsePackId } from "@/lib/engine/weekpack";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!parsePackId(id)) return NextResponse.json({ error: "Settimana non valida" }, { status: 400 });
    return NextResponse.json(await generateWeekPack(id));
  } catch (err) {
    return errorResponse(err);
  }
}
