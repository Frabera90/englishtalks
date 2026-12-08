import { NextResponse } from "next/server";
import { waitingForDates } from "@/lib/booking";
import { bookingToken, bookingUrl } from "@/lib/bookingToken";
import { datesInviteEmail } from "@/lib/emails";
import { mailerReady, sendMail, siteUrl } from "@/lib/mailer";
import { updateLead } from "@/lib/store";
import { errorResponse } from "@/lib/api";

// Studio only (the middleware requires a session): emails the dates of their group to everyone who did the
// level test, hasn't booked yet and hasn't received the dates already. One email each, never twice.
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    if (!mailerReady()) return NextResponse.json({ error: "Email non attive: controlla SMTP su Vercel." }, { status: 503 });
    const { people, open } = await waitingForDates();
    const site = siteUrl(req);
    let sent = 0, noDates = 0, already = 0;
    for (const { lead, group } of people) {
      if (lead.invitedAt) { already++; continue; }
      if (!open[group].length) { noDates++; continue; }
      const link = bookingUrl(site, await bookingToken(lead.id));
      if (await sendMail(datesInviteEmail(lead, group, open[group], link))) {
        sent++;
        await updateLead(lead.id, (l) => { l.invitedAt = new Date().toISOString(); }).catch(() => {});
      }
    }
    return NextResponse.json({ sent, noDates, already, total: people.length });
  } catch (err) {
    return errorResponse(err);
  }
}
