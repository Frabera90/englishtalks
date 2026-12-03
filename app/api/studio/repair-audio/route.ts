import { NextResponse } from "next/server";
import { listWeekPacks, updateWeekPack } from "@/lib/store";
import { cleanJoined } from "@/lib/engine/mp3";
import { storeAudio } from "@/lib/engine/tts";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

/**
 * Re-saves every week's episode MP3 without the per-part header frames left by older joins,
 * so iPhones read the right length. Free: no voice is regenerated. Safe to run more than once.
 * Body (optional): { ids?: string[] } to limit the run.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { ids?: string[] };
    const packs = (await listWeekPacks()).filter((p) => p.episode.audioUrl && (!body.ids || body.ids.includes(p.id)));
    const done: { id: string; before: number; after: number }[] = [];
    for (const p of packs) {
      const url = p.episode.audioUrl!;
      const res = await fetch(url.startsWith("/") ? new URL(url, req.url) : url);
      if (!res.ok) continue;
      const raw = Buffer.from(await res.arrayBuffer());
      const clean = cleanJoined(raw);
      if (clean.length === raw.length) continue;
      const fixed = await storeAudio(`week-${p.id}`, clean);
      await updateWeekPack(p.id, (x) => { x.episode.audioUrl = fixed; });
      done.push({ id: p.id, before: raw.length, after: clean.length });
    }
    return NextResponse.json({ checked: packs.length, repaired: done });
  } catch (err) {
    return errorResponse(err);
  }
}
