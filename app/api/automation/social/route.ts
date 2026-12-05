import { NextResponse } from "next/server";
import { autopilotMode, duePosts, slotsToWrite } from "@/lib/social/autopilotServer";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { instagramReady } from "@/lib/publish/instagram";
import { linkedinReady } from "@/lib/publish/linkedin";
import { errorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";

/** The runner's to-do list: posts to write, posts to render and publish. */
export async function GET(req: Request) {
  try {
    const now = new URL(req.url).searchParams.get("now");
    const at = now ? new Date(now) : new Date();
    const mode = autopilotMode();
    const write = mode !== "off" && isClaudeConfigured() ? await slotsToWrite(at) : [];
    const { due, skipped } = await duePosts(at);
    return NextResponse.json({ mode, platforms: { instagram: instagramReady(), linkedin: linkedinReady() }, write, due, skipped });
  } catch (err) {
    return errorResponse(err);
  }
}
