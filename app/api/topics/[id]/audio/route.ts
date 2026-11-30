import { NextResponse } from "next/server";
import { z } from "zod";
import { getTopic, updateTopic } from "@/lib/store";
import { renderPodcast, renderReelVoice } from "@/lib/engine/tts";
import { LEVELS } from "@/lib/types";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

const Body = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("podcast"), level: z.enum(LEVELS) }),
  z.object({ kind: z.literal("reel") }),
]);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
    const topic = await getTopic(id);
    if (!topic) return NextResponse.json({ error: "Tema non trovato" }, { status: 404 });
    const body = parsed.data;
    if (body.kind === "podcast") {
      const pack = topic.learning[body.level];
      if (!pack) return NextResponse.json({ error: "Manca il percorso per questo livello." }, { status: 400 });
      const url = await renderPodcast(`${id}-${body.level}`, pack.podcast.lines);
      await updateTopic(id, (t) => {
        t.learning[body.level]!.podcast.audioUrl = url;
      });
      return NextResponse.json({ url });
    }
    if (!topic.social) return NextResponse.json({ error: "Mancano i contenuti social." }, { status: 400 });
    const url = await renderReelVoice(`${id}-reel`, topic.social.reel.beats);
    await updateTopic(id, (t) => {
      t.social!.reel.audioUrl = url;
    });
    return NextResponse.json({ url });
  } catch (err) {
    return errorResponse(err);
  }
}
