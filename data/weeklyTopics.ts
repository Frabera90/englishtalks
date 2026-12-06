import type { Tint } from "./sessions";

// Weekly sessions (decided 6 Dec 2026): no fixed group and no compulsory path for now.
// Every week a new theme; people book the weeks they want. The landing shows the next ones.
// Edit this list to change the calendar; ids become bookable ("week-<id>").

export const SESSION_EUR = 15; // full price per session
export const LAUNCH_EUR = 10; // launch price ("prezzo di lancio", not a Christmas offer)

export type WeeklyTopic = { id: string; title: string; it: string; territory: string; mission: string; tint: Tint };

export const WEEKLY_TOPICS: WeeklyTopic[] = [
  { id: "office-or-sofa", title: "Office or sofa?", it: "Smart working: libertà o solitudine?", territory: "Lavoro", tint: "lime",
    mission: "Chiedi a un collega o a un amico quanti giorni lavora da casa, e se tornerebbe indietro." },
  { id: "renting-abroad", title: "Renting abroad", it: "Cercare casa all'estero: storie di sopravvivenza", territory: "Mondo e cultura", tint: "coral",
    mission: "Trova un annuncio vero di un affitto a Londra, Berlino o Dublino e porta il prezzo al gruppo." },
  { id: "ai-at-work", title: "AI at work: helper or threat?", it: "L'AI ci aiuta o ci ruba il lavoro?", territory: "Tech e AI", tint: "lilac",
    mission: "Fai fare a un'AI un pezzo del tuo lavoro e racconta com'è andata." },
  { id: "worth-paying-for", title: "Worth paying for", it: "Su cosa non risparmieresti mai?", territory: "Soldi e costo della vita", tint: "lime",
    mission: "Scegli una cosa su cui non risparmieresti mai e preparati a difenderla." },
];
