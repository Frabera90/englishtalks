import "server-only";
import { listSocialPosts, saveSocialPost } from "@/lib/store";
import { formatById, isReel } from "./formats";
import { isoWeek, planWeek, shiftWeek } from "./plan";
import { blockedReason, MAX_LATE_HOURS, publishAt, type AutopilotMode } from "./autopilot";
import type { SocialPost } from "./types";
import { instagramFinishReel, instagramPublishImages, instagramReady, instagramStartReel } from "@/lib/publish/instagram";
import { linkedinPublishDocument, linkedinReady } from "@/lib/publish/linkedin";

// What the scheduled runner should do now, and the publishing itself.
// The runner (scripts/autopilot.mjs, GitHub Actions) renders the files in a real browser;
// this side decides, stores and talks to Instagram and LinkedIn.

export function autopilotMode(): AutopilotMode {
  const v = process.env.SOCIAL_AUTOPILOT?.trim().toLowerCase();
  return v === "approved" || v === "auto" ? v : "off";
}

export const platformReady = (p: SocialPost["platform"]) => (p === "instagram" ? instagramReady() : linkedinReady());

/** Posts to write in this run: the missing slots of this week (still to come) and of next week. */
export async function slotsToWrite(now = new Date(), limit = 8) {
  const out: { week: string; slotId: string }[] = [];
  for (const week of [isoWeek(now), shiftWeek(isoWeek(now), 1)]) {
    const have = new Set((await listSocialPosts(week)).map((p) => p.id));
    for (const s of planWeek(week)) {
      if (have.has(s.id)) continue;
      if (publishAt({ id: s.id, platform: s.platform, week: s.week, day: s.day }) <= now) continue;
      out.push({ week, slotId: s.id });
    }
  }
  return out.slice(0, limit);
}

export type Due = { id: string; platform: SocialPost["platform"]; kind: "images" | "video"; render: boolean; publish: boolean; reason?: string };

/** Posts whose time has come. Without the platform's keys the files are still prepared once (a dry run). */
export async function duePosts(now = new Date()) {
  const mode = autopilotMode();
  const weeks = [shiftWeek(isoWeek(now), -1), isoWeek(now)];
  const posts = (await Promise.all(weeks.map((w) => listSocialPosts(w)))).flat();
  const due: Due[] = [];
  const skipped: { id: string; reason: string }[] = [];
  for (const p of posts) {
    const at = publishAt(p).getTime();
    if (at > now.getTime() || p.published) continue;
    const late = (now.getTime() - at) / 3_600_000;
    const reason = blockedReason(p, mode) ?? (late > MAX_LATE_HOURS ? "troppo in ritardo" : null);
    if (reason) { skipped.push({ id: p.id, reason }); continue; }
    const ready = platformReady(p.platform);
    const kind = isReel(p.format) ? "video" : "images";
    if (!ready && p.media) continue; // dry run already done
    due.push({ id: p.id, platform: p.platform, kind, render: !p.media, publish: ready });
  }
  return { mode, due, skipped };
}

/** Publishes a post whose files are ready. Reels may need a second call once Instagram has processed them. */
export async function publishPost(post: SocialPost): Promise<{ state: "published" | "pending" | "dry-run"; post: SocialPost }> {
  if (!post.media) throw new Error("Mancano i file del post");
  const save = async (patch: Partial<SocialPost>) => {
    const next = { ...post, ...patch, updatedAt: new Date().toISOString() } as SocialPost;
    await saveSocialPost(next);
    return next;
  };
  if (!platformReady(post.platform)) return { state: "dry-run", post };
  try {
    let done: { remoteId: string; url?: string };
    if (post.platform === "linkedin") {
      if (!post.media.pdfUrl) throw new Error("Manca il PDF per LinkedIn");
      done = await linkedinPublishDocument(post.media.pdfUrl, post.hook.replace(/\*/g, ""), post.caption);
    } else if (post.media.kind === "video") {
      const containerId = post.pending?.containerId ?? (await instagramStartReel(post.media.urls[0], post.caption));
      const r = await instagramFinishReel(containerId).catch((e) => {
        // A fresh container may not answer yet: wait for the next call.
        if (!post.pending) return { state: "pending" as const };
        throw e;
      });
      if (r.state === "pending") {
        return { state: "pending", post: await save({ pending: post.pending ?? { containerId, since: new Date().toISOString() }, publishError: undefined }) };
      }
      done = r;
    } else {
      done = await instagramPublishImages(post.media.urls, post.caption, Boolean(formatById(post.format)?.aiImages));
    }
    const next = await save({ status: "published", published: { at: new Date().toISOString(), ...done }, pending: undefined, publishError: undefined });
    return { state: "published", post: next };
  } catch (e) {
    await save({ publishError: e instanceof Error ? e.message : String(e), pending: undefined });
    throw e;
  }
}
