// The English Talks programme: three seasons of eight weeks.
// Every week = one theme from professional life + one conversation move.
// This file is the single source for the landing page, the Studio and the programme doc.

export type SeasonId = "s1" | "s2" | "s3";

/** The six territories of professional life the themes come from; every season touches all of them. */
export const TERRITORIES = [
  "Lavoro",
  "Carriera e crescita",
  "Soldi e costo della vita",
  "Tech e AI",
  "Benessere ed equilibrio",
  "Mondo e cultura",
] as const;
export type Territory = (typeof TERRITORIES)[number] | "Tema libero";

export interface CurriculumWeek {
  n: number; // 1..8
  move: string; // the conversation move, in Italian
  moveEn: string;
  topic: string; // English title of the week's theme
  territory: Territory;
  episode: string; // what the week's audio is about, in Italian
  phrases: string[]; // sample key phrases (the full kit is generated)
}

export interface Season {
  id: SeasonId;
  title: string; // English
  it: string; // Italian subtitle
  promise: string; // what you can do at the end
  status: "launch" | "soon";
  slug: string; // photo in /public/photos
  tint: "lime" | "lilac" | "coral";
  /** The same two characters in every audio of the season, like a series. Host = female voice, guest = male voice. */
  cast?: { host: { name: string; bio: string }; guest: { name: string; bio: string }; arc: string };
  weeks: CurriculumWeek[];
}

