import { NextResponse } from "next/server";
import { z } from "zod";
import { createTopic } from "@/lib/store";
import { AREAS, LEVELS, type Topic } from "@/lib/types";
import { isoWeek } from "@/lib/schedule";
import { errorResponse } from "@/lib/api";

const Body = z.object({
  title: z.string().trim().min(5, "Il tema deve avere almeno 5 caratteri"),
  area: z.enum(AREAS),
  levels: z.array(z.enum(LEVELS)).min(1, "Scegli almeno un livello"),
  angle: z.string().trim().optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const { title, area, levels, angle } = parsed.data;
    const topic: Topic = {
      id: `t-${Date.now().toString(36)}`,
      title,
      area,
      levels,
      angle: angle || undefined,
      week: isoWeek(),
      createdAt: new Date().toISOString(),
      steps: { research: "todo", learning: "todo", social: "todo", qc: "todo" },
      learning: {},
    };
    await createTopic(topic);
    return NextResponse.json(topic);
  } catch (err) {
    return errorResponse(err);
  }
}
