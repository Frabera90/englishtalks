import { NextResponse } from "next/server";
import { getSocialPost } from "@/lib/store";
import { autopilotMode, publishPost } from "@/lib/social/autopilotServer";
import { blockedReason } from "@/lib/social/autopilot";
import { errorResponse } from "@/lib/api";

export const maxDuration = 120;

/** Publishes one post (checked again here: approval, mode, already published). */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = await getSocialPost(id);
    if (!post) return NextResponse.json({ error: "Post non trovato" }, { status: 404 });
    const reason = blockedReason(post, autopilotMode());
    if (reason) return NextResponse.json({ state: "skipped", reason });
    const { state, post: next } = await publishPost(post);
    return NextResponse.json({ state, url: next.published?.url });
  } catch (err) {
    return errorResponse(err);
  }
}