export const SEASONS: Season[] = [
  {
    id: "s1",
    title: "You at work",
    it: "Parlare di te e dire la tua",
    promise: "Ti presenti, dici cosa pensi e non sei d'accordo senza bloccarti.",
    status: "launch",
    slug: "colloqui",
    tint: "lime",
    cast: {
      host: {
        name: "Nadia",
        bio: "34, team lead in People & Culture at Northbridge, a mid-size logistics-software company in London with offices across Europe. Warm, organised, direct, a natural storyteller; believes things get solved in the room, over coffee. Grew up in Manchester, has a sister in Lyon, runs on flat whites.",
      },
      guest: {
        name: "Tomas",
        bio: "31, data analyst at Northbridge, born in Prague, just moved from the Prague office to London when the season starts. Dry humour, curious, a bit introverted, loves deep work and quiet mornings, cycles to work, sceptical but always fair; secretly a very good cook.",
      },
      arc: "Week 1: they meet for the first time in the coffee queue at Northbridge's all-hands (Tomas has just arrived in London). Over the eight weeks they become colleagues on shared projects and then real friends; they tease each other, remember what happened in earlier weeks, and in week 8 each of them gives a three-minute talk at the company's ideas day.",
    },
    weeks: [
      { n: 1, move: "Presentarti", moveEn: "Introducing yourself", topic: "So, what do you actually do?", territory: "Carriera e crescita", episode: "Due persone si conoscono a un evento e spiegano il proprio lavoro in modo interessante.", phrases: ["I work in…", "I'm responsible for…", "What I enjoy most is…", "These days I'm focusing on…"] },
      { n: 2, move: "Dare la tua opinione", moveEn: "Giving your opinion", topic: "Office, hybrid or remote?", territory: "Lavoro", episode: "Due colleghi confrontano come lavorano meglio.", phrases: ["In my view…", "For me, the main thing is…", "I'd say that…", "It really depends on…"] },
      { n: 3, move: "Non essere d'accordo con garbo", moveEn: "Disagreeing politely", topic: "Is AI making us lazy at work?", territory: "Tech e AI", episode: "Un'entusiasta dell'AI e uno scettico discutono.", phrases: ["I see your point, but…", "I'm not sure I agree.", "That's true, although…", "Let me play devil's advocate."] },
      { n: 4, move: "Fare buone domande", moveEn: "Asking good questions", topic: "What makes a good boss?", territory: "Lavoro", episode: "Un'intervista in cui chi ascolta porta la conversazione più a fondo.", phrases: ["What do you mean by…?", "Could you give me an example?", "How did that feel?", "What would you do differently?"] },
      { n: 5, move: "Raccontare una storia", moveEn: "Telling a story", topic: "A place that changed me", territory: "Mondo e cultura", episode: "Due colleghi raccontano un viaggio, o un periodo all'estero, che li ha cambiati.", phrases: ["It all started when…", "At first, I thought…", "Then suddenly…", "Looking back, I realised…"] },
      { n: 6, move: "Spiegare in modo semplice", moveEn: "Explaining simply", topic: "Where does your salary actually go?", territory: "Soldi e costo della vita", episode: "Due amici provano a spiegarsi, senza paroloni, come gestiscono i soldi a fine mese.", phrases: ["Basically…", "Think of it like…", "In other words…", "The simplest way to put it is…"] },
      { n: 7, move: "Proporre e convincere", moveEn: "Proposing and persuading", topic: "The four-day week: should we try it?", territory: "Benessere ed equilibrio", episode: "Una dipendente propone la settimana corta al suo capo.", phrases: ["What if we…?", "The main benefit would be…", "I understand the concern, but…", "Why don't we try it for a month?"] },
      { n: 8, move: "Il talk finale", moveEn: "Your final talk", topic: "Three minutes, one idea", territory: "Tema libero", episode: "Un esempio di talk breve, ben costruito.", phrases: ["Today I want to talk about…", "Here's why it matters.", "Let me give you an example.", "So, what can we do?"] },
    ],
  },
  {
    id: "s2",
    title: "Working with others",
    it: "Riunioni, feedback e persone",
    promise: "Intervieni in riunione, dai feedback e dici di no con garbo.",
    status: "soon",
    slug: "riunioni",
    tint: "lilac",
    weeks: [
      { n: 1, move: "Intervenire in una call", moveEn: "Jumping in", topic: "Too many meetings?", territory: "Lavoro", episode: "Una riunione online in cui qualcuno parla sempre e qualcuno mai.", phrases: ["Sorry to interrupt, but…", "Can I add something?", "Just to build on that…", "Going back to what Anna said…"] },
      { n: 2, move: "Dare aggiornamenti", moveEn: "Giving updates", topic: "If AI takes the notes, do we still need status meetings?", territory: "Tech e AI", episode: "Un team prova a sostituire la riunione settimanale con aggiornamenti scritti e note dell'AI.", phrases: ["Quick update on…", "So far we've…", "The next step is…", "We're a bit behind on…"] },
      { n: 3, move: "Chiedere chiarimenti", moveEn: "Checking understanding", topic: "Working across time zones and accents", territory: "Mondo e cultura", episode: "Una call con colleghi di tre paesi diversi, accenti diversi e sigle sconosciute.", phrases: ["Sorry, could you repeat that?", "Just to make sure I understood…", "What do you mean by…?", "So, if I've got this right…"] },
      { n: 4, move: "Dare feedback", moveEn: "Giving feedback", topic: "Can I give you some feedback?", territory: "Lavoro", episode: "Una responsabile dà un feedback difficile in modo costruttivo.", phrases: ["Can I share some feedback?", "What worked really well was…", "One thing I'd change is…", "How do you see it?"] },
      { n: 5, move: "Ricevere feedback", moveEn: "Taking feedback", topic: "Performance reviews: useful or theatre?", territory: "Carriera e crescita", episode: "Un collega riceve la valutazione annuale e risponde senza mettersi sulla difensiva.", phrases: ["Thanks, that's helpful.", "Could you tell me more about…?", "I see what you mean.", "Next time I'll…"] },
      { n: 6, move: "Dire di no", moveEn: "Saying no", topic: "Always on: should we answer emails at night?", territory: "Benessere ed equilibrio", episode: "Un manager scrive alle 22; la collega spiega con garbo perché non risponderà fino al mattino.", phrases: ["I'd love to help, but…", "I can't take that on right now.", "What I can do is…", "Could we look at priorities?"] },
      { n: 7, move: "Negoziare", moveEn: "Negotiating", topic: "Let's talk about your salary", territory: "Soldi e costo della vita", episode: "Una dipendente chiede un aumento e tratta con il suo responsabile.", phrases: ["What if we…?", "That might work if…", "Could you meet us halfway?", "Let's agree on…"] },
      { n: 8, move: "Simulazione di riunione", moveEn: "The meeting", topic: "The meeting", territory: "Tema libero", episode: "Una riunione completa che usa tutte le mosse della stagione.", phrases: ["Let's get started.", "Does everyone agree?", "Let's move on to…", "To sum up…"] },
    ],
  },
  {
    id: "s3",
    title: "Getting noticed",
    it: "Presentare, convincere, colloqui",
    promise: "Presenti un'idea, reggi le domande e affronti un colloquio.",
    status: "soon",
    slug: "presentazioni",
    tint: "coral",
    weeks: [
      { n: 1, move: "Presentare un'idea", moveEn: "Pitching an idea", topic: "One small change that would improve your company", territory: "Lavoro", episode: "Una collega propone al team una piccola modifica che fa risparmiare tempo a tutti.", phrases: ["I'd like to propose…", "The problem is…", "My idea is…", "What do you think?"] },
      { n: 2, move: "Spiegare dei dati", moveEn: "Talking about numbers", topic: "What does it really cost to live in your city?", territory: "Soldi e costo della vita", episode: "Due persone confrontano affitti, trasporti e spese tra due città, numeri alla mano.", phrases: ["As you can see…", "The key number here is…", "This went up by…", "What this means is…"] },
      { n: 3, move: "Reggere le domande", moveEn: "Handling questions", topic: "Should AI be part of job interviews?", territory: "Tech e AI", episode: "Dopo una presentazione sull'AI nei colloqui arrivano domande difficili dal pubblico.", phrases: ["That's a good question.", "Let me make sure I understand…", "I don't have that number now, but…", "I'll get back to you on that."] },
      { n: 4, move: "Networking e small talk", moveEn: "Small talk", topic: "So, how do you know the host?", territory: "Carriera e crescita", episode: "Un evento di lavoro: rompere il ghiaccio e chiudere bene.", phrases: ["How do you know…?", "What brings you here?", "How did you get into that?", "It was great talking to you."] },
      { n: 5, move: "Colloquio: presentarti", moveEn: "Interview: about you", topic: "Tell me about yourself", territory: "Carriera e crescita", episode: "Due versioni della stessa risposta a un colloquio: una debole, una forte.", phrases: ["I'm currently working as…", "Over the past few years…", "What I'm proudest of is…", "That's why I'm interested in this role."] },
      { n: 6, move: "Colloquio: domande difficili", moveEn: "Interview: tough questions", topic: "What does success mean to you?", territory: "Benessere ed equilibrio", episode: "Un colloquio in cui arrivano domande personali e scomode, e risposte oneste ma efficaci.", phrases: ["To be honest…", "Something I'm working on is…", "The reason I'm looking for a change is…", "In terms of salary…"] },
      { n: 7, move: "Convincere", moveEn: "Persuading", topic: "Working abroad: would you go?", territory: "Mondo e cultura", episode: "Due amici discutono un'offerta di lavoro all'estero: uno prova a convincere l'altro ad accettarla.", phrases: ["The main reason is…", "Think about it this way…", "What's the worst that could happen?", "If I were you, I'd…"] },
      { n: 8, move: "Il talk finale", moveEn: "Your final talk", topic: "Your story, in three minutes", territory: "Tema libero", episode: "Un talk personale: chi sei, cosa hai imparato, dove vai.", phrases: ["Three years ago…", "What changed was…", "What I learned is…", "Next, I want to…"] },
    ],
  },
];

export const LAUNCH_SEASON = SEASONS[0];

export function seasonById(id: string) {
  return SEASONS.find((s) => s.id === id);
}

export function weekKey(season: SeasonId, n: number, level: "B1" | "B2") {
  return `${season}-w${n}-${level.toLowerCase()}`;
}
