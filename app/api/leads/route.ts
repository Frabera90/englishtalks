import { NextResponse } from "next/server";
import { bookingEmail, teamAlert } from "@/lib/emails";
import { notifyAddress, sendMail, siteUrl } from "@/lib/mailer";
import type { Lead } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addLead } from "@/lib/store";
import { BOOKABLES, openTalkBookable } from "@/data/sessions";
import { bookingCounts, getOpenTalks } from "@/lib/openTalks";
import { errorResponse } from "@/lib/api";

const Body = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("session"),
    sessionId: z.string(),
    name: z.string().trim().min(2, "Scrivi il tuo nome").max(80),
    email: z.email("Email non valida"),
    level: z.enum(["A2", "B1", "B2", "C1", "C2", "Non so"]),
    note: z.string().trim().max(500).optional(),
    website: z.string().optional(), // honeypot
  }),
  z.object({
    kind: z.literal("newsletter"),
    email: z.email("Email non valida"),
    website: z.string().optional(),
  }),
]);

export async function POST(req: Request) {
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi" }, { status: 400 });
    const data = parsed.data;
    if (data.website) return NextResponse.json({ ok: true }); // bot
    const id = `l-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    if (data.kind === "session") {
      const { talks } = await getOpenTalks();
      const counts = await bookingCounts();
      const session = talks.map((t) => openTalkBookable(t, counts[t.id] ?? 0)).find((s) => s.id === data.sessionId) ?? BOOKABLES.find((s) => s.id === data.sessionId);
      if (!session) return NextResponse.json({ error: "Sessione non trovata" }, { status: 400 });
      const waitlist = session.kind === "openTalk" && session.status === "full";
      const lead: Lead = { id, kind: "session", email: data.email.toLowerCase(), name: data.name, sessionId: session.id, sessionTitle: session.title, level: data.level, note: data.note || undefined, waitlist: waitlist || undefined, createdAt: new Date().toISOString() };
      await addLead(lead);
      if (session.kind === "openTalk") revalidatePath("/");
      // Confirmation to the person and an alert to the team (Gmail). Never blocks or fails the booking.
      const site = siteUrl(req);
      const talk = talks.find((t) => t.id === session.id);
      const team = notifyAddress();
      await Promise.all([
        sendMail(bookingEmail(lead, session, talk, site, waitlist)),
        team ? sendMail(teamAlert(lead, session, site, waitlist, team)) : Promise.resolve(false),
      ]);
      return NextResponse.json({ ok: true, waitlist });
    } else {
      await addLead({ id, kind: "newsletter", email: data.email.toLowerCase(), createdAt: new Date().toISOString() });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
