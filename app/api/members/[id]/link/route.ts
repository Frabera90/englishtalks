import { NextResponse } from "next/server";
import { getMember } from "@/lib/store";
import { memberToken } from "@/lib/memberSession";
import { mailerReady, sendMail, siteUrl } from "@/lib/mailer";
import { memberAccessEmail } from "@/lib/emails";

// Studio only: the member's personal access link (valid 30 days); with { send: true } it is also emailed.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const m = await getMember((await params).id);
  if (!m) return NextResponse.json({ error: "Iscritto non trovato" }, { status: 404 });
  const { send } = (await req.json().catch(() => ({}))) as { send?: boolean };
  const url = `${siteUrl(req)}/area/accedi?t=${encodeURIComponent(await memberToken(m.id))}`;
  let sent = false;
  if (send) {
    if (!mailerReady()) return NextResponse.json({ error: "Email non attiva: copia il link e mandalo a mano.", url }, { status: 503 });
    sent = await sendMail(memberAccessEmail(m, url));
    if (!sent) return NextResponse.json({ error: "Invio non riuscito: controlla la password per le app di Gmail.", url }, { status: 502 });
  }
  return NextResponse.json({ url, sent });
}
