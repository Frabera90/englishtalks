import "server-only";
import { nextOpenTalk, OPEN_TOPICS, type OpenTalk } from "@/data/sessions";
import { listLeads, listOpenTalks } from "@/lib/store";

// Open Talks come from the database (editable in the Studio). Until migration 005 is run,
// or if the database is unreachable, the dates written in data/sessions.ts are used:
// the public site must never break because of this.

export async function getOpenTalks({ includeHidden = false } = {}): Promise<{ talks: OpenTalk[]; editable: boolean; error?: string }> {
  let talks: OpenTalk[] | null = null;
  let error: string | undefined;
  try {
    talks = await listOpenTalks();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  const editable = talks !== null;
  const list: OpenTalk[] = (talks ?? (OPEN_TOPICS as OpenTalk[])).filter((t) => includeHidden || !t.hidden);
  list.sort((a, b) => a.date.localeCompare(b.date));
  return { talks: list, editable, error };
}

/** Upcoming public Open Talks only (past ones disappear from the site). */
export async function upcomingOpenTalks() {
  const { talks } = await getOpenTalks();
  const now = Date.now();
  const upcoming = talks.filter((t) => new Date(`${t.date}:00+01:00`).getTime() > now);
  return upcoming.length ? upcoming : talks.slice(-1);
}

export async function getNextOpenTalk() {
  const { talks } = await getOpenTalks();
  return nextOpenTalk(new Date(), talks);
}

/** Seats taken per Open Talk (waitlist excluded). Never throws: no counts means every date shows as open. */
export async function bookingCounts(): Promise<Record<string, number>> {
  try {
    const counts: Record<string, number> = {};
    for (const l of await listLeads()) if (l.kind === "session" && l.sessionId && !l.waitlist) counts[l.sessionId] = (counts[l.sessionId] ?? 0) + 1;
    return counts;
  } catch {
    return {};
  }
}
