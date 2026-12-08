// English Talks — core data model.
// A Topic is the unit of editorial work. From one topic the engine derives:
//   - a research Brief (with verified sources)
//   - one LearningPack per English level (the "percorso")
//   - one SocialPack (LinkedIn, carousel, reel, newsletter section)
// Social and newsletter items are then placed on the publishing calendar.

// The three session formats. Organised by situation, not by sector.
export const AREAS = ["work", "interview", "culture"] as const;
export type Area = (typeof AREAS)[number];

export const AREA_LABEL: Record<Area, string> = {
  work: "Work Talks",
  interview: "Interview Lab",
  culture: "Culture Talks",
};

export const LEVELS = ["B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];

export type StepStatus = "todo" | "running" | "done" | "error";

export interface Source {
  title: string;
  url: string;
  publisher?: string;
  date?: string;
}

export interface Brief {
  angle: string; // the editorial angle, one sentence
  summary: string; // 3–5 sentence factual summary
  keyFacts: { fact: string; sourceUrl: string }[];
  debateQuestions: string[];
  sources: Source[];
}

export interface VocabItem {
  term: string;
  meaning: string; // English definition
  translation: string; // Italian
  example: string; // sentence using the term, ideally from the content
}

export interface Exercise {
  type: "multiple_choice" | "true_false";
  question: string;
  options: string[]; // for true_false: ["True", "False"]
  answer: number; // index into options
  explanation: string;
  /** Week packs: which part of the homework the item trains. */
  section?: "ascolto" | "mossa" | "errori" | "parole";
}

export interface PodcastLine {
  speaker: "host" | "guest";
  text: string;
}

export interface LearningPack {
  level: Level;
  title: string;
  standfirst: string;
  article: string; // paragraphs separated by blank lines
  readingMinutes: number;
  podcast: {
    title: string;
    hostName: string;
    guestName: string;
    lines: PodcastLine[];
    audioUrl?: string; // set when real TTS has been generated
  };
  vocabulary: VocabItem[];
  expressions: { phrase: string; usage: string; translation: string }[];
  exercises: Exercise[];
  prep: {
    warmUp: string[];
    discussion: string[];
    rolePlay: { title: string; setup: string }[];
  };
}

export interface CarouselSlide {
  kind: "cover" | "point" | "vocab" | "question";
  title: string;
  body?: string;
}

export interface ReelBeat {
  start: number; // seconds
  end: number;
  voice: string;
  onScreen: string;
}

export interface SocialPack {
  linkedin: string;
  carousel: { slides: CarouselSlide[]; caption: string };
  reel: { hook: string; beats: ReelBeat[]; caption: string; audioUrl?: string };
  newsletter: { heading: string; body: string };
}

export interface QcReport {
  passed: boolean;
  checkedAt: string;
  issues: { severity: "blocker" | "fix" | "note"; where: string; message: string }[];
}

export interface Topic {
  id: string;
  title: string;
  area: Area;
  levels: Level[];
  angle?: string; // optional editorial steer from the team
  week: string; // e.g. 2026-W49
  createdAt: string;
  isSample?: boolean; // hand-written demo content, not produced by the engine
  steps: {
    research: StepStatus;
    learning: StepStatus;
    social: StepStatus;
    qc: StepStatus;
  };
  lastError?: string;
  brief?: Brief;
  learning: Partial<Record<Level, LearningPack>>;
  social?: SocialPack;
  qc?: QcReport;
}

export const CHANNELS = ["linkedin", "instagram_carousel", "instagram_reel", "newsletter"] as const;
export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_LABEL: Record<Channel, string> = {
  linkedin: "LinkedIn",
  instagram_carousel: "Instagram · carosello",
  instagram_reel: "Instagram · reel",
  newsletter: "Newsletter",
};

export type PublishStatus = "draft" | "scheduled" | "blocked" | "published" | "failed";

export const PUBLISH_LABEL: Record<PublishStatus, string> = {
  draft: "Bozza",
  scheduled: "Programmato",
  blocked: "Bloccato",
  published: "Pubblicato",
  failed: "Errore",
};

export interface CalendarItem {
  id: string;
  topicId: string | null; // newsletter issues can span several topics
  channel: Channel;
  title: string;
  publishAt: string; // ISO datetime
  status: PublishStatus;
  note?: string;
  externalId?: string; // id returned by Buffer / Brevo once sent
}

/** A request left on the public site: a seat request for a session, or a newsletter signup. */
export interface Lead {
  id: string;
  kind: "session" | "newsletter";
  email: string;
  name?: string;
  sessionId?: string;
  sessionTitle?: string;
  level?: string;
  note?: string;
  /** Open Talk booked when the date was already full: on the waitlist. */
  waitlist?: boolean;
  /** Optional WhatsApp number (entry test detail form). */
  phone?: string;
  /** Level test only: when the dates of the person's group were emailed from Studio → Sessioni. */
  invitedAt?: string;
  createdAt: string;
  /** What happened after the request, ticked by the founders in the Studio. Dates are ISO strings. */
  progress?: LeadProgress;
}

export interface LeadProgress {
  contacted?: string;
  paid?: string;
  attended?: string;
  wantsClub?: "si" | "forse" | "no";
}

export interface Database {
  topics: Topic[];
  calendar: CalendarItem[];
  leads?: Lead[];
  weekPacks?: WeekPack[];
  socialPosts?: import("@/lib/social/types").SocialPost[];
  openTalks?: import("@/data/sessions").OpenTalk[];
  members?: Member[];
}

// ── The programme (seasons → weeks). Curriculum lives in data/curriculum.ts;
// a WeekPack is everything produced for one week at one level.

export type PackLevel = "B1" | "B2";
export type PackStatus = "draft" | "reviewed";

export interface Recap {
  id: string;
  participant: string;
  notes: string; // the tutor's raw notes
  draft?: {
    wentWell: string[];
    corrections: { said: string; better: string; why: string }[];
    task: string;
  };
  status: "draft" | "approved";
  createdAt: string;
}

export interface WeekPack {
  id: string; // e.g. s1-w3-b2 (see weekKey)
  season: "s1" | "s2" | "s3";
  week: number;
  level: PackLevel;
  status: PackStatus;
  isSample?: boolean;
  updatedAt: string;
  episode: {
    title: string;
    summary: string; // one line in Italian
    hostName: string;
    guestName: string;
    lines: PodcastLine[];
    audioUrl?: string;
    /** Start time in seconds of each line in audioUrl, recorded when the voices are generated. */
    timings?: number[];
  };
  kit: {
    phrases: { en: string; it: string; use: string }[]; // the move
    words: { en: string; it: string }[]; // the theme
    mistakes: { wrong: string; right: string; why: string }[]; // typical Italian errors
  };
  exercises: Exercise[];
  questions: string[]; // the session's 3 questions, shared in advance
  /** Optional homework: a short text we write on the theme (B1 300–400 words, B2 500–600). */
  reading?: { title: string; text: string; glossary: { en: string; it: string }[] };
  /** Tap-to-translate: every word form of the pack's English texts (lowercase) → Italian, as used there. Prepared once in the Studio. */
  glossary?: Record<string, string>;
  /** When the dialogue was rewritten in simpler English (Studio → "Semplifica il dialogo"). */
  simplifiedAt?: string;
  /** Optional homework: what to say in a 60-second voice note before the session. */
  voicePrompt?: string;
  /** One natural answer per session question, at the pack's level, shown after the participant has spoken. */
  modelAnswers?: string[];
  tutorGuide: { minute: string; title: string; instructions: string }[];
  roleCards: { role: string; brief: string }[];
  recaps: Recap[];
}

/** A club member: has access to the member area (/area) with a link sent by email. */
export interface Member {
  id: string;
  name: string;
  email: string; // lowercase
  level: "B1" | "B2";
  /** Monday of the member's week 1 (YYYY-MM-DD): week n opens on Monday n. */
  startDate: string;
  sessionDay?: string; // e.g. "giovedì"
  sessionTime?: string; // e.g. "19:00"
  callUrl?: string;
  active: boolean;
  /** Personal notes per lesson id, written in the member area. */
  notes?: Record<string, string>;
  /** Words saved with "+ Salva", kept in the account so they follow the member across devices. */
  words?: { w: string; it: string; ex: string; source: string; sourceLabel: string; at: string }[];
  leadId?: string;
  createdAt: string;
  updatedAt: string;
}
