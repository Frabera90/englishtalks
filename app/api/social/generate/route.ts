import { NextResponse } from "next/server";
import { generateSocialPost } from "@/lib/engine/social";
import { planWeek } from "@/lib/social/plan";
import { errorResponse } from "@/lib/api";

export const maxDuration = 120;

/** Writes one post of the weekly plan: { week, slotId, clubWeek? }. The Studio calls it slot by slot. */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { week?: string; slotId?: string; clubWeek?: number };
    if (!body.week || !/^\d{4}-W\d{2}$/.test(body.week)) return NextResponse.json({ error: "Settimana non valida" }, { status: 400 });
    const slot = planWeek(body.week, body.clubWeek).find((s) => s.id === body.slotId);
    if (!slot) return NextResponse.json({ error: "Post non previsto nel piano" }, { status: 400 });
    return NextResponse.json(await generateSocialPost(slot));
  } catch (err) {
    return errorResponse(err);
  }
}
