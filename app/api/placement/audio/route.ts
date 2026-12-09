import { NextResponse } from "next/server";
import { PLACEMENT, clipFile } from "@/data/placement";
import { renderFixedClip } from "@/lib/engine/tts";
import { errorResponse } from "@/lib/api";

export const maxDuration = 120;

/** Studio only (middleware): makes the level test's listening MP3s with the club's voices. About 700 characters in all. */
export async function POST() {
  try {
    const out: { id: string; url: string }[] = [];
    for (const item of PLACEMENT) {
      if (!item.clip) continue;
      // Natural pace, a touch slower for the B1 item.
      const url = await renderFixedClip(clipFile(item.id), item.clip, { speed: item.level === "B1" ? 0.95 : 1, stability: 0.5 });
      out.push({ id: item.id, url });
    }
    return NextResponse.json({ clips: out });
  } catch (err) {
    return errorResponse(err);
  }
}
