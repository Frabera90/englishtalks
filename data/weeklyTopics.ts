import type { Tint } from "./sessions";

// Weekly sessions (decided 6 Dec 2026): no fixed group and no compulsory path for now.
// Every week a new theme; people book the weeks they want. The landing shows the next ones.
// Edit this list to change the calendar; ids become bookable ("week-<id>").

/** Offer (decided 9 Dec 2026, replaces €10 per single session of 7 Dec): first session free, then the founders'
 *  offer of 4 weeks for €39 (same evening, same people), or a single session at €15. Plus "porta un amico". */
export const SESSION_EUR = 15; // single session
export const PACK_WEEKS = 4;
export const PACK_EUR = 39; // founders' offer: 4 weeks in a row, same evening
export const REFERRAL = "Porta un amico: se viene anche lui, la vostra prossima sessione è gratis, per tutti e due.";

/** Where and when (6 Dec 2026: more evenings, to be refined by the founders). Edit here, the landing follows. */
export const SESSION_PLACE = "Online su Zoom";
/** Fixed slots (9 Dec 2026): each level always meets the same evening at the same time, so people who come back
 *  find the same faces. The founders pick the evenings when they create the sessions in Studio → Sessioni. */
export const SESSION_DAYS = "ogni settimana la stessa sera, alla stessa ora";

/** The mission of each topic goes inside the week's material sent after booking, not on the landing. */
export const FIRST_SESSION_FREE = true;


export type WeeklyTopic = { id: string; title: string; it: string; territory: string; mission: string; tint: Tint;
  /** Material reused from Season 1 (8 Dec 2026: "if we have the old one, use it"): the pack sent as the week's
   *  material, "<pack>-b1" or "-b2" by group, only once the founders mark it reviewed. A session's own link wins. */
  pack?: string };

// January calendar (6 Dec 2026, positioning C: growth in every form, work as the entry door).
// Each topic: a question with no right answer, open to people with or without a job, B1-friendly,
// and a mission anyone can do in a week. Reserve topic: "Sport: passion or duty?" (benessere e sport).
export const WEEKLY_TOPICS: WeeklyTopic[] = [
  { id: "habits-that-stuck", pack: "s1-w1", title: "Habits that stuck", it: "Quale abitudine ti ha cambiato davvero?", territory: "Crescita personale", tint: "lilac",
    mission: "Prova una mini-abitudine per 5 giorni (10 minuti al giorno, quella che vuoi) e racconta al gruppo com'è andata." },
  { id: "renting-abroad", pack: "s1-w5", title: "Renting abroad", it: "Cercare casa all'estero: storie di sopravvivenza", territory: "Vita all'estero", tint: "coral",
    mission: "Trova un annuncio vero di un affitto a Londra, Berlino o Dublino e porta il prezzo al gruppo." },
  { id: "office-home-cafe", pack: "s1-w2", title: "Office, home or café?", it: "Dove rendi meglio, e perché?", territory: "Lavoro e studio", tint: "lime",
    mission: "Chiedi a due persone dove lavorano o studiano meglio, e perché. Porta le loro risposte al gruppo." },
  { id: "worth-paying-for", pack: "s1-w6", title: "Worth paying for", it: "Su cosa non risparmieresti mai?", territory: "Soldi", tint: "coral",
    mission: "Scegli una cosa su cui non risparmieresti mai e preparati a difenderla." },
];
