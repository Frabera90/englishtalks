import { NextResponse } from "next/server";
import { z } from "zod";
import { updateWeekPack } from "@/lib/store";
import { errorResponse } from "@/lib/api";

const Body = z.union([
  z.object({ status: z.enum(["draft", "reviewed"]) }),
  z.object({ recapId: z.string(), recapStatus: z.enum(["draft", "approved"]) }),
  z.object({ recapId: z.string(), remove: z.literal(true) }),
  // Hand-edited dialogue (same number of lines, same speakers): clears the old voices.
  z.object({ lines: z.array(z.string().trim().min(1).max(600)), simplified: z.boolean().optional() }),
  // Extra glossary entries (word form → Italian), merged into the lesson's glossary.
  z.object({ glossaryAdd: z.record(z.string().max(60), z.string().max(120)) }),
]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
    const body = parsed.data;
    const pack = await updateWeekPack(id, (p) => {
      if ("status" in body) p.status = body.status;
      else if ("lines" in body) {
        if (body.lines.length !== p.episode.lines.length) throw new Error(`Servono ${p.episode.lines.length} battute, ne sono arrivate ${body.lines.length}.`);
        p.episode = { ...p.episode, lines: p.episode.lines.map((l, i) => ({ ...l, text: body.lines[i] })), audioUrl: undefined, timings: undefined };
        if (body.simplified) p.simplifiedAt = new Date().toISOString();
      } else if ("glossaryAdd" in body) {
        p.glossary = { ...(p.glossary ?? {}), ...Object.fromEntries(Object.entries(body.glossaryAdd).map(([k, v]) => [k.toLowerCase().replace(/’/g, "'"), v])) };
      }
      else if ("remove" in body) p.recaps = p.recaps.filter((r) => r.id !== body.recapId);
      else {
        const r = p.recaps.find((x) => x.id === body.recapId);
        if (r) r.status = body.recapStatus;
      }
    });
    return NextResponse.json(pack);
  } catch (err) {
    return errorResponse(err);
  }
}
