import { PACK_EUR, PACK_WEEKS, WEEKLY_TOPICS } from "./weeklyTopics";
// What the landing page sells.
//  - The programme: seasons of 8 weeks (data/curriculum.ts), since 6 Dec 2026 weekly themed sessions (data/weeklyTopics.ts): no fixed group, people book the weeks they want,
//    paid month by month.
//  - Open Talks: one open session a month, to try the method before joining a group.
// Dates and prices are not final yet: the page says so.

import { SEASONS, type Territory } from "./curriculum";

export type Tint = "lime" | "lilac" | "coral";

export const SUBSCRIPTION_EUR = 39; // indicative: 4 weeks (audio, kit, live session, recap)
/** Open Talks are free (decided 3 Dec 2026) and have no seat limit (decided 5 Dec 2026): everyone who books is in. */

export type Stream = Territory;

export interface OpenTopic {
  id: string;
  stream: Stream;
  title: string;
  it: string;
  date: string; // ISO local date-time (Europe/Rome)
  when: string; // as shown to people
  warmUp: string; // the first question, everyone answers in 30 seconds
  phrases: { en: string; it: string }[]; // 5 phrases to steal
  questions: string[]; // 3 discussion questions
}

/** The same 60 minutes for every Open Talk; the tutor reads it in the Studio. */
export const OPEN_TALK_FLOW = [
  { minute: "00–10", title: "Benvenuto e giro di nomi", instructions: "Presentati in due frasi, poi la domanda di riscaldamento: ognuno risponde in 30 secondi. Nessuna correzione: l'obiettivo è che tutti abbiano già parlato una volta." },
  { minute: "10–25", title: "In coppia", instructions: "Stanze da due o tre persone con la domanda 1. Chiedi di usare almeno due frasi della scheda. Passa da ogni stanza per un minuto e annota gli errori ricorrenti, senza interrompere." },
  { minute: "25–45", title: "Tutto il gruppo", instructions: "Domande 2 e 3. Chiedi prima a chi ha parlato meno. Quando due persone la pensano in modo diverso, falle rispondere l'una all'altra invece che a te." },
  { minute: "45–55", title: "Una frase a testa", instructions: "Ognuno chiude con la sua idea migliore della serata in una frase, usando una delle frasi della scheda. Applausi veri, anche online." },
  { minute: "55–60", title: "Correzioni e invito", instructions: "Tre errori comuni della serata, scritti in chat con la versione giusta. Poi l'invito: il test di livello sul sito (pagina /livello, 5 minuti) e il club, con lo stesso metodo ogni settimana in piccoli gruppi del suo livello, con persone sempre nuove." },
];

// Open Talks: the monthly community session, open to everyone (B1 and above).
export const OPEN_TOPICS: OpenTopic[] = [
  {
    id: "s-ai-job", stream: "Tech e AI", date: "2026-12-17T19:00", when: "Giovedì 17 dicembre, ore 19:00",
    title: "Will AI take my job, or just the boring parts?",
    it: "Cosa sta cambiando davvero nel tuo lavoro, e cosa no.",
    warmUp: "Tell us what you do in one sentence, without saying your job title.",
    phrases: [
      { en: "In my job, AI already helps with…", it: "Nel mio lavoro l'AI mi aiuta già con…" },
      { en: "The part I'd happily give away is…", it: "La parte che cederei volentieri è…" },
      { en: "What a machine can't do is…", it: "Quello che una macchina non sa fare è…" },
      { en: "I'm not worried about…, but I am worried about…", it: "Non mi preoccupa…, mi preoccupa invece…" },
      { en: "It depends on what you mean by…", it: "Dipende da cosa intendi per…" },
    ],
    questions: [
      "Which part of your job would you happily give to AI tomorrow?",
      "Is there something in your work that only a person can do? Why?",
      "Ten years from now, will your job be easier, harder, or just different?",
    ],
  },
  {
    id: "s-side-projects", stream: "Soldi e costo della vita", date: "2027-01-14T19:00", when: "Giovedì 14 gennaio, ore 19:00",
    title: "Side projects: passion or pressure?",
    it: "Un secondo lavoro per piacere, per bisogno, o perché lo fanno tutti?",
    warmUp: "What did you do last weekend that had nothing to do with work?",
    phrases: [
      { en: "On the side, I…", it: "Nel tempo libero, in parallelo, io…" },
      { en: "I do it because…, not because…", it: "Lo faccio perché…, non perché…" },
      { en: "It started as… and turned into…", it: "È nato come… ed è diventato…" },
      { en: "Where do you find the time?", it: "Dove trovi il tempo?" },
      { en: "For me, the line between a hobby and a job is…", it: "Per me il confine tra hobby e lavoro è…" },
    ],
    questions: [
      "Do you have a side project, or would you like one? What is it?",
      "Passion or pressure: is everyone now expected to have a side hustle?",
      "Should a hobby ever become a way to make money?",
    ],
  },
  {
    id: "s-nostalgia", stream: "Mondo e cultura", date: "2027-02-11T19:00", when: "Giovedì 11 febbraio, ore 19:00",
    title: "Why do we love nostalgia?",
    it: "Film, musica e brand: perché il passato ci attira così tanto.",
    warmUp: "What's something from your childhood that doesn't exist anymore?",
    phrases: [
      { en: "It reminds me of…", it: "Mi ricorda…" },
      { en: "Back then, …", it: "A quei tempi, …" },
      { en: "I used to…, but now…", it: "Prima…, ma adesso…" },
      { en: "There's something comforting about…", it: "C'è qualcosa di rassicurante in…" },
      { en: "Maybe we just remember it better than it was.", it: "Forse lo ricordiamo meglio di com'era." },
    ],
    questions: [
      "Which song, film or object takes you straight back to another time?",
      "Why do brands bring back old products? Does it work on you?",
      "Were things really better before, or do we just remember them better?",
    ],
  },
];

