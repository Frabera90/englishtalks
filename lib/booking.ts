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
  if (!id) return { error: "Il link non è valido o è scaduto. Rifai il test: ti mandiamo un link nuovo." };
  const leads = await listLeads();
  const lead = leads.find((l) => l.id === id && l.sessionId === "level-test");
  if (!lead) return { error: "Non troviamo il tuo test. Rifallo: ci vogliono 3 minuti." };
  const group = groupOf(lead.level);
  if (!group) return { error: "I gruppi del club partono dal B1: ti abbiamo messo in lista e ti scriviamo noi." };
  const { talks } = await getOpenTalks({ includeHidden: true });
  const sessions = invitableSessions(talks, group);
  const mine = leads.filter((l) => l.email === lead.email && l.kind === "session" && l.sessionId && talks.some((t) => t.id === l.sessionId && t.level));
  return { lead, group, sessions, booked: new Set(mine.map((l) => l.sessionId!)), bookedBefore: mine.length };
}
