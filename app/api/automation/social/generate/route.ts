import { NextResponse } from "next/server";
import { generateSocialPost } from "@/lib/engine/social";
import { planWeek } from "@/lib/social/plan";
import { isReel } from "@/lib/social/formats";
import { recordReelVoice } from "@/lib/social/voice";
import { isTtsConfigured } from "@/lib/engine/tts";
import { saveSocialPost } from "@/lib/store";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

/** Writes one planned post and, for reels, records its voice. */
export async function POST(req: Request) {
  try {
    const { week, slotId } = (await req.json()) as { week?: string; slotId?: string };
    if (!week || !/^\d{4}-W\d{2}$/.test(week)) return NextResponse.json({ error: "Settimana non valida" }, { status: 400 });
    const slot = planWeek(week).find((s) => s.id === slotId);
    if (!slot) return NextResponse.json({ error: "Post non previsto nel piano" }, { status: 400 });
    let post = await generateSocialPost(slot);
    if (isReel(post.format) && isTtsConfigured()) {
      post = await recordReelVoice(post);
      await saveSocialPost(post);
    }
    return NextResponse.json({ id: post.id, qc: post.qc ?? [], voice: Boolean(post.voice) });
  } catch (err) {
    return errorResponse(err);
  }
}
