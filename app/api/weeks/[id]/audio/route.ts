import { NextResponse } from "next/server";
import { getWeekPack, updateWeekPack } from "@/lib/store";
import { LEVEL_VOICE, renderPodcastTimed } from "@/lib/engine/tts";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

/** Renders the week's audio with the two real voices (ElevenLabs) and stores the MP3. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pack = await getWeekPack(id);
    if (!pack) return NextResponse.json({ error: "Settimana non trovata" }, { status: 404 });
    const { url, timings } = await renderPodcastTimed(`week-${id}`, pack.episode.lines, LEVEL_VOICE[pack.level]);
    return NextResponse.json(await updateWeekPack(id, (p) => { p.episode.audioUrl = url; p.episode.timings = timings; }));
  } catch (err) {
    return errorResponse(err);
  }
}
