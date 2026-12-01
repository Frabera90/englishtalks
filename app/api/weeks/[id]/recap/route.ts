import { NextResponse } from "next/server";
import { z } from "zod";
import { draftRecap } from "@/lib/engine/weekpack";
import { errorResponse } from "@/lib/api";

export const maxDuration = 120;

const Body = z.object({ participant: z.string().trim().min(1).max(80), notes: z.string().trim().min(10).max(4000) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Servono il nome e almeno qualche riga di appunti." }, { status: 400 });
    return NextResponse.json(await draftRecap(id, parsed.data.participant, parsed.data.notes));
  } catch (err) {
    return errorResponse(err);
  }
}
