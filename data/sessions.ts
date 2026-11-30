// What the landing page sells, in two shapes:
//  - English for Work: short modules of 4 sessions, one per real work situation,
//    with the same small group and tutor for the whole module.
//  - Culture Talks: open single sessions, to try the method or keep practising.
// Dates and prices are not final yet: the page says so.

export type Tint = "lime" | "lilac" | "coral";

export interface WorkModule {
  id: string;
  slug: string; // photo file name in /public/photos/<slug>.webp
  title: string; // English title (brand voice)
  it: string; // what it is, in Italian
  forWho: string;
  outcome: string;
  sessions: string[];
  tint: Tint;
  photoAlt: string;
}

export const MODULES: WorkModule[] = [
  {
    id: "m-interviews",
    slug: "colloqui",
    title: "Job Interviews",
    it: "Colloqui di lavoro",
    forWho: "Hai un colloquio in inglese in arrivo o stai cercando lavoro.",
    outcome: "Arrivi al colloquio con le tue risposte già provate ad alta voce.",
    sessions: [
      "Presentarti: “Tell me about yourself”",
      "Raccontare esperienze con esempi concreti",
      "Le domande difficili e quelle da fare tu",
      "Simulazione completa, con feedback individuale",
    ],
    tint: "lime",
    photoAlt: "Una donna risponde sorridendo a un colloquio in videochiamata",
  },
  {
    id: "m-meetings",
    slug: "riunioni",
    title: "Meetings & Calls",
    it: "Riunioni e call",
    forWho: "Segui le call in inglese ma fatichi a intervenire.",
    outcome: "Prendi la parola in riunione senza aspettare il momento perfetto.",
    sessions: [
      "Intervenire e prendere la parola",
      "Dare aggiornamenti chiari e brevi",
      "Chiedere chiarimenti e far ripetere senza imbarazzo",
      "Simulazione di una riunione vera",
    ],
    tint: "lilac",
    photoAlt: "Un uomo con le cuffie interviene durante una call di lavoro",
  },
  {
    id: "m-feedback",
    slug: "feedback",
    title: "Feedback & Tough Talks",
    it: "Feedback e conversazioni difficili",
    forWho: "Devi dare feedback, dire di no o non essere d'accordo, in inglese.",
    outcome: "Dici le cose difficili in modo chiaro, senza sembrare brusco.",
    sessions: [
      "Dare feedback costruttivo",
      "Riceverlo e rispondere",
      "Non essere d'accordo con garbo",
      "Dire di no e negoziare",
    ],
    tint: "coral",
    photoAlt: "Due colleghi a un tavolo parlano con calma davanti a un foglio",
  },
  {
    id: "m-presentations",
    slug: "presentazioni",
    title: "Presentations",
    it: "Presentazioni",
    forWho: "Presenti progetti, risultati o idee a colleghi e clienti.",
    outcome: "Presenti la tua idea in 3 minuti e reggi le domande.",
    sessions: [
      "Aprire e strutturare una presentazione",
      "Spiegare dati e risultati in modo semplice",
      "Gestire domande e obiezioni",
      "Presenti un tuo progetto reale",
    ],
    tint: "lilac",
    photoAlt: "Una donna presenta un'idea a un piccolo gruppo davanti a uno schermo",
  },
  {
    id: "m-networking",
    slug: "networking",
    title: "Networking & Small Talk",
    it: "Networking e small talk",
    forWho: "Eventi, pause caffè, clienti stranieri: i primi cinque minuti ti bloccano.",
    outcome: "Rompi il ghiaccio e porti avanti una conversazione informale.",
    sessions: [
      "Presentarti in 30 secondi",
      "Fare domande e tenere viva la conversazione",
      "Raccontare cosa fai in modo interessante",
      "Simulazione di un evento di networking",
    ],
    tint: "lime",
    photoAlt: "Alcune persone chiacchierano e ridono con un caffè in mano a un evento",
  },
];

export const MODULE_SESSIONS = 4;
export const MODULE_PRICE_EUR = 36; // indicative: 4 sessions, slightly less than 4 singles
export const SESSION_PRICE_EUR = 10; // indicative: one Culture Talks session

export interface CultureTopic {
  id: string;
  title: string;
  it: string;
}

export const CULTURE_TOPICS: CultureTopic[] = [
  { id: "s-nostalgia", title: "Why do we love nostalgia?", it: "Film, musica e brand: perché il passato ci attira così tanto." },
  { id: "s-analog", title: "Going analog", it: "Vinili, rullini, agende di carta: moda o bisogno vero?" },
  { id: "s-series", title: "The series everyone is talking about", it: "Cosa ci fa restare incollati a una serie, e cosa ci fa mollare." },
];

/** Anything that can be booked from the page; the leads API validates against this list. */
export interface Bookable {
  id: string;
  title: string;
  eyebrow: string; // shown above the title in the booking dialog
}

export const BOOKABLES: Bookable[] = [
  ...MODULES.map((m) => ({ id: m.id, title: m.title, eyebrow: `English for Work · ${MODULE_SESSIONS} sessioni` })),
  ...CULTURE_TOPICS.map((t) => ({ id: t.id, title: t.title, eyebrow: "Culture Talks · sessione singola" })),
  { id: "m-full", title: "English for Work, percorso completo", eyebrow: "Tutti i moduli in sequenza" },
];
