// Credit-free checks on a spoken answer, run in the participant's browser.
// Input: the browser's own speech recognition transcript and the week's pack (written once in the Studio).

import type { WeekPack } from "@/lib/types";

export const norm = (s: string) =>
  s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

/** "I see your point, but…" → "i see your point but"; "(Actually,) I think / I believe…" → "i think" */
function phraseCore(en: string) {
  const first = en.split("/")[0].replace(/\(.*?\)/g, " ").replace(/…|\.\.\./g, " ");
  return norm(first);
}

export type Found = { said: string; better: string; why: string };

// Classic Italian-speaker mistakes, beyond the ones listed in the week's kit.
const GENERIC: { re: RegExp; better: (m: RegExpMatchArray) => string; why: string }[] = [
  { re: /\b(since|from) (two|three|four|five|six|seven|eight|nine|ten|\d+) (years|months)\b/, better: (m) => `for ${m[2]} ${m[3]}`, why: "Per una durata si usa for (e di solito il present perfect: I've worked here for three years)." },
  { re: /\bi have (\d+|twenty\w*|thirty\w*|forty\w*) years\b/, better: (m) => `I'm ${m[1]}`, why: "L'età si dice con to be: I'm 32 (years old)." },
  { re: /\bexplain me\b/, better: () => "explain to me", why: "Explain vuole to prima della persona." },
  { re: /\bdiscuss about\b/, better: () => "discuss", why: "Discuss non vuole about: discuss the plan." },
  { re: /\bdepends? from\b/, better: () => "depends on", why: "In inglese si dipende on, non from." },
  { re: /\bi('m| am) agree\b/, better: () => "I agree", why: "Agree è un verbo: niente am." },
  { re: /\bpeople is\b/, better: () => "people are", why: "People è plurale." },
  { re: /\binformations\b/, better: () => "information", why: "Information non ha plurale." },
  { re: /\bmore better\b/, better: () => "better", why: "Better è già un comparativo." },
  { re: /\bmake (a|some) questions?\b/, better: () => "ask a question", why: "Le domande si fanno con ask." },
  { re: /\bresponsible of\b/, better: () => "responsible for", why: "Si dice responsible for." },
  { re: /\bi work like (a |an )?(\w+)/, better: (m) => `I work as ${m[1] ?? "a "}${m[2]}`, why: "Per il ruolo si usa as, non like." },
];

const AUX = new Set(["does", "did", "doesn't", "didn't", "can", "can't", "will", "won't", "would", "should", "could", "might", "must", "let", "to", "make", "makes", "made", "help", "helps"]);
const SUBJECTS = new Set(["he", "she", "it", "ai", "boss", "manager", "company", "team", "everyone", "everybody", "nobody", "someone", "somebody", "colleague"]);
const BASE = ["have", "do", "go", "make", "think", "want", "need", "work", "say", "know", "like", "take", "get", "feel", "seem", "mean", "look"];

/** "he have", "it make", "she think": the missing third-person -s, unless an auxiliary comes first. */
function thirdPerson(words: string[]): Found[] {
  const out: Found[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    if (!SUBJECTS.has(words[i]) || !BASE.includes(words[i + 1])) continue;
    if (i > 0 && AUX.has(words[i - 1])) continue;
    const verb = words[i + 1];
    const subj = words[i] === "ai" ? "AI" : words[i];
    const s = verb === "have" ? "has" : verb === "do" ? "does" : verb === "go" ? "goes" : verb === "say" ? "says" : `${verb}s`;
    out.push({ said: `${subj} ${verb}`, better: `${subj} ${s}`, why: "Con he, she, it (e un soggetto singolare), al presente il verbo prende la -s." });
    if (out.length >= 2) break;
  }
  return out;
}

export type Check = {
  words: number;
  wpm: number;
  usedPhrases: string[];
  suggestPhrases: string[];
  mistakes: Found[];
  pace: string;
  length: string;
};

export function checkAnswer(pack: WeekPack, transcript: string, seconds: number, longPauses: number): Check {
  const text = ` ${norm(transcript)} `;
  const words = text.trim() ? text.trim().split(" ").length : 0;
  const wpm = seconds > 0 ? Math.round(words / (seconds / 60)) : 0;

  const usedPhrases: string[] = [];
  const unused: string[] = [];
  for (const p of pack.kit.phrases) {
    const core = phraseCore(p.en);
    if (core.split(" ").length >= 2 && text.includes(` ${core}`)) usedPhrases.push(p.en);
    else unused.push(p.en);
  }

  const mistakes: Found[] = [];
  for (const m of pack.kit.mistakes) {
    const wrong = norm(m.wrong.replace(/…|\.\.\./g, " "));
    if (wrong.split(" ").length >= 2 && text.includes(` ${wrong}`)) mistakes.push({ said: m.wrong, better: m.right, why: m.why });
  }
  for (const g of GENERIC) {
    const hit = text.match(g.re);
    if (hit && !mistakes.some((x) => norm(x.said).includes(hit[0]))) mistakes.push({ said: hit[0], better: g.better(hit), why: g.why });
  }
  mistakes.push(...thirdPerson(text.trim().split(" ")));

  const length =
    seconds < 25 ? "Risposta breve: prova ad arrivare almeno a un minuto, aggiungendo un esempio concreto."
    : seconds < 60 ? "Buon inizio. Per giovedì prova ad allungare con un esempio dal tuo lavoro."
    : "Ottima lunghezza: hai parlato più di un minuto di fila.";
  const pace =
    words < 5 || seconds < 20 ? ""
    : longPauses >= 4 || wpm < 70 ? `Hai fatto diverse pause lunghe${longPauses ? ` (${longPauses})` : ""}. È normale: per prendere tempo prova “Let me think…” o “That's a good question.”`
    : wpm > 170 ? "Vai veloce: rallenta un po', ti capiranno meglio e sembrerai più sicuro."
    : "Buon ritmo, scorrevole.";

  return { words, wpm, usedPhrases, suggestPhrases: unused.slice(0, 2), mistakes: mistakes.slice(0, 4), pace, length };
}
