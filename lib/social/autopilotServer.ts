import "server-only";
import { getSocialPost, listSocialPosts, saveSocialPost } from "@/lib/store";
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

export type Due = { id: string; platform: SocialPost["platform"]; kind: "images" | "video"; render: boolean; publish: boolean; ahead?: boolean; reason?: string };

/** GitHub's scheduled runs can start hours late, so the runner prepares the files this far ahead. */
export const RENDER_AHEAD_HOURS = 40;

/**
 * Posts whose time has come, plus (with aheadHours) approved posts coming soon that still need their files.
 * Without the platform's keys the files are still prepared once (a dry run).
 */
export async function duePosts(now = new Date(), aheadHours = 0) {
  const mode = autopilotMode();
  const weeks = [shiftWeek(isoWeek(now), -1), isoWeek(now), shiftWeek(isoWeek(now), 1)];
  const posts = (await Promise.all(weeks.map((w) => listSocialPosts(w)))).flat();
  const due: Due[] = [];
  const skipped: { id: string; reason: string }[] = [];
  const horizon = now.getTime() + aheadHours * 3_600_000;
  for (const p of posts.sort((a, b) => publishAt(a).getTime() - publishAt(b).getTime())) {
    const at = publishAt(p).getTime();
    if (at > horizon || p.published) continue;
    const kind = isReel(p.format) ? "video" : "images";
    if (at > now.getTime()) {
      // Coming soon: only prepare the files of posts that may go out by themselves.
      if (!p.media && !blockedReason(p, mode) && platformReady(p.platform)) due.push({ id: p.id, platform: p.platform, kind, render: true, publish: false, ahead: true });
      continue;
    }
    const late = (now.getTime() - at) / 3_600_000;
    const reason = blockedReason(p, mode) ?? (late > MAX_LATE_HOURS ? "troppo in ritardo" : null);
    if (reason) { skipped.push({ id: p.id, reason }); continue; }
    const ready = platformReady(p.platform);
    if (!ready && p.media) continue; // dry run already done
    due.push({ id: p.id, platform: p.platform, kind, render: !p.media, publish: ready });
  }
  return { mode, due, skipped };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** How early a cron run may publish a post (see publishDue). */
export const EARLY_MINUTES = 30;

/**
 * The publishing side of the autopilot, run by Vercel Cron at the slot times: publishes the posts that are due
 * and whose files are ready (the GitHub runner prepares them ahead). Reels are polled until Instagram has processed them.
 */
export async function publishDue(now = new Date(), budgetMs = 240_000) {
  const start = Date.now();
  // Vercel Cron on Hobby fires anywhere in the scheduled hour (vercel.json: 07:00, 14:00, 17:00 UTC = 08–09, 15–16, 18–19
  // in Rome in winter), so a post may go out up to EARLY_MINUTES before its time rather than waiting for the next run.
  const { mode, due, skipped } = await duePosts(new Date(now.getTime() + EARLY_MINUTES * 60_000));
  const log: string[] = [];
  for (const d of due) {
    if (!d.publish) continue; // platform not connected
    if (d.render) { log.push(`${d.id}: file non ancora pronti`); continue; }
    try {
      let post = await getSocialPost(d.id);
      if (!post || post.published || blockedReason(post, mode)) continue;
      let r = await publishPost(post);
      while (r.state === "pending" && Date.now() - start < budgetMs) {
        await sleep(15_000);
        post = (await getSocialPost(d.id)) ?? post;
        r = await publishPost(post);
      }
      log.push(`${d.id}: ${r.state === "published" ? `pubblicato ${r.post.published?.url ?? ""}`.trim() : r.state === "pending" ? "in elaborazione (riprovo al prossimo giro)" : r.state}`);
    } catch (e) {
      log.push(`${d.id}: errore ${e instanceof Error ? e.message : String(e)}`);
    }
    if (Date.now() - start > budgetMs) break;
  }
  return { mode, log, skipped: skipped.length };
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

/**
 * GitHub's own schedule is unreliable (on 9 Dec 2026 no scheduled run for 17 hours), so every Vercel Cron run
 * also starts the GitHub job that prepares the files (workflow_dispatch). Needs GITHUB_DISPATCH_TOKEN on Vercel:
 * a fine-grained token limited to this repository with "Actions: read and write".
 */
export async function startRenderJob(): Promise<string> {
  const token = process.env.GITHUB_DISPATCH_TOKEN?.trim();
  if (!token) return "preparazione file: GITHUB_DISPATCH_TOKEN mancante";
  const repo = process.env.GITHUB_REPOSITORY?.trim() || "Frabera90/englishtalks";
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/social-autopilot.yml/dispatches`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "content-type": "application/json" },
      body: JSON.stringify({ ref: "main" }),
    });
    return res.ok ? "preparazione file avviata su GitHub" : `preparazione file non avviata (${res.status}) ${(await res.text()).slice(0, 120)}`;
  } catch (e) {
    return `preparazione file non avviata: ${e instanceof Error ? e.message : String(e)}`;
  }
}

/** Approved posts going out in the next hours that still have no files: shown in the Studio as a warning. */
export async function postsWithoutFiles(hours = 30, now = new Date()) {
  const { due } = await duePosts(now, hours);
  return due.filter((d) => d.render && (d.publish || d.ahead)).map((d) => d.id);
}

/** Whether Vercel Cron can start the GitHub job (the token itself is never shown). */
export const renderJobReady = () => Boolean(process.env.GITHUB_DISPATCH_TOKEN?.trim());
