import { NextResponse } from "next/server";
import { z } from "zod";
import { bookingContext } from "@/lib/booking";
import { addLead } from "@/lib/store";
import { recordFunnel } from "@/lib/funnel";
import { notifyAddress, sendMail, siteUrl } from "@/lib/mailer";
import { sessionBookingEmail, teamAlert } from "@/lib/emails";
import { syncLeadToNotion } from "@/lib/notion";
import { errorResponse } from "@/lib/api";
import { missionOf, resolveMaterial } from "@/lib/material";
import type { Lead } from "@/lib/types";

// Public: booking a dated session with the personal link received after the level test (one click).
const Body = z.object({ t: z.string().min(10).max(300), sessionId: z.string().min(1).max(80) });

export async function POST(req: Request) {
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
    const ctx = await bookingContext(parsed.data.t);
    if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: 400 });
    const talk = ctx.sessions.find((s) => s.id === parsed.data.sessionId);
    if (!talk) return NextResponse.json({ error: "Questa serata nel frattempo è cambiata: scegline un'altra, oppure scrivici a info@englishtalks.it." }, { status: 400 });
    if (ctx.booked.has(talk.id)) return NextResponse.json({ ok: true, already: true, when: talk.when });
    const { lead: test } = ctx;
    const lead: Lead = {
      id: `l-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      kind: "session", email: test.email, name: test.name, phone: test.phone, level: test.level,
      sessionId: talk.id, sessionTitle: `${talk.title} · ${talk.when}`, note: "Prenotato dal link del test",
      createdAt: new Date().toISOString(),
    };
    await addLead(lead);
    const site = siteUrl(req);
    const team = notifyAddress();
    const first = ctx.bookedBefore === 0;
    if (first) await recordFunnel("booked");
    await Promise.all([
      sendMail(sessionBookingEmail(lead, { ...talk, materialUrl: await resolveMaterial(talk, site) }, site, first, missionOf(talk))),
      team ? sendMail(teamAlert(lead, { id: talk.id, title: talk.title, eyebrow: "Sessione", when: talk.when, kind: "club" }, site, false, team)) : Promise.resolve(false),
      syncLeadToNotion(lead, { id: `week-${talk.id}`, title: `${talk.title} · ${talk.when}`, kind: "club", date: talk.date }),
    ]);
    return NextResponse.json({ ok: true, when: talk.when, first });
  } catch (err) {
    return errorResponse(err);
  }
}
