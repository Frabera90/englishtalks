// The entry test (6 Dec 2026, project doc "Test di livello – Proposta" v1.1): about 3 minutes.
// It checks whether you can join the club (groups from B1) and which group fits: B1 or B2.
// Two phases: 6 questions for everyone, then 5 easier or harder ones, then one self-assessment.
// Reading and listening; scored in the browser and again on the server, no AI, no cost.
// Levels of single questions follow the CEFR global scale and the Companion Volume listening scale;
// they are hypotheses to check against what the tutor observes (doc §6). Thresholds change only with data.

export type ItemLevel = "A2" | "B1" | "B2" | "C1";
export type Skill = "Struttura" | "Parole" | "Situazioni" | "Ascolto";
export type Phase = "common" | "base" | "adv";

/**
 * Listening clips: real MP3s made once with the club's two ElevenLabs voices (POST /api/placement/audio from a
 * Studio session, stored at media/<clipFile(id)>); the browser's own voices only as a fallback.
 */
export type Clip = { voice: "f" | "m"; text: string }[];

export type PlacementItem = {
  id: string;
  phase: Phase;
  level: ItemLevel;
  skill: Skill;
  prompt: string; // English; ___ marks the gap
  context?: string; // Italian, when a situation needs explaining
  clip?: Clip;
  options: string[];
  answer: number; // index in options (options are shuffled on screen, answers stay by index)
};

export const PLACEMENT: PlacementItem[] = [
  // Phase 1, for everyone
  { id: "1", phase: "common", level: "A2", skill: "Struttura", prompt: "We ___ in Lisbon last summer and loved the food.", options: ["go", "went", "have gone", "were going"], answer: 1 },
  { id: "2", phase: "common", level: "B1", skill: "Struttura", prompt: "If it ___ tomorrow, we'll move the picnic indoors.", options: ["rains", "will rain", "rained", "would rain"], answer: 0 },
  { id: "3", phase: "common", level: "B1", skill: "Parole", prompt: "I'm really ___ with this app: it keeps crashing.", options: ["annoyed", "nervous", "boring", "disappointing"], answer: 0 },
  {
    id: "4", phase: "common", level: "B1", skill: "Ascolto", prompt: "What does Sara want you to do?",
    clip: [{ voice: "f", text: "Hi, it's Sara. Bad news: the bookshop just called. The author's sick, so tonight's talk is cancelled. They're moving it to next Thursday, same time. I've already changed my booking. Could you do the same? Otherwise you'll lose your seat. Talk soon!" }],
    options: ["Go to the bookshop tonight", "Change your booking to next Thursday", "Call the author", "Buy a new ticket for tonight"], answer: 1,
  },
  { id: "5", phase: "common", level: "B2", skill: "Struttura", prompt: "It's about time we ___ a new name for the podcast.", options: ["find", "are finding", "found", "will find"], answer: 2 },
  {
    id: "6", phase: "common", level: "B2", skill: "Situazioni", context: "Un'amica ti invita a una mostra, ma non ti va. Vuoi dire di no con garbo.", prompt: "What do you say?",
    options: ["I don't want, thanks.", "No, it's not my thing, maybe never.", "I can't come because I don't like.", "Thanks for asking! I think I'll give it a miss this time, but let me know about the next one."], answer: 3,
  },

  // Phase 2, base branch (A2–B1)
  { id: "7b", phase: "base", level: "A2", skill: "Struttura", prompt: "There ___ only three people at the bus stop when I arrived.", options: ["was", "were", "are", "had"], answer: 1 },
  { id: "8b", phase: "base", level: "A2", skill: "Struttura", prompt: "I usually go for a run ___ the morning, before work.", options: ["on", "at", "in", "to"], answer: 2 },
  { id: "9b", phase: "base", level: "B1", skill: "Struttura", prompt: "I'm not used to ___ on the left: it still feels strange.", options: ["drive", "driving", "drove", "be driving"], answer: 1 },
  {
    id: "10b", phase: "base", level: "B1", skill: "Situazioni", context: "Al bar ti danno il resto sbagliato. Lo fai notare con gentilezza.", prompt: "What do you say?",
    options: ["You made an error with me.", "The rest is wrong.", "Sorry, I think there's a mistake with the change.", "You gave me few money."], answer: 2,
  },
  { id: "11b", phase: "base", level: "B1", skill: "Parole", prompt: "Can you ___ me your charger? Mine is dead.", options: ["borrow", "lend", "give back", "rent"], answer: 1 },

  // Phase 2, advanced branch (B2–C1)
  { id: "7a", phase: "adv", level: "B2", skill: "Parole", prompt: "We need to ___ a better name before we launch the app.", options: ["come up to", "come up with", "make up with", "get on with"], answer: 1 },
  {
    id: "8a", phase: "adv", level: "B2", skill: "Ascolto", prompt: "What does the woman think?",
    clip: [
      { voice: "m", text: "So, did you watch the video for Marco's short film campaign?" },
      { voice: "f", text: "I did. I mean, the idea's great, and the music is lovely… but I'm not sure people will get what the money is actually for." },
      { voice: "m", text: "So you're not going to back it?" },
      { voice: "f", text: "Oh, I'll put something in. I just think he should explain it better before he shares it again." },
    ],
    options: ["The project is a bad idea", "The campaign needs a clearer message", "The music should be changed", "She won't give any money"], answer: 1,
  },
  { id: "9a", phase: "adv", level: "C1", skill: "Struttura", prompt: "Not only ___ out in an hour, but the band also added two more dates.", options: ["the tickets sold", "did the tickets sell", "sold the tickets", "the tickets did sell"], answer: 1 },
  { id: "10a", phase: "adv", level: "C1", skill: "Parole", prompt: "Rents in my neighbourhood have gone through the ___ since the new metro line opened.", options: ["ceiling", "sky", "roof", "top"], answer: 2 },
  {
    id: "11a", phase: "adv", level: "C1", skill: "Situazioni", context: "Scrivi a una persona che non conosci per proporle una collaborazione.", prompt: "Which first line works best?",
    options: [
      "Hey! Wanna work together?",
      "I am writing to you in order to propose you a collaboration.",
      "I came across your work on the festival site and wondered if you'd be open to a quick chat about a collaboration.",
      "I would like to know if you are available to collaborate with me for a project.",
    ], answer: 2,
  },
];

