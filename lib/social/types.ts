// The content machine for Instagram and LinkedIn: every post belongs to a named format ("rubrica")
// with a fixed mechanic. The engine writes the content; the renderer turns it into slides.

/** A hand-drawn mark the renderer attaches to the first *italic* words of a line. */
export type Mark = "swash" | "circle" | "sparks" | "loop";

export type Platform = "instagram" | "linkedin";
export type PostStatus = "draft" | "approved" | "published";

export type MomentoContent = {
  trigger: string; // the line you hear, in English
  situation: string; // it: what is going on and what you want
  answers: { level: "Sicura" | "Naturale" | "Da madrelingua"; en: string; note: string; mark?: Mark }[]; // exactly 3
  formula: string; // it: the reusable rule
};
export type IntendonoContent = {
  items: { phrase: string; means: string; mark?: Mark }[]; // 5–6, means in Italian
};
export type PrimaDopoContent = {
  context: string; // it
  before: string; // the Italian-English version
  after: string; // the native version
  changes: { from: string; to: string; why: string }[]; // 3–4; from appears in before, to appears in after
};
export type ComeSuoniContent = {
  wrong: string;
  right: string;
  heard: string; // it: what the listener hears or thinks
  why: string; // it
  more: { wrong: string; right: string }[]; // 3 more of the same family
};
export type TermometroContent = {
  move: string; // it: the conversation move (e.g. "Non essere d'accordo")
  phrases: { en: string; it: string }[]; // 6, from most informal to most formal
};
export type RispondiTuContent = {
  situation: string; // it
  question: string; // en or it
  options: string[]; // 3, English
  answer: number;
  why: string; // it
};
export type TrappolaContent = {
  word: string;
  looksLike: string; // it: what Italians think it means
  means: string; // it: what it really means
  wrongExample: string;
  rightExample: string;
  instead: string; // the word to use for the Italian meaning
};
export type TrentaSecondiContent = {
  moment: string; // it
  script: string[]; // 4–6 short lines, English, ~30 seconds spoken
  steal: string[]; // 3 phrases to keep
};

/** "Ti suona familiare?": a selfie and a first-person line the viewer may recognise in themselves.
 *  Never a testimonial: no name, no claim that the person is a member. Added by hand (data/ugcPosts.ts). */
export type FamiliareContent = {
  photo: string; // public path, 1080×1350
  quote: string; // it, first person, a wish or a feeling, *accent* allowed
};

/** Reel: a native voice says 4–5 lines; after each one, a pause to repeat it out loud. */
export type RipetiContent = {
  moment: string; // it: when you need these lines, e.g. "aprire una call"
  lines: { en: string; it: string }[]; // 4–5, short, *accent* allowed
};
/** Reel: a work word Italians mispronounce. */
export type PronunciaContent = {
  word: string;
  syllables: string[]; // e.g. ["COMF", "ta", "ble"]
  stress: number; // index of the stressed syllable
  italian: string; // how Italians tend to say it, e.g. "com-for-TÀ-ble"
  sentence: string; // a work sentence with the word, *accent* on it
  tip: string; // it
};

/** The recorded voice of a reel: one audio file per spoken segment, with the time of each word. */
export type ReelVoice = {
  segments: { url: string; duration: number; words: { w: string; start: number; end: number }[] }[];
  createdAt: string;
};

export type FormatContent =
  | { format: "momento"; content: MomentoContent }
  | { format: "cosa-intendono"; content: IntendonoContent }
  | { format: "prima-dopo"; content: PrimaDopoContent }
  | { format: "come-suoni"; content: ComeSuoniContent }
  | { format: "termometro"; content: TermometroContent }
  | { format: "rispondi-tu"; content: RispondiTuContent }
  | { format: "parola-trappola"; content: TrappolaContent }
  | { format: "trenta-secondi"; content: TrentaSecondiContent }
  | { format: "ripeti-con-me"; content: RipetiContent }
  | { format: "pronuncia-trappola"; content: PronunciaContent }
  | { format: "ti-suona-familiare"; content: FamiliareContent };

export type FormatId = FormatContent["format"];

export type SocialPost = FormatContent & {
  id: string;
  week: string; // ISO week, e.g. 2026-W49
  day: number; // 1 = Monday … 7 = Sunday
  platform: Platform;
  hook: string; // the cover line, Italian; *asterisks* mark the words set in italic
  caption: string; // Instagram caption or LinkedIn post text, Italian
  status: PostStatus;
  isSample?: boolean;
  /** Reels only: the recorded voice. */
  voice?: ReelVoice;
  /** Automatic checks after generation (slop formulas, emoji, length). */
  qc?: string[];
  /** Autopilot: the files rendered for publishing (public URLs). Cleared when the post changes. */
  media?: { kind: "images" | "video"; urls: string[]; pdfUrl?: string; at: string };
  /** Autopilot: where and when the post went out. */
  published?: { at: string; remoteId?: string; url?: string; dryRun?: boolean };
  /** Autopilot: a publish in progress (Instagram reels are processed before they can go out). */
  pending?: { containerId: string; since: string };
  /** Autopilot: the last publishing error, shown in the Studio. */
  publishError?: string;
  updatedAt: string;
};
