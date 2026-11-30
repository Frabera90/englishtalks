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

async function speak(text: string, voiceId: string): Promise<Buffer> {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY!,
      "content-type": "application/json",
      accept: "audio/mpeg",
    },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
  });
  if (!res.ok) throw new EngineError(`ElevenLabs: ${res.status} ${await res.text().catch(() => "")}`.slice(0, 300));
  return Buffer.from(await res.arrayBuffer());
}

/** Renders a list of speaker lines to one MP3 file and returns its public URL. */
async function render(name: string, lines: { voiceId: string; text: string }[]) {
  if (!isTtsConfigured()) throw new EngineError("Voci non configurate: aggiungi ELEVENLABS_API_KEY e gli ID delle due voci.");
  const parts: Buffer[] = [];
  for (const line of lines) if (line.text.trim()) parts.push(await speak(line.text, line.voiceId));
  const file = `${name}-${Date.now()}.mp3`;
  // MP3 frames are self-contained, so same-format segments can be concatenated.
  const audio = Buffer.concat(parts);
  if (isSupabaseConfigured()) {
    const { error } = await supabase().storage.from("media").upload(file, audio, { contentType: "audio/mpeg" });
    if (error) throw new EngineError(`Upload audio: ${error.message}`);
    return supabase().storage.from("media").getPublicUrl(file).data.publicUrl;
  }
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, file), audio);
  return `/api/media/${file}`;
}

export function renderPodcast(name: string, lines: PodcastLine[]) {
  const host = process.env.ELEVENLABS_VOICE_HOST!;
  const guest = process.env.ELEVENLABS_VOICE_GUEST!;
  return render(name, lines.map((l) => ({ voiceId: l.speaker === "host" ? host : guest, text: l.text })));
}

export function renderReelVoice(name: string, beats: ReelBeat[]) {
  const host = process.env.ELEVENLABS_VOICE_HOST!;
  return render(name, beats.map((b) => ({ voiceId: host, text: b.voice })));
}
