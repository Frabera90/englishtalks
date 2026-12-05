import type { SocialPost } from "./types";
import { weekStart } from "./plan";
import { isReel } from "./formats";

// Autopilot rules shared by the server and the Studio: when each post goes out, and which posts may go.
// Times are Rome time; the scheduled runner (GitHub Actions) passes at about 08:40, 12:40 and 18:40.

export type AutopilotMode = "off" | "approved" | "auto";

export const AUTOPILOT_MODES: Record<AutopilotMode, string> = {
  off: "Spento: nessuno scrive o pubblica da solo",
  approved: "Scrive da solo la settimana dopo, pubblica solo i post che approvate",
  auto: "Scrive e pubblica da solo; i post con avvisi aspettano la vostra approvazione",
};

/** Slot of a post from its id: "ig" (morning), "li" (lunch), "ig2" (evening). */
export function slotOf(post: Pick<SocialPost, "id" | "platform">): "ig" | "li" | "ig2" {
  if (post.id.endsWith("-ig2")) return "ig2";
  return post.platform === "linkedin" ? "li" : "ig";
}

export const SLOT_TIME = { ig: "08:30", li: "12:30", ig2: "18:30" } as const;

/** Converts a Rome wall-clock time ("2026-12-17T19:00") to the real instant. */
export function romeInstant(local: string) {
  const [d, t = "00:00"] = local.split("T");
  const [y, mo, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date(guess)).reduce<Record<string, string>>((a, p) => ((a[p.type] = p.value), a), {});
  const asRome = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (asRome - guess));
}

/** When a post is due to go out. */
export function publishAt(post: Pick<SocialPost, "id" | "platform" | "week" | "day">) {
  const d = weekStart(post.week);
  d.setUTCDate(d.getUTCDate() + post.day - 1);
  const ymd = d.toISOString().slice(0, 10);
  return romeInstant(`${ymd}T${SLOT_TIME[slotOf(post)]}`);
}

/** A post that is this late is skipped rather than published out of its day. */
export const MAX_LATE_HOURS = 30;

/** Why a post may not go out by itself (null = it may). */
export function blockedReason(post: SocialPost, mode: AutopilotMode): string | null {
  if (post.isSample) return "esempio";
  if (post.status === "published" || post.published) return "già pubblicato";
  if (mode === "off") return "pilota automatico spento";
  if (isReel(post.format) && !post.voice) return "reel senza voce";
  if (post.status === "approved") return null;
  if (mode === "approved") return "da approvare";
  if (post.qc?.length) return "ha degli avvisi: serve la vostra approvazione";
  return null;
}
