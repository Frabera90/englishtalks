import "server-only";
import { LAUNCH_SEASON, SEASONS, weekKey, type CurriculumWeek, type Season } from "@/data/curriculum";
import { listSocialPosts, listWeekPacks } from "@/lib/store";
import { isReel } from "@/lib/social/formats";
import type { SocialPost } from "@/lib/social/types";
import type { PackLevel, WeekPack } from "@/lib/types";

// What the founders need to review: every lesson of the launch season and every social post.

export const PACK_LEVELS: PackLevel[] = ["B1", "B2"];

export type LessonState = "missing" | "draft" | "reviewed";

export interface LessonRow {
  id: string;
  season: Season;
  seasonIndex: number;
  week: CurriculumWeek;
  level: PackLevel;
  state: LessonState;
  hasAudio: boolean;
  pack?: WeekPack;
}

export function lessonState(p?: WeekPack): LessonState {
  return !p ? "missing" : p.status === "reviewed" ? "reviewed" : "draft";
}

export async function loadLessons(): Promise<{ rows: LessonRow[]; error: string | null }> {
  let packs: WeekPack[] = [];
  let error: string | null = null;
  try {
    packs = await listWeekPacks();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  const byId = new Map(packs.map((p) => [p.id, p]));
  const rows = SEASONS.flatMap((season, si) =>
    season.weeks.flatMap((week) =>
      PACK_LEVELS.map((level) => {
        const id = weekKey(season.id, week.n, level);
        const pack = byId.get(id);
        return { id, season, seasonIndex: si + 1, week, level, state: lessonState(pack), hasAudio: Boolean(pack?.episode.audioUrl), pack };
      }),
    ),
  );
  return { rows, error };
}

export const launchRows = (rows: LessonRow[]) => rows.filter((r) => r.season.id === LAUNCH_SEASON.id);

/** Real posts only: the hand-written samples live under the pseudo-week "esempio". */
export async function loadAllPosts(): Promise<{ posts: SocialPost[]; error: string | null }> {
  try {
    const all = await listSocialPosts(undefined, 1000);
    const posts = all.filter((p) => !p.isSample && /^\d{4}-W\d{2}$/.test(p.week));
    posts.sort((a, b) => a.week.localeCompare(b.week) || a.day - b.day || a.platform.localeCompare(b.platform));
    return { posts, error: null };
  } catch (e) {
    return { posts: [], error: e instanceof Error ? e.message : String(e) };
  }
}

export interface WeekSummary {
  week: string;
  total: number;
  approved: number; // approved or published
  reels: number;
  reelsWithVoice: number;
}

export function summariseWeeks(posts: SocialPost[]): WeekSummary[] {
  const map = new Map<string, WeekSummary>();
  for (const p of posts) {
    const s = map.get(p.week) ?? { week: p.week, total: 0, approved: 0, reels: 0, reelsWithVoice: 0 };
    s.total++;
    if (p.status !== "draft") s.approved++;
    if (isReel(p.format)) {
      s.reels++;
      if (p.voice) s.reelsWithVoice++;
    }
    map.set(p.week, s);
  }
  return [...map.values()].sort((a, b) => a.week.localeCompare(b.week));
}

/** The week to open by default: the current one if it has posts, else the next with posts, else the last with posts. */
export function defaultSocialWeek(weeks: WeekSummary[], current: string) {
  if (!weeks.length) return current;
  return weeks.find((w) => w.week >= current)?.week ?? weeks[weeks.length - 1].week;
}
