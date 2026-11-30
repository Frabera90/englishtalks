import { NextResponse } from "next/server";
import { z } from "zod";
import { addCalendarItems, getTopic, listCalendar } from "@/lib/store";
import { itemsForTopic, nextPublishingWednesday } from "@/lib/schedule";
import { errorResponse } from "@/lib/api";

const Body = z.object({ slot: z.number().int().min(0).max(2) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Slot non valido" }, { status: 400 });
    const topic = await getTopic(id);
    if (!topic) return NextResponse.json({ error: "Tema non trovato" }, { status: 404 });
    if (!topic.social) return NextResponse.json({ error: "Mancano i contenuti social." }, { status: 400 });
    if (!topic.qc?.passed || topic.steps.qc !== "done")
      return NextResponse.json({ error: "Il controllo qualità deve essere superato prima di programmare." }, { status: 400 });
    const existing = (await listCalendar()).filter((c) => c.topicId === id && c.status !== "published");
    if (existing.length) return NextResponse.json({ error: "Questo tema è già in calendario." }, { status: 400 });
    const items = itemsForTopic(topic, parsed.data.slot, nextPublishingWednesday());
    await addCalendarItems(items);
    return NextResponse.json(items);
  } catch (err) {
    return errorResponse(err);
  }
}
