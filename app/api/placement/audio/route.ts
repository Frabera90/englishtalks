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
      // The club's voices run fast (first take, 9 Dec: ~200 words a minute at 0.95, ~240 at 1.0): slow them to an
      // exam-like pace of about 160–180 words a minute (Cambridge B1/B2 listening).
      const url = await renderFixedClip(clipFile(item.id), item.clip, { speed: item.level === "B1" ? 0.8 : 0.78, stability: 0.55 });
      out.push({ id: item.id, url });
    }
    return NextResponse.json({ clips: out });
  } catch (err) {
    return errorResponse(err);
  }
}