/** One honest question about speaking. It gives no points: it only moves borderline cases. */
export const SELF_CHECK = {
  id: "self",
  prompt: "Quando parli in inglese di un argomento che ti interessa…",
  options: ["Mi blocco dopo poche frasi", "Dico l'essenziale con frasi semplici", "Dico quello che penso, anche se a volte cerco le parole", "Discuto e argomento senza troppi blocchi"],
};

/** Where an item's listening MP3 lives in the media bucket. Bump the version when a clip's text changes. */
export const clipFile = (id: string) => `placement/clip-${id}-v1.mp3`;

export const COMMON = PLACEMENT.filter((i) => i.phase === "common");
export const BRANCH_LENGTH = 5;
export const TOTAL_STEPS = COMMON.length + BRANCH_LENGTH + 1; // 12

/** 0–3 right in phase 1 → base branch; 4–6 → advanced branch. */
export function branchFor(answers: Record<string, number>): "base" | "adv" {
  return COMMON.filter((i) => answers[i.id] === i.answer).length >= 4 ? "adv" : "base";
}

export function itemsFor(answers: Record<string, number>): PlacementItem[] {
  const b = branchFor(answers);
  return [...COMMON, ...PLACEMENT.filter((i) => i.phase === b)];
}

/** "B1?" = on the border: the tutor confirms at the first session. "C1+" joins the B2 group (decided 6 Dec).
 *  Since 8 Dec 2026 nobody is excluded: two groups, intermediate (A2–B1, code "B1") and advanced (B2 and up, code "B2"). */
export const GROUP_NAME: Record<"B1" | "B2", string> = { B1: "intermedio", B2: "avanzato" };
export type PlacementLevel = "A2" | "B1?" | "B1" | "B2" | "C1+";

export type PlacementResult = {
  level: PlacementLevel;
  /** The group to book (8 Dec 2026: nobody is left out): A2 and B1 → the intermediate group ("B1"), B2 and C1+ → the advanced group ("B2"). */
  group: "B1" | "B2";
  branch: "base" | "adv";
  /** Internal, never shown: B2 close to C1, to group with C1+ when bookings allow. */
  highB2?: boolean;
  right: number;
  total: number;
  /** Per skill: right / asked, for the detailed result. */
  bySkill: Record<Skill, { right: number; asked: number }>;
  self?: number;
};

export function scorePlacement(answers: Record<string, number>, self?: number): PlacementResult {
  const branch = branchFor(answers);
  const asked = itemsFor(answers);
  const right = (lv: ItemLevel) => asked.filter((i) => i.level === lv && answers[i.id] === i.answer).length;
  const s = self ?? 0;
  const bySkill = { Struttura: { right: 0, asked: 0 }, Parole: { right: 0, asked: 0 }, Situazioni: { right: 0, asked: 0 }, Ascolto: { right: 0, asked: 0 } } as PlacementResult["bySkill"];
  for (const i of asked) {
    bySkill[i.skill].asked += 1;
    if (answers[i.id] === i.answer) bySkill[i.skill].right += 1;
  }
  const total = asked.length;
  const allRight = asked.filter((i) => answers[i.id] === i.answer).length;
  const base = { branch, right: allRight, total, bySkill, self };

  if (branch === "base") {
    const a2 = right("A2"), b1 = right("B1");
    if (b1 >= 4) return { ...base, level: "B1", group: "B1" };
    if (b1 === 3 && a2 >= 2 && s >= 2) return { ...base, level: "B1?", group: "B1" };
    return { ...base, level: "A2", group: "B1" }; // joins the intermediate group: the material before the session helps
  }
  const b2 = right("B2"), c1 = right("C1");
  if (c1 >= 2 && b2 >= 3) return { ...base, level: "C1+", group: "B2" };
  if (b2 >= 3) {
    if (b2 === 3 && c1 <= 1 && s <= 1) return { ...base, level: "B1?", group: "B1" }; // the club is spoken
    return { ...base, level: "B2", group: "B2", highB2: b2 === 4 || c1 === 1 };
  }
  return { ...base, level: "B1", group: "B1" }; // phase 1 already showed B1
}

/** Short summary for the founders (Studio, Notion): answers and scores, no personal data. */
export function resultNote(r: PlacementResult, answers: Record<string, number>) {
  const letters = itemsFor(answers).map((i) => `${i.id}${answers[i.id] === undefined ? "-" : "ABCD"[answers[i.id]]}`).join(" ");
  return `Test: ${r.level}${r.highB2 ? " (B2 alto)" : ""} · ramo ${r.branch === "adv" ? "Avanzato" : "Base"} · ${r.right}/${r.total} · autovalutazione ${r.self ?? "-"} · ${letters}`;
}
