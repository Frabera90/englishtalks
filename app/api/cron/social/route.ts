import { NextResponse } from "next/server";
import { publishDue, startRenderJob } from "@/lib/social/autopilotServer";
import { errorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Called by Vercel Cron (vercel.json) right after each slot time: publishes the approved posts that are due
 * and whose files the GitHub runner has already prepared. Access is checked in middleware.ts (cronOk).
 */
export async function GET() {
  try {
    const r = await publishDue();
    // Then have the files of the coming posts prepared, whatever GitHub's own schedule does.
    const render = await startRenderJob();
    console.log(`cron social · modo ${r.mode} · ${r.log.length ? r.log.join(" | ") : "niente da pubblicare"} · ${render}`);
    return NextResponse.json({ ...r, render });
  } catch (err) {
    return errorResponse(err);
  }
}
