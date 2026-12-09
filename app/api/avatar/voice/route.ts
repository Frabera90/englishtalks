import { NextResponse } from "next/server";
import { z } from "zod";
import { renderFixedClip } from "@/lib/engine/tts";
import { errorResponse } from "@/lib/api";

export const maxDuration = 60;

const Body = z.object({
  /** Short slug for the file name, e.g. "invito-club". */
  name: z.string().regex(/^[a-z0-9-]{2,40}$/),
  text: z.string().trim().min(5).max(800),
  speed: z.number().min(0.7).max(1.1).optional(),
});

/** Studio only (middleware): Nadia's voice (the host voice of the podcast) for the AI-avatar videos (9 Dec 2026).
 *  Saves avatar/nadia-<name>.mp3 in the media bucket and returns its URL. ~1 ElevenLabs credit per character. */
export async function POST(req: Request) {
  try {
    const { name, text, speed } = Body.parse(await req.json());
    const url = await renderFixedClip(`avatar/nadia-${name}.mp3`, [{ voice: "f", text }], { speed: speed ?? 0.92, stability: 0.5 });
    return NextResponse.json({ url });
  } catch (err) {
    return errorResponse(err);
  }
}
