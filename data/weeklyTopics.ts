import type { Tint } from "./sessions";

// Weekly sessions (decided 6 Dec 2026): no fixed group and no compulsory path for now.
// Every week a new theme; people book the weeks they want. The landing shows the next ones.
// Edit this list to change the calendar; ids become bookable ("week-<id>").

export const SESSION_EUR = 15; // full price per session
export const LAUNCH_EUR = 10; // launch price ("prezzo di lancio", not a Christmas offer)

/** Where and when (6 Dec 2026: more evenings, to be refined by the founders). Edit here, the landing follows. */
export const SESSION_PLACE = "Online su Zoom";
export const SESSION_DAYS = "martedì, mercoledì e giovedì sera";

/**
 * Ways to join (decided 6 Dec 2026): one session, a pack of 4, or a whole 8-week path.
 * Launch prices start from the €10 single session and go down per session as you commit more
 * (€10 → €9 → €8); full prices follow the same ladder from €15 (€15 → €13 → €12).
 */
export const PLANS = [
  { id: "single", name: "Una sessione", sessions: 1, launch: 10, full: 15, note: "Un tema, quando vuoi. Nessun impegno." },
  { id: "pack-4", name: "Carnet da 4", sessions: 4, launch: 36, full: 52, note: "4 temi a scelta, da usare entro 8 settimane." },
  { id: "path-8", name: "Percorso di 8 settimane", sessions: 8, launch: 64, full: 96, note: "Una stagione intera: un tema a settimana, con kit, missioni e riepiloghi." },
] as const;
export const perSession = (eur: number, n: number) => Math.round((eur / n) * 100) / 100;

export type WeeklyTopic = { id: string; title: string; it: string; territory: string; mission: string; tint: Tint };

// January calendar (6 Dec 2026, positioning C: growth in every form, work as the entry door).
// Each topic: a question with no right answer, open to people with or without a job, B1-friendly,
// and a mission anyone can do in a week. Reserve topic: "Sport: passion or duty?" (benessere e sport).
export const WEEKLY_TOPICS: WeeklyTopic[] = [
  { id: "habits-that-stuck", title: "Habits that stuck", it: "Quale abitudine ti ha cambiato davvero?", territory: "Crescita personale", tint: "lilac",
    mission: "Prova una mini-abitudine per 5 giorni (10 minuti al giorno, quella che vuoi) e racconta al gruppo com'è andata." },
  { id: "renting-abroad", title: "Renting abroad", it: "Cercare casa all'estero: storie di sopravvivenza", territory: "Vita all'estero", tint: "coral",
    mission: "Trova un annuncio vero di un affitto a Londra, Berlino o Dublino e porta il prezzo al gruppo." },
  { id: "office-home-cafe", title: "Office, home or café?", it: "Dove rendi meglio, e perché?", territory: "Lavoro e studio", tint: "lime",
    mission: "Chiedi a due persone dove lavorano o studiano meglio, e perché. Porta le loro risposte al gruppo." },
  { id: "worth-paying-for", title: "Worth paying for", it: "Su cosa non risparmieresti mai?", territory: "Soldi", tint: "coral",
    mission: "Scegli una cosa su cui non risparmieresti mai e preparati a difenderla." },
];
