import { NextResponse } from "next/server";
import { z } from "zod";
import { currentMember } from "@/lib/memberSession";
import { saveMember } from "@/lib/store";

// Saved words follow the member across devices: the area sends the device's words, the account keeps the union.
const Word = z.object({ w: z.string().max(60), it: z.string().max(120), ex: z.string().max(600), source: z.string().max(200), sourceLabel: z.string().max(200), at: z.string().max(40) });

export async function POST(req: Request) {
  const m = await currentMember();
  if (!m) return NextResponse.json({ error: "Accesso scaduto" }, { status: 401 });
  const parsed = z.object({ words: z.array(Word).max(2000), remove: z.array(z.string()).max(2000).optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dati non validi" }, { status: 400 });
  const byWord = new Map((m.words ?? []).map((w) => [w.w, w]));
  for (const w of parsed.data.words) if (!byWord.has(w.w)) byWord.set(w.w, w);
  for (const r of parsed.data.remove ?? []) byWord.delete(r);
  m.words = [...byWord.values()].sort((a, b) => b.at.localeCompare(a.at));
  m.updatedAt = new Date().toISOString();
  await saveMember(m);
  return NextResponse.json({ words: m.words });
}
