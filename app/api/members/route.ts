import { NextResponse } from "next/server";
import { z } from "zod";
import { getMemberByEmail, getMember, saveMember } from "@/lib/store";
import type { Member } from "@/lib/types";

// Studio only (middleware): create or update a member.
const Body = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  level: z.enum(["B1", "B2"]),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sessionDay: z.string().trim().max(20).optional(),
  sessionTime: z.string().trim().max(10).optional(),
  callUrl: z.string().trim().url().or(z.literal("")).optional(),
  active: z.boolean().default(true),
  leadId: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi" }, { status: 400 });
  const d = parsed.data;
  const email = d.email.toLowerCase();
  const other = await getMemberByEmail(email);
  if (other && other.id !== d.id) return NextResponse.json({ error: `${email} è già iscritto (${other.name}).` }, { status: 409 });
  const prev = d.id ? await getMember(d.id) : undefined;
  const now = new Date().toISOString();
  const m: Member = {
    ...(prev ?? { createdAt: now }),
    id: prev?.id ?? `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: d.name, email, level: d.level, startDate: d.startDate,
    sessionDay: d.sessionDay || undefined, sessionTime: d.sessionTime || undefined, callUrl: d.callUrl || undefined,
    active: d.active, leadId: d.leadId ?? prev?.leadId, updatedAt: now,
  } as Member;
  await saveMember(m);
  return NextResponse.json({ member: m });
}
