import { NextResponse } from "next/server";
import { bookingEmail, teamAlert, testResultEmail } from "@/lib/emails";
import { resultNote, scorePlacement } from "@/data/placement";
import { notifyAddress, sendMail, siteUrl } from "@/lib/mailer";
import type { Lead } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addLead } from "@/lib/store";
import { recordFunnel } from "@/lib/funnel";
import { BOOKABLES, invitableSessions, openTalkBookable } from "@/data/sessions";
import { bookingToken, bookingUrl } from "@/lib/bookingToken";
import { bookingCounts, getOpenTalks } from "@/lib/openTalks";
import { errorResponse } from "@/lib/api";
import { syncLeadToNotion } from "@/lib/notion";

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
    kind: z.literal("test"),
    name: z.string().trim().min(2, "Scrivi il tuo nome").max(80),
    email: z.email("Email non valida"),
    whatsapp: z.string().trim().max(30).optional(),
    invitedBy: z.string().trim().max(80).optional(), // "porta un amico" (9 Dec 2026): both get the next session free
    source: z.string().regex(/^[a-z0-9_-]{1,40}$/).optional(), // first-touch channel from ?da= or utm_source (11 Dec 2026)
    evening: z.enum(["Martedì", "Mercoledì", "Giovedì", "Una vale l'altra"]).optional(), // preferred evening (12 Dec 2026)
    stuck: z.string().trim().max(60).optional(), // warm-up answer: where they get stuck (12 Dec 2026)
    answers: z.record(z.string(), z.number().int().min(0).max(3)),
    self: z.number().int().min(0).max(3).optional(),
    website: z.string().optional(),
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
        syncLeadToNotion(lead, { id: session.id, title: session.title, kind: session.kind, date: talk?.date }),
      ]);
      return NextResponse.json({ ok: true, waitlist });
    } else if (data.kind === "test") {
      // The entry test, scored again here from the answers: the email and the Studio get the real result.
      const r = scorePlacement(data.answers, data.self);
      const session = { id: "level-test", title: "Test di livello", eyebrow: "Risultato del test" };
      const note = `${resultNote(r, data.answers)}${data.whatsapp ? ` · WhatsApp ${data.whatsapp}` : ""}${data.invitedBy ? ` · Invitato da ${data.invitedBy} (sessione gratis a tutti e due)` : ""}${data.evening ? ` · Sera preferita: ${data.evening}` : ""}${data.stuck ? ` · Si blocca: ${data.stuck}` : ""}${data.source ? ` · Fonte: ${data.source}` : ""}`;
      const lead: Lead = { id, kind: "session", email: data.email.toLowerCase(), name: data.name, sessionId: session.id, sessionTitle: session.title, level: r.level, note, phone: data.whatsapp || undefined, createdAt: new Date().toISOString() };
      await addLead(lead);
      await recordFunnel("lead", data.source);
      const site = siteUrl(req);
      const team = notifyAddress();
      // The invitation: a personal booking link (B1 and up) and the dates open now for this group.
      const sessions = invitableSessions((await getOpenTalks()).talks, r.group);
      const bookUrl = bookingUrl(site, await bookingToken(lead.id));
      await Promise.all([
        sendMail(testResultEmail(lead, r, site, sessions, bookUrl)),
        team ? sendMail(teamAlert(lead, session, site, false, team)) : Promise.resolve(false),
        syncLeadToNotion(lead),
      ]);
      return NextResponse.json({ ok: true, level: r.level, bookUrl: sessions.length ? bookUrl : null });
    } else {
      const lead: Lead = { id, kind: "newsletter", email: data.email.toLowerCase(), createdAt: new Date().toISOString() };
      await addLead(lead);
      await syncLeadToNotion(lead);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
