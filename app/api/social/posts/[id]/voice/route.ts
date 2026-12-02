import { NextResponse } from "next/server";
import { getSocialPost, saveSocialPost } from "@/lib/store";
import { speakTimed, storeAudio } from "@/lib/engine/tts";
import { reelScript } from "@/lib/social/reel";
import { errorResponse } from "@/lib/api";
import { SOCIAL_SAMPLES } from "@/data/socialSamples";

export const maxDuration = 120;

/** Records the voice of a reel: one segment per line, with the time of every word. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    // The hand-written examples live in code: their voice is saved as a stored copy.
    const post = (await getSocialPost(id)) ?? SOCIAL_SAMPLES.find((p) => p.id === id);
    if (!post) return NextResponse.json({ error: "Post non trovato" }, { status: 404 });
    const script = reelScript(post);
    if (!script.length) return NextResponse.json({ error: "Questo post non è un reel" }, { status: 400 });
    const segments = [];
    for (let i = 0; i < script.length; i++) {
      const s = await speakTimed(script[i]);
      segments.push({ url: await storeAudio(`reel-${id}-${i}`, s.audio), duration: s.duration, words: s.words });
    }
    const next = { ...post, voice: { segments, createdAt: new Date().toISOString() }, updatedAt: new Date().toISOString() };
    await saveSocialPost(next);
    return NextResponse.json(next);
  } catch (err) {
    return errorResponse(err);
  }
}
