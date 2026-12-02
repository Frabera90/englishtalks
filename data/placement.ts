// The placement test: 16 questions on working English, from A2 to C1, plus two questions on speaking.
// It runs entirely in the browser: no AI, no cost, nothing stored until the person books.

export type PlacementLevel = "A2" | "B1" | "B2" | "C1";

export type PlacementItem = {
  id: string;
  part: "Struttura" | "Parole" | "Situazioni";
  level: PlacementLevel;
  prompt: string; // English; ___ marks the gap
  context?: string; // Italian, when a situation needs explaining
  options: string[];
  answer: number;
};

export const PLACEMENT: PlacementItem[] = [
  // Struttura: grammar inside real work sentences
  { id: "g1", part: "Struttura", level: "A2", prompt: "I ___ in marketing for three years, and I still love it.", options: ["work", "have worked", "am working", "worked"], answer: 1 },
  { id: "g2", part: "Struttura", level: "A2", prompt: "Could you send ___ the file before the meeting?", options: ["to me", "me", "for me", "at me"], answer: 1 },
  { id: "g3", part: "Struttura", level: "B1", prompt: "If the client ___ the budget, we'll start next week.", options: ["will approve", "approves", "approved", "would approve"], answer: 1 },
  { id: "g4", part: "Struttura", level: "B1", prompt: "We need to decide ___ we move the launch or not.", options: ["if that", "whether", "that", "what"], answer: 1 },
  { id: "g5", part: "Struttura", level: "B2", prompt: "By the time the report is ready, the board ___ its decision.", options: ["will make", "is making", "will have made", "has made"], answer: 2 },
  { id: "g6", part: "Struttura", level: "B2", prompt: "I'd rather we ___ the call until Friday, if that's OK with everyone.", options: ["postpone", "postponed", "will postpone", "to postpone"], answer: 1 },
  { id: "g7", part: "Struttura", level: "C1", prompt: "Had we known about the delay, we ___ the supplier much earlier.", options: ["would contact", "had contacted", "would have contacted", "will have contacted"], answer: 2 },

  // Parole: collocations and false friends of office life
  { id: "v1", part: "Parole", level: "A2", prompt: "Can we ___ a meeting for Tuesday morning?", options: ["do", "make", "schedule", "put"], answer: 2 },
  { id: "v2", part: "Parole", level: "B1", prompt: "Sorry, I can't ___ the training tomorrow: I'm with a client all day.", options: ["assist", "attend", "frequent", "follow at"], answer: 1 },
  { id: "v3", part: "Parole", level: "B2", context: "Il collega pensa che il cliente abbia detto di no. Non è così.", prompt: "___, they asked for a second meeting.", options: ["Eventually", "Actually", "Currently", "Possibly"], answer: 1 },
  { id: "v4", part: "Parole", level: "C1", prompt: "Let's not ___ hairs over the wording: the main point is clear.", options: ["cut", "split", "pull", "count"], answer: 1 },

  // Situazioni: the natural thing to say
  { id: "s1", part: "Situazioni", level: "B1", context: "Un collega ti chiede: «How was the presentation?». È andata bene.", prompt: "What do you say?", options: ["It was very well.", "It went really well, thanks.", "It has gone good.", "It made a good success."], answer: 1 },
  { id: "s2", part: "Situazioni", level: "B1", context: "In call non hai sentito l'ultima frase del cliente.", prompt: "What do you say?", options: ["Repeat, please.", "What?", "Sorry, could you say that again?", "I didn't listen you."], answer: 2 },
  { id: "s3", part: "Situazioni", level: "B2", context: "Il capo propone un'idea che non ti convince. Vuoi dirlo con garbo.", prompt: "What do you say?", options: ["I'm not agree with this.", "This is a bad idea.", "I see your point, but I'm not sure it would work for the client.", "No, I think different."], answer: 2 },
  { id: "s4", part: "Situazioni", level: "B2", context: "Devi chiedere un giorno in più per finire un report.", prompt: "Which email line sounds most natural?", options: ["I write you to ask one day more.", "Would it be possible to have until Friday to finish the report?", "I need more time, give me Friday.", "Is possible to postpone the deadline of one day?"], answer: 1 },
  { id: "s5", part: "Situazioni", level: "C1", context: "In riunione vuoi prendere la parola senza interrompere in modo brusco.", prompt: "What do you say?", options: ["Stop, I want to speak.", "Can I jump in here for a second?", "Wait, it's my turn.", "Let me to say something."], answer: 1 },
];

/** Two honest questions about speaking: the test measures understanding, the club trains speaking. */
export const SELF_CHECK = [
  {
    id: "speak-call",
    prompt: "In una call di lavoro in inglese…",
    options: [
      "Capisco poco e preferisco non parlare",
      "Capisco l'essenziale, parlo solo se devo e con frasi semplici",
      "Riesco a dire quello che penso, ma cerco spesso le parole",
      "Discuto e argomento senza troppi blocchi",
    ],
  },
  {
    id: "speak-small",
    prompt: "Una chiacchierata informale con un collega straniero…",
    options: [
      "Mi mette a disagio, la evito",
      "Regge per un paio di minuti, poi mi blocco",
      "Va bene, anche se a volte giro intorno alle parole",
      "Mi viene naturale, anche su temi nuovi",
    ],
  },
];

export type PlacementResult = {
  level: "A2" | "B1" | "B2";
  score: number;
  total: number;
  /** above B2: still fine in a B2 group, flagged for the tutor */
  strong?: boolean;
};

/**
 * Level = the highest band the person passes (at least 60% of its items and of the bands below),
 * then the speaking self-check can lower a borderline B2 to B1, because the club is about speaking.
 */
export function scorePlacement(answers: Record<string, number>, self: Record<string, number>): PlacementResult {
  const bands: PlacementLevel[] = ["A2", "B1", "B2", "C1"];
  const ok = (lv: PlacementLevel) => {
    const items = PLACEMENT.filter((i) => i.level === lv);
    return items.filter((i) => answers[i.id] === i.answer).length / items.length;
  };
  const score = PLACEMENT.filter((i) => answers[i.id] === i.answer).length;
  let reached: PlacementLevel = "A2";
  for (const lv of bands.slice(1)) {
    const prev = bands[bands.indexOf(lv) - 1];
    if (ok(lv) >= 0.6 && ok(prev) >= 0.6) reached = lv;
    else break;
  }
  const passedA2 = ok("A2") >= 0.6;
  const speaking = Object.values(self).reduce((a, b) => a + b, 0); // 0..6
  // A borderline B1 (2 of 5) who says they can hold a simple conversation still joins B1.
  if (!passedA2 || (reached === "A2" && !(ok("B1") >= 0.4 && speaking >= 2))) return { level: "A2", score, total: PLACEMENT.length };
  if (reached === "C1") return { level: "B2", score, total: PLACEMENT.length, strong: true };
  if (reached === "B2") return { level: speaking <= 2 && ok("B2") < 0.8 ? "B1" : "B2", score, total: PLACEMENT.length };
  return { level: "B1", score, total: PLACEMENT.length };
}
