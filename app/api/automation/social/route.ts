import { NextResponse } from "next/server";
import { autopilotMode, duePosts, RENDER_AHEAD_HOURS, slotsToWrite } from "@/lib/social/autopilotServer";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { instagramReady } from "@/lib/publish/instagram";
import { linkedinReady } from "@/lib/publish/linkedin";
import { errorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";

/** The runner's to-do list: posts to write and posts to render (due now or coming in the next hours). Publishing is done by Vercel Cron. */
export async function GET(req: Request) {
  try {
    const now = new URL(req.url).searchParams.get("now");
    const at = now ? new Date(now) : new Date();
    const mode = autopilotMode();
    const write = mode !== "off" && isClaudeConfigured() ? await slotsToWrite(at) : [];
    const { due, skipped } = await duePosts(at, RENDER_AHEAD_HOURS);
    return NextResponse.json({ mode, platforms: { instagram: instagramReady(), linkedin: linkedinReady() }, write, due, skipped });
  } catch (err) {
    return errorResponse(err);
  }
}
