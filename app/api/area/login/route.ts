import { NextResponse } from "next/server";
import { z } from "zod";
import { getMemberByEmail } from "@/lib/store";
import { memberToken } from "@/lib/memberSession";
import { mailerReady, sendMail, siteUrl } from "@/lib/mailer";
import { memberAccessEmail } from "@/lib/emails";

// "Mandami il link": emails a fresh access link to a member. Same answer whether or not the email is a member.
export async function POST(req: Request) {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Scrivi un'email valida." }, { status: 400 });
  if (!mailerReady()) return NextResponse.json({ error: "L'invio delle email non è ancora attivo: scrivici e ti mandiamo il link." }, { status: 503 });
  const m = await getMemberByEmail(parsed.data.email.toLowerCase()).catch(() => undefined);
  if (m?.active) await sendMail(memberAccessEmail(m, `${siteUrl(req)}/area/accedi?t=${encodeURIComponent(await memberToken(m.id))}`));
  return NextResponse.json({ ok: true });
}
