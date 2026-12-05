import "server-only";
import { speakTimed, storeAudio } from "@/lib/engine/tts";
import { reelScript } from "./reel";
import type { SocialPost } from "./types";

/** Records the voice of a reel: one segment per line, with the time of every word. */
export async function recordReelVoice(post: SocialPost): Promise<SocialPost> {
  const script = reelScript(post);
  if (!script.length) throw new Error("Questo post non è un reel");
  const segments = [];
  for (let i = 0; i < script.length; i++) {
    const s = await speakTimed(script[i]);
    segments.push({ url: await storeAudio(`reel-${post.id}-${i}`, s.audio), duration: s.duration, words: s.words });
  }
  const next: SocialPost = { ...post, voice: { segments, createdAt: new Date().toISOString() }, updatedAt: new Date().toISOString() };
  delete next.media;
  return next;
}
