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
  createdAt: string;
}

export interface Database {
  topics: Topic[];
  calendar: CalendarItem[];
  leads?: Lead[];
}
