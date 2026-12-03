import { NextResponse } from "next/server";
import { z } from "zod";
import { currentMember } from "@/lib/memberSession";
import { saveMember } from "@/lib/store";

// The member's own notes for a lesson, kept in their account.
export async function POST(req: Request) {
  const m = await currentMember();
  if (!m) return NextResponse.json({ error: "Accesso scaduto: rientra dalla tua email." }, { status: 401 });
  const parsed = z.object({ lessonId: z.string().regex(/^s\d-w\d-b[12]$/), text: z.string().max(5000) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dati non validi" }, { status: 400 });
  m.notes = { ...(m.notes ?? {}), [parsed.data.lessonId]: parsed.data.text };
  m.updatedAt = new Date().toISOString();
  await saveMember(m);
  return NextResponse.json({ ok: true });
}