/** Anything that can be booked from the page; the leads API validates against this list. */
export interface Bookable {
  id: string;
  title: string;
  eyebrow: string; // shown above the title in the booking dialog
  when?: string; // a fixed date, e.g. "Giovedì 18 dicembre, ore 19:00"
  kind?: "openTalk" | "trial" | "waitlist" | "club";
  /** Open Talks only: "last" = few seats left, "full" = bookings go to the waitlist. */
  status?: "open" | "last" | "full";
}

export const BOOKABLES: Bookable[] = [
  ...SEASONS.map((s, i) => ({
    id: `season-${s.id}`,
    title: `Stagione ${i + 1} · ${s.title}`,
    eyebrow: s.status === "launch" ? "8 settimane · piccoli gruppi" : "In preparazione · ti avvisiamo",
  })),
  ...OPEN_TOPICS.map((t) => openTalkBookable(t)),
  ...WEEKLY_TOPICS.map((t) => ({ id: `week-${t.id}`, title: `${t.title} · ${t.it}`, eyebrow: `Sessione online · la prima è gratis, poi ${PACK_WEEKS} settimane a €${PACK_EUR}`, kind: "club" as const })),
  { id: "trial-week", title: "Una settimana di prova, gratis", eyebrow: "Prova il club da solo", kind: "trial" },
  { id: "sprint", title: "Sprint di 2 settimane", eyebrow: "In arrivo · ti avvisiamo" },
  { id: "waitlist-a2", title: "Ti avvisiamo quando apre un gruppo per te", eyebrow: "Livello A2 · lista d'attesa", kind: "waitlist" },
  { id: "waitlist-advanced", title: "Ti avvisiamo quando apre il gruppo avanzato", eyebrow: "Livello C1–C2 · lista d'attesa", kind: "waitlist" },
  { id: "company", title: "Il club per il tuo team", eyebrow: "Per aziende · ti ricontattiamo" },
];

/** The next Open Talk that hasn't happened yet (or the last one, if all are past). */
export function nextOpenTalk<T extends OpenTopic>(now = new Date(), list: T[] = OPEN_TOPICS as T[]): T | undefined {
  const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.find((t) => new Date(`${t.date}:00+01:00`) > now) ?? sorted[sorted.length - 1];
}

/** An Open Talk as stored in the database: the public page plus what only the founders see. */
export interface OpenTalk extends OpenTopic {
  tutor?: string;
  callUrl?: string; // Zoom or Meet
  paymentUrl?: string; // optional since Open Talks are free
  seats?: number; // legacy: no longer used (no seat limit since 5 Dec 2026)
  /** The tutor's notes after the session: what worked, what to drop, what was missing. */
  feedback?: { worked?: string; drop?: string; missing?: string };
  /** When the call link was emailed to everyone booked (Studio → "Manda il link della call"). */
  remindedAt?: string;
  hidden?: boolean; // not shown on the public site
  updatedAt?: string;
  /** Weekly sessions (funnel of 8 Dec 2026): which group is invited after the level test. Unset = legacy Open Talk, never offered. */
  level?: SessionLevel;
  /** The weekly theme it belongs to (data/weeklyTopics.ts), optional. */
  topicId?: string;
  /** The week's material (audio, phrases, questions, mission): sent with the booking confirmation and the reminder. */
  materialUrl?: string;
}

export type SessionLevel = "B1" | "B2" | "tutti";
export const SESSION_LEVELS: SessionLevel[] = ["B1", "B2", "tutti"];

/** Sessions a person of this group can book from the invite: level set, not hidden, still to come. */
export function invitableSessions<T extends OpenTalk>(talks: T[], group: "B1" | "B2", now = Date.now()): T[] {
  return talks
    .filter((t) => !t.hidden && t.level && (t.level === "tutti" || t.level === group) && new Date(`${t.date}:00+01:00`).getTime() > now)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** The group a test level books into: A2, B1, "B1?" → intermediate ("B1"); B2, "C1+" → advanced ("B2"). */
export function groupOf(level?: string): "B1" | "B2" | null {
  if (!level) return null;
  if (level.startsWith("B1") || level === "A2") return "B1"; // nobody is left out (8 Dec 2026)
  if (level === "B2" || level.startsWith("C")) return "B2";
  return null;
}

const WEEKDAYS = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
const MONTHS_IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** "2026-12-17T19:00" → "Giovedì 17 dicembre, ore 19:00" (the date is already Italian local time). */
export function whenLabel(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(date);
  if (!m) return date;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const weekday = WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
  return `${weekday} ${d} ${MONTHS_IT[mo - 1]}, ore ${m[4]}:${m[5]}`;
}

/** What the booking dialog needs to reserve a seat at this Open Talk, given how many have booked. */
export function openTalkBookable(t: OpenTopic & { seats?: number }, booked = 0): Bookable {
  void booked; // no seat limit: every Open Talk stays open
  return { id: t.id, title: t.title, eyebrow: `Open Talk gratuita · ${t.stream}`, when: t.when, kind: "openTalk", status: "open" };
}
