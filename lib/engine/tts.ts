import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { EngineError } from "./claude";
import type { PodcastLine, ReelBeat } from "@/lib/types";
import { isSupabaseConfigured, supabase } from "@/lib/storage/supabase";

// Real voices via ElevenLabs. Without a key the Studio falls back to the browser's
// built-in speech synthesis, clearly labelled as a preview.

export function isTtsConfigured() {
  return Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_HOST && process.env.ELEVENLABS_VOICE_GUEST);
}

export const MEDIA_DIR = path.join(process.cwd(), "data", "media");

async function speak(text: string, voiceId: string, attempt = 0): Promise<Buffer> {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY!,
      "content-type": "application/json",
      accept: "audio/mpeg",
    },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    return speak(text, voiceId, attempt + 1);
  }
  if (!res.ok) throw new EngineError(`ElevenLabs: ${res.status} ${await res.text().catch(() => "")}`.slice(0, 300));
  return Buffer.from(await res.arrayBuffer());
}

/** Renders a list of speaker lines to one MP3 file and returns its public URL. */
async function renderTimed(name: string, lines: { voiceId: string; text: string }[]) {
  if (!isTtsConfigured()) throw new EngineError("Voci non configurate: aggiungi ELEVENLABS_API_KEY e gli ID delle due voci.");
  const parts: Buffer[] = [];
  // Start time of each line in seconds. mp3_44100_128 is constant bitrate: 16,000 bytes per second.
  const timings: number[] = [];
  let bytes = 0;
  // Long episodes have 40–55 lines: render 2 at a time (the lowest ElevenLabs plans allow 2 parallel requests), keep the order.
  const rendered: Buffer[] = new Array(lines.length);
  let next = 0;
  await Promise.all(Array.from({ length: 2 }, async () => {
    while (next < lines.length) {
      const i = next++;
      rendered[i] = lines[i].text.trim() ? await speak(lines[i].text, lines[i].voiceId) : Buffer.alloc(0);
    }
  }));
  for (const part of rendered) {
    timings.push(Math.round((bytes / 16000) * 100) / 100);
    if (part.length) parts.push(part);
    bytes += part.length;
  }
  const file = `${name}-${Date.now()}.mp3`;
  // MP3 frames are self-contained, so same-format segments can be concatenated.
  const audio = Buffer.concat(parts);
  if (isSupabaseConfigured()) {
    const { error } = await supabase().storage.from("media").upload(file, audio, { contentType: "audio/mpeg" });
    if (error) throw new EngineError(`Upload audio: ${error.message}`);
    return { url: supabase().storage.from("media").getPublicUrl(file).data.publicUrl, timings };
  }
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, file), audio);
  return { url: `/api/media/${file}`, timings };
}

async function render(name: string, lines: { voiceId: string; text: string }[]) {
  return (await renderTimed(name, lines)).url;
}

function podcastVoices(lines: PodcastLine[]) {
  const host = process.env.ELEVENLABS_VOICE_HOST!;
  const guest = process.env.ELEVENLABS_VOICE_GUEST!;
  return lines.map((l) => ({ voiceId: l.speaker === "host" ? host : guest, text: l.text }));
}

export function renderPodcast(name: string, lines: PodcastLine[]) {
  return render(name, podcastVoices(lines));
}

/** Same as renderPodcast, plus the start time of every line (for the animated player). */
export function renderPodcastTimed(name: string, lines: PodcastLine[]) {
  return renderTimed(name, podcastVoices(lines));
}

export function renderReelVoice(name: string, beats: ReelBeat[]) {
  const host = process.env.ELEVENLABS_VOICE_HOST!;
  return render(name, beats.map((b) => ({ voiceId: host, text: b.voice })));
}
