import "server-only";
import { groupOf, invitableSessions, type OpenTalk } from "@/data/sessions";
import { readBookingToken } from "@/lib/bookingToken";
import { getOpenTalks } from "@/lib/openTalks";
import { listLeads } from "@/lib/store";
import type { Lead } from "@/lib/types";

// Shared by /prenota and /api/book: who the personal link belongs to, and what they can book.

export type BookingContext = { lead: Lead; group: "B1" | "B2"; sessions: OpenTalk[]; booked: Set<string>; bookedBefore: number };

export async function bookingContext(token: string | undefined | null): Promise<BookingContext | { error: string }> {
  const id = await readBookingToken(token);
  if (!id) return { error: "Questo link è scaduto (capita, durano 90 giorni). Scrivici a info@englishtalks.it e te ne mandiamo uno nuovo, oppure rifai il test: sono 3 minuti." };
  const leads = await listLeads();
  const lead = leads.find((l) => l.id === id && l.sessionId === "level-test");
  if (!lead) return { error: "Non riusciamo a ritrovare il tuo test, scusaci. Scrivici a info@englishtalks.it oppure rifallo: sono 3 minuti." };
  const group = groupOf(lead.level);
  if (!group) return { error: "Non riusciamo a ritrovare il tuo test, scusaci. Scrivici a info@englishtalks.it oppure rifallo: sono 3 minuti." };
  const { talks } = await getOpenTalks({ includeHidden: true });
  const sessions = invitableSessions(talks, group);
  const mine = leads.filter((l) => l.email === lead.email && l.kind === "session" && l.sessionId && talks.some((t) => t.id === l.sessionId && t.level));
  return { lead, group, sessions, booked: new Set(mine.map((l) => l.sessionId!)), bookedBefore: mine.length };
}

/** The team's own tests (info@englishtalks.it…) never count as people waiting. */
const INTERNAL = /@englishtalks\.it$/i;

/** People who did the level test and have not booked a dated session yet (latest test per email). */
export async function waitingForDates() {
  const leads = await listLeads();
  const { talks } = await getOpenTalks({ includeHidden: true });
  const dated = new Set(talks.filter((t) => t.level).map((t) => t.id));
  const booked = new Set(leads.filter((l) => l.sessionId && dated.has(l.sessionId)).map((l) => l.email));
  const invited = new Map(leads.filter((l) => l.sessionId === "level-test" && l.invitedAt).map((l) => [l.email, l.invitedAt!]));
  const latest = new Map<string, Lead>();
  for (const l of leads) if (l.sessionId === "level-test" && !booked.has(l.email) && !INTERNAL.test(l.email)) {
    const prev = latest.get(l.email);
    if (!prev || prev.createdAt < l.createdAt) latest.set(l.email, { ...l, invitedAt: invited.get(l.email) });
  }
  const people = [...latest.values()].map((lead) => ({ lead, group: groupOf(lead.level) ?? "B1" as const }));
  const open = { B1: invitableSessions(talks, "B1"), B2: invitableSessions(talks, "B2") };
  return { people, open };
}
