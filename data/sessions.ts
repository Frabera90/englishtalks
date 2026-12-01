// What the landing page sells.
//  - The programme: seasons of 8 weeks (data/curriculum.ts), same small group all season,
//    paid month by month.
//  - Open Talks: one open session a month, to try the method before joining a group.
// Dates and prices are not final yet: the page says so.

import { SEASONS } from "./curriculum";

export type Tint = "lime" | "lilac" | "coral";

export const SUBSCRIPTION_EUR = 39; // indicative: 4 weeks (audio, kit, live session, recap)
export const SESSION_PRICE_EUR = 10; // indicative: one Open Talk

export const STREAMS = ["Work & Tech", "Design & Ideas", "Culture"] as const;
export type Stream = (typeof STREAMS)[number];

export interface OpenTopic {
  id: string;
  stream: Stream;
  title: string;
  it: string;
}

export const OPEN_TOPICS: OpenTopic[] = [
  { id: "s-ai-job", stream: "Work & Tech", title: "Will AI take my job, or just the boring parts?", it: "Cosa sta cambiando davvero nel tuo lavoro, e cosa no." },
  { id: "s-ideas-spread", stream: "Design & Ideas", title: "Why do some ideas spread and others don't?", it: "Prodotti, campagne, progetti: cosa fa funzionare un'idea." },
  { id: "s-nostalgia", stream: "Culture", title: "Why do we love nostalgia?", it: "Film, musica e brand: perché il passato ci attira così tanto." },
];

/** Anything that can be booked from the page; the leads API validates against this list. */
export interface Bookable {
  id: string;
  title: string;
  eyebrow: string; // shown above the title in the booking dialog
}

export const BOOKABLES: Bookable[] = [
  ...SEASONS.map((s, i) => ({
    id: `season-${s.id}`,
    title: `Stagione ${i + 1} · ${s.title}`,
    eyebrow: s.status === "launch" ? "8 settimane · gruppo fisso" : "In preparazione · ti avvisiamo",
  })),
  ...OPEN_TOPICS.map((t) => ({ id: t.id, title: t.title, eyebrow: `Open Talk · ${t.stream}` })),
];
