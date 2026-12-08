import { NextResponse } from "next/server";
import { getOpenTalks } from "@/lib/openTalks";
import { listLeads, saveOpenTalk } from "@/lib/store";
import { mailerReady, sendMail, siteUrl } from "@/lib/mailer";
import { openTalkReminder } from "@/lib/emails";
import { resolveMaterial } from "@/lib/material";

// Studio only: emails the call link to everyone booked (waitlist excluded), one email each.
export const maxDuration = 120;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  if (!mailerReady()) return NextResponse.json({ error: "Email non attive: aggiungi SMTP_USER, SMTP_PASSWORD e SMTP_HOST su Vercel." }, { status: 503 });
  const { talks } = await getOpenTalks({ includeHidden: true });
  const talk = talks.find((t) => t.id === id);
  if (!talk) return NextResponse.json({ error: "Sessione non trovata" }, { status: 404 });
  if (!talk.callUrl) return NextResponse.json({ error: "Prima inserisci il link Zoom (Modifica)." }, { status: 400 });
  const seen = new Set<string>();
  const booked = (await listLeads()).filter((l) => l.kind === "session" && l.sessionId === id && !l.waitlist && !seen.has(l.email) && seen.add(l.email));
  const site = siteUrl(req);
  const withMaterial = { ...talk, materialUrl: await resolveMaterial(talk, site) };
  let sent = 0;
  for (const l of booked) if (await sendMail(openTalkReminder(l, withMaterial, site))) sent++;
  await saveOpenTalk({ ...talk, remindedAt: new Date().toISOString() }).catch(() => {});
  return NextResponse.json({ sent, total: booked.length });
}
