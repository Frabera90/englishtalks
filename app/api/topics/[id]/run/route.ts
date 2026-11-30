import { NextResponse } from "next/server";
import { z } from "zod";
import { runStep } from "@/lib/engine/pipeline";
import { getTopic } from "@/lib/store";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

const Body = z.object({ step: z.enum(["research", "learning", "social", "qc"]) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Passaggio non valido" }, { status: 400 });
    await runStep(id, parsed.data.step);
    return NextResponse.json(await getTopic(id));
  } catch (err) {
    return errorResponse(err);
  }
}
