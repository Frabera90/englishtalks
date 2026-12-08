import { FORMATS } from "./formats";
import type { FormatId, Platform } from "./types";
import { LAUNCH_SEASON, TERRITORIES } from "@/data/curriculum";

// The weekly plan: 7 days × 3 posts = 21 (Instagram, LinkedIn, and a second Instagram post).
// Three Instagram slots are reels (Tue, Thu, Sat). Rules for carousels: a format never appears two days in a row on the same platform, never twice on the same day,
// at most twice a week. Four posts a week follow the club's week (theme and move); all the others range across
// the six territories of professional life, so the feed doesn't feel like one long lesson.
// The third daily post (Instagram, slot "ig2", added Dec 2026) always takes a territory, picked so the
// six territories are covered evenly across the week. It is planned with its own random sequence,
// so the first two slots of every week stay exactly as they were (existing posts keep their slot).

export type Slot = {
  id: string;
  week: string;
  day: number; // 1..7
  platform: Platform;
  format: FormatId;
  focus: { kind: "week"; topic: string; move: string; territory: string } | { kind: "territory"; territory: string };
};

export const DAYS = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];

/** ISO-8601 week of a date, e.g. "2026-W49". */
export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** Monday of an ISO week. */
export function weekStart(week: string) {
  const [y, w] = week.split("-W").map(Number);
  const jan4 = new Date(Date.UTC(y, 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1) + (w - 1) * 7);
  return monday;
}

export function shiftWeek(week: string, by: number) {
  const d = weekStart(week);
  d.setUTCDate(d.getUTCDate() + by * 7 + 3);
  return isoWeek(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function dayLabel(week: string, day: number) {
  const d = weekStart(week);
  d.setUTCDate(d.getUTCDate() + day - 1);
  return `${DAYS[day - 1]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

const MONTHS = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/** "7–13 dic" or "28 dic – 3 gen": the Monday-to-Sunday span of an ISO week. */
export function weekRangeLabel(week: string) {
  const a = weekStart(week);
  const b = weekStart(week);
  b.setUTCDate(b.getUTCDate() + 6);
  const ma = MONTHS[a.getUTCMonth()];
  const mb = MONTHS[b.getUTCMonth()];
  return ma === mb ? `${a.getUTCDate()}–${b.getUTCDate()} ${mb}` : `${a.getUTCDate()} ${ma} – ${b.getUTCDate()} ${mb}`;
}

/** A small deterministic random generator, so the same week always gets the same plan. */
function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Which week of the launch season the social week follows (1–8). */
export function defaultClubWeek(week: string) {
  const n = Number(week.split("-W")[1]) || 1;
  return ((n - 1) % 8) + 1;
}

export function planWeek(week: string, clubWeek = defaultClubWeek(week)): Slot[] {
  const rand = seeded(week);
  const cw = LAUNCH_SEASON.weeks.find((w) => w.n === clubWeek) ?? LAUNCH_SEASON.weeks[0];
  // Random keys drawn first, then a plain sort: identical on the server and in the browser.
  const territories = TERRITORIES.map((t) => ({ t, k: rand() })).sort((a, b) => a.k - b.k).map((x) => x.t);
  const formatKey = new Map(FORMATS.map((f) => [f.id, 0]));
  const used = new Map<FormatId, number>();
  const last: Record<Platform, FormatId | null> = { instagram: null, linkedin: null };
  const slots: Slot[] = [];
  let t = 0;

  for (let day = 1; day <= 7; day++) {
    const today: FormatId[] = [];
    for (const platform of ["instagram", "linkedin"] as Platform[]) {
      for (const f of FORMATS) if (!f.manual) formatKey.set(f.id, rand()); // manual formats draw nothing: the plan stays as it was
      // Instagram reels on Tuesday, Thursday and Saturday; carousels everywhere else.
      const reelDay = platform === "instagram" && (day === 2 || day === 4 || day === 6);
      const weekNo = Number(week.split("-W")[1]) || 0;
      const reel: FormatId | null = !reelDay ? null : day === 2 ? "ripeti-con-me" : day === 4 ? "pronuncia-trappola" : weekNo % 2 ? "ripeti-con-me" : "pronuncia-trappola";
      const options = reel ? [reel] : FORMATS.filter((f) => f.platforms.includes(platform) && f.kind !== "reel" && !f.manual)
        .map((f) => f.id)
        .filter((id) => id !== last[platform] && !today.includes(id) && (used.get(id) ?? 0) < 2);
      // prefer the least used formats, break ties at random
      options.sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || formatKey.get(a)! - formatKey.get(b)!);
      const format = options[0] ?? FORMATS[0].id;
      used.set(format, (used.get(format) ?? 0) + 1);
      last[platform] = format;
      today.push(format);
      // The club's week leads 4 posts of 21 (LinkedIn on Mon, Wed, Fri, Sun); the rest rotate across all territories.
      const followsWeek = platform === "linkedin" && day % 2 === 1;
      slots.push({
        id: `${week}-d${day}-${platform === "instagram" ? "ig" : "li"}`,
        week,
        day,
        platform,
        format,
        focus: followsWeek
          ? { kind: "week", topic: cw.topic, move: cw.moveEn, territory: cw.territory }
          : { kind: "territory", territory: territories[t++ % territories.length] },
      });
    }
  }
  addThirdPosts(week, slots, territories);
  return slots;
}

/** The third post of each day: an Instagram carousel on the least covered territory of the week. */
function addThirdPosts(week: string, slots: Slot[], territories: string[]) {
  const rand = seeded(`${week}-ig2`);
  const igCarousels = FORMATS.filter((f) => f.platforms.includes("instagram") && f.kind !== "reel" && !f.manual).map((f) => f.id);
  const used = new Map<FormatId, number>();
  const covered = new Map<string, number>(territories.map((t) => [t, 0]));
  for (const s of slots) {
    used.set(s.format, (used.get(s.format) ?? 0) + 1);
    covered.set(s.focus.territory, (covered.get(s.focus.territory) ?? 0) + 1);
  }
  let last: FormatId | null = null;
  for (let day = 1; day <= 7; day++) {
    const today = slots.filter((s) => s.day === day);
    const keys = new Map(igCarousels.map((id) => [id, rand()]));
    const format = igCarousels
      .filter((id) => id !== last && !today.some((s) => s.format === id))
      .sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || keys.get(a)! - keys.get(b)!)[0] ?? igCarousels[0];
    const tKeys = new Map(territories.map((t) => [t, rand()]));
    const territory = territories
      .filter((t) => !today.some((s) => s.focus.territory === t))
      .sort((a, b) => (covered.get(a) ?? 0) - (covered.get(b) ?? 0) || tKeys.get(a)! - tKeys.get(b)!)[0] ?? territories[0];
    used.set(format, (used.get(format) ?? 0) + 1);
    covered.set(territory, (covered.get(territory) ?? 0) + 1);
    last = format;
    const at = slots.indexOf(today[today.length - 1]) + 1;
    slots.splice(at, 0, { id: `${week}-d${day}-ig2`, week, day, platform: "instagram", format, focus: { kind: "territory", territory } });
  }
}
