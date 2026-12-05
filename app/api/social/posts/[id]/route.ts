import { NextResponse } from "next/server";
import { deleteSocialPost, getSocialPost, saveSocialPost } from "@/lib/store";
import { qcPost } from "@/lib/engine/social";
import { errorResponse } from "@/lib/api";
import type { SocialPost } from "@/lib/social/types";

/** Edit a post (hook, caption, content, status). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = await getSocialPost(id);
    if (!post) return NextResponse.json({ error: "Post non trovato" }, { status: 404 });
    const body = (await req.json()) as Partial<Pick<SocialPost, "hook" | "caption" | "status">> & { content?: unknown };
    const next = { ...post } as SocialPost;
    if (typeof body.hook === "string") next.hook = body.hook;
    if (typeof body.caption === "string") next.caption = body.caption;
    if (body.content && typeof body.content === "object") {
      (next as { content: unknown }).content = body.content;
      delete next.voice; // the recorded voice no longer matches the text
    }
    // Changed text means the rendered files no longer match.
    if (typeof body.hook === "string" || typeof body.caption === "string" || body.content) delete next.media;
    if (body.status === "draft" || body.status === "approved" || body.status === "published") next.status = body.status;
    next.updatedAt = new Date().toISOString();
    next.qc = qcPost(next);
    await saveSocialPost(next);
    return NextResponse.json(next);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteSocialPost(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
