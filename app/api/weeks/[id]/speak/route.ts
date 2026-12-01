import { NextResponse } from "next/server";
import { getWeekPack } from "@/lib/store";
import { isSpeakConfigured, speakFeedback, transcribe } from "@/lib/engine/speak";
import { errorResponse } from "@/lib/api";
import { SAMPLE_WEEKS } from "@/data/weekSample";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024; // ~2 minutes of compressed voice, under Vercel's body limit
const hits = new Map<string, number[]>(); // best effort, per server instance
const LIMIT = 12; // answers per hour per address

/** Public: a participant answers one of the week's questions out loud and gets private feedback. Nothing is stored. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!isSpeakConfigured()) return NextResponse.json({ error: "Il feedback a voce non è ancora attivo." }, { status: 503 });

    const pack = (await getWeekPack(id).catch(() => null)) ?? SAMPLE_WEEKS.find((p) => p.id === id) ?? null;
    if (!pack || (pack.status !== "reviewed" && !pack.isSample)) return NextResponse.json({ error: "Settimana non trovata" }, { status: 404 });

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= LIMIT) return NextResponse.json({ error: "Hai fatto tante prove: riprova tra un po'." }, { status: 429 });
    hits.set(ip, [...recent, now]);

    const form = await req.formData();
    const audio = form.get("audio");
    const qIndex = Number(form.get("question"));
    const question = pack.questions[qIndex] ?? pack.questions[0];
    if (!(audio instanceof Blob) || audio.size === 0) return NextResponse.json({ error: "Registrazione mancante." }, { status: 400 });
    if (audio.size > MAX_BYTES) return NextResponse.json({ error: "Registrazione troppo lunga: massimo 2 minuti." }, { status: 413 });

    const transcript = await transcribe(audio);
    return NextResponse.json(await speakFeedback(pack, question, transcript));
  } catch (err) {
    return errorResponse(err);
  }
}
