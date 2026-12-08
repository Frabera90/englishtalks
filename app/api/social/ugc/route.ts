import { NextResponse } from "next/server";
import { UGC_POSTS } from "@/data/ugcPosts";
import { getSocialPost, saveSocialPost } from "@/lib/store";
import { parseContent } from "@/lib/engine/social";
import type { SocialPost } from "@/lib/social/types";
import { errorResponse } from "@/lib/api";

/** Studio: puts the "Ti suona familiare?" posts into their slots, as drafts. Never overwrites a post. */
export async function POST() {
  try {
    const added: string[] = [];
    const skipped: string[] = [];
    for (const u of UGC_POSTS) {
      if (await getSocialPost(u.slot)) { skipped.push(u.slot); continue; }
      const m = u.slot.match(/^(\d{4}-W\d{2})-d(\d)-ig2$/);
      if (!m) throw new Error(`Slot non valido: ${u.slot}`);
      const post = {
        id: u.slot, week: m[1], day: Number(m[2]), platform: "instagram", format: "ti-suona-familiare",
        content: parseContent("ti-suona-familiare", u.content), hook: u.hook, caption: u.caption,
        status: "draft", updatedAt: new Date().toISOString(),
      } as SocialPost;
      await saveSocialPost(post);
      added.push(u.slot);
    }
    return NextResponse.json({ added, skipped });
  } catch (err) {
    return errorResponse(err);
  }
}
