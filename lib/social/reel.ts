import type { ReelVoice, SocialPost } from "./types";

// Reels: what the voice says, and the timeline of scenes the player draws.
// Without a recorded voice the timeline is estimated, so the Studio can preview the reel silently.

export const RW = 1080;
export const RH = 1920;

export const plain = (s: string) => s.replace(/\*/g, "");

/** The texts the voice says, one audio segment each. */
export function reelScript(post: SocialPost): string[] {
  if (post.format === "ripeti-con-me") return post.content.lines.map((l) => plain(l.en));
  if (post.format === "pronuncia-trappola") return [`${post.content.word}. … ${post.content.word}.`, plain(post.content.sentence)];
  return [];
}

export type Word = { w: string; start: number; end: number };
export type Scene = {
  key: string;
  kind: "intro" | "line" | "wrong" | "word" | "sentence" | "tip" | "outro";
  start: number;
  end: number;
  index?: number; // line number
  seg?: number; // audio segment played in this scene
  speakAt?: number; // absolute time the audio starts
  speakEnd?: number;
  words?: Word[]; // absolute times
};

const LEAD = 0.35; // silence before the voice starts in a scene

function estimate(text: string): { duration: number; words: Word[] } {
  const ws = text.split(/\s+/).filter(Boolean);
  const duration = 0.3 + ws.length * 0.38;
  return { duration, words: ws.map((w, i) => ({ w, start: 0.15 + i * 0.38, end: 0.15 + (i + 1) * 0.38 - 0.05 })) };
}

export function reelTimeline(post: SocialPost, voice?: ReelVoice) {
  const script = reelScript(post);
  const seg = (i: number) => {
    const v = voice?.segments[i];
    return v && v.words.length ? { duration: v.duration, words: v.words } : estimate(script[i] ?? "");
  };
  const scenes: Scene[] = [];
  let t = 0;
  const push = (s: Omit<Scene, "start" | "end">, dur: number) => {
    scenes.push({ ...s, start: t, end: t + dur });
    t += dur;
  };
  const spoken = (base: Omit<Scene, "start" | "end">, i: number, after: number) => {
    const a = seg(i);
    const start = t;
    push({ ...base, seg: i, speakAt: start + LEAD, speakEnd: start + LEAD + a.duration, words: a.words.map((w) => ({ w: w.w, start: start + LEAD + w.start, end: start + LEAD + w.end })) }, LEAD + a.duration + after);
  };

  push({ key: "intro", kind: "intro" }, 2.8);
  if (post.format === "ripeti-con-me") {
    post.content.lines.forEach((_, i) => {
      const d = seg(i).duration;
      spoken({ key: `line${i}`, kind: "line", index: i }, i, Math.max(2.4, d * 1.05)); // the pause is your turn
    });
  } else if (post.format === "pronuncia-trappola") {
    push({ key: "wrong", kind: "wrong" }, 2.6);
    spoken({ key: "word", kind: "word" }, 0, 1.2);
    spoken({ key: "sentence", kind: "sentence" }, 1, Math.max(2.4, seg(1).duration));
    push({ key: "tip", kind: "tip" }, 4);
  }
  push({ key: "outro", kind: "outro" }, 3.2);
  return { scenes, duration: t };
}
