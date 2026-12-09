import { audioFrames } from "./mp3";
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

/**
 * Flash v2.5 costs half the credits of Multilingual v2 (0.5 per character via the API) with very similar
 * English. Set ELEVENLABS_MODEL=eleven_multilingual_v2 for the richest voice when the plan allows it.
 */
export function ttsModel() {
  return process.env.ELEVENLABS_MODEL?.trim() || "eleven_flash_v2_5";
}

/** Delivery of the weekly episodes: slower and steadier for B1, like learner podcasts (BBC Learning English). */
export type VoiceSettings = { speed?: number; stability?: number };
export const LEVEL_VOICE: Record<"B1" | "B2", VoiceSettings> = {
  B1: { speed: 0.85, stability: 0.6 },
  B2: { speed: 0.92, stability: 0.55 },
};

async function speak(text: string, voiceId: string, attempt = 0, settings?: VoiceSettings): Promise<Buffer> {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY!,
      "content-type": "application/json",
      accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: ttsModel(),
      ...(settings ? { voice_settings: { stability: settings.stability ?? 0.5, similarity_boost: 0.75, speed: settings.speed ?? 1 } } : {}),
    }),
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    return speak(text, voiceId, attempt + 1, settings);
  }
  if (!res.ok) throw new EngineError(`ElevenLabs: ${res.status} ${await res.text().catch(() => "")}`.slice(0, 300));
  return Buffer.from(await res.arrayBuffer());
}

/** Renders a list of speaker lines to one MP3 file and returns its public URL. */
async function renderTimed(name: string, lines: { voiceId: string; text: string }[], settings?: VoiceSettings) {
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
      rendered[i] = lines[i].text.trim() ? await speak(lines[i].text, lines[i].voiceId, 0, settings) : Buffer.alloc(0);
    }
  }));
  for (const raw of rendered) {
    const part = raw.length ? audioFrames(raw) : raw;
    timings.push(Math.round((bytes / 16000) * 100) / 100);
    if (part.length) parts.push(part);
    bytes += part.length;
  }
  // MP3 frames are self-contained, so same-format segments can be concatenated once each part's
  // own header frame is gone (see mp3.ts: otherwise iPhones think the episode lasts 2 seconds).
  return { url: await storeAudio(name, Buffer.concat(parts)), timings };
}

/**
 * A short fixed clip (the level test's listening items): lines read by the host (f) or guest (m) voice,
 * joined into one MP3 at a stable path, overwritten when regenerated. Returns its public URL.
 */
export async function renderFixedClip(file: string, lines: { voice: "f" | "m"; text: string }[], settings?: VoiceSettings) {
  if (!isTtsConfigured()) throw new EngineError("Voci non configurate: aggiungi ELEVENLABS_API_KEY e gli ID delle due voci.");
  if (!isSupabaseConfigured()) throw new EngineError("Serve Supabase per salvare l'audio del test.");
  const parts: Buffer[] = [];
  for (const l of lines) {
    const voiceId = l.voice === "f" ? process.env.ELEVENLABS_VOICE_HOST! : process.env.ELEVENLABS_VOICE_GUEST!;
    parts.push(audioFrames(await speak(l.text, voiceId, 0, settings)));
  }
  const { error } = await supabase().storage.from("media").upload(file, Buffer.concat(parts), { contentType: "audio/mpeg", upsert: true, cacheControl: "300" });
  if (error) throw new EngineError(`Upload audio: ${error.message}`);
  return supabase().storage.from("media").getPublicUrl(file).data.publicUrl;
}

/** Public URL of a file in the media bucket (it may not exist yet). */
export function mediaPublicUrl(file: string) {
  return isSupabaseConfigured() ? supabase().storage.from("media").getPublicUrl(file).data.publicUrl : null;
}

/** Saves an MP3 in Supabase storage (or locally) and returns its public URL. */
export async function storeAudio(name: string, audio: Buffer) {
  const file = `${name}-${Date.now()}.mp3`;
  if (isSupabaseConfigured()) {
    const { error } = await supabase().storage.from("media").upload(file, audio, { contentType: "audio/mpeg" });
    if (error) throw new EngineError(`Upload audio: ${error.message}`);
    return supabase().storage.from("media").getPublicUrl(file).data.publicUrl;
  }
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, file), audio);
  return `/api/media/${file}`;
}

/** One line spoken by the host voice, with the start and end time of every word (for karaoke captions). */
export async function speakTimed(text: string, attempt = 0): Promise<{ audio: Buffer; duration: number; words: { w: string; start: number; end: number }[] }> {
  if (!isTtsConfigured()) throw new EngineError("Voci non configurate: aggiungi ELEVENLABS_API_KEY e gli ID delle due voci.");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_HOST}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY!, "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: ttsModel() }),
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    return speakTimed(text, attempt + 1);
  }
  if (!res.ok) throw new EngineError(`ElevenLabs: ${res.status} ${await res.text().catch(() => "")}`.slice(0, 300));
  const data = (await res.json()) as {
    audio_base64: string;
    alignment?: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
  };
  const audio = Buffer.from(data.audio_base64, "base64");
  const words: { w: string; start: number; end: number }[] = [];
  const a = data.alignment;
  if (a) {
    let cur: { w: string; start: number; end: number } | null = null;
    a.characters.forEach((ch, i) => {
      if (/\s/.test(ch)) { if (cur) words.push(cur); cur = null; return; }
      if (!cur) cur = { w: "", start: a.character_start_times_seconds[i], end: 0 };
      cur.w += ch;
      cur.end = a.character_end_times_seconds[i];
    });
    if (cur) words.push(cur);
  }
  return { audio, duration: audio.length / 16000, words };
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
export function renderPodcastTimed(name: string, lines: PodcastLine[], settings?: VoiceSettings) {
  return renderTimed(name, podcastVoices(lines), settings);
}

export function renderReelVoice(name: string, beats: ReelBeat[]) {
  const host = process.env.ELEVENLABS_VOICE_HOST!;
  return render(name, beats.map((b) => ({ voiceId: host, text: b.voice })));
}
