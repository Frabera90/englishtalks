import { NextResponse } from "next/server";
import { deleteSocialPost, getSocialPost, saveSocialPost } from "@/lib/store";
import { parseContent, qcPost } from "@/lib/engine/social";
import { FORMATS } from "@/lib/social/formats";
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

/** Save a hand-written post into a slot of the plan (creates it or replaces it, format included).
 *  Same limits as the engine; the recorded voice and rendered files of a replaced post are dropped.
 *  `voiceFrom`: id of an existing reel whose recorded voice is reused, only if format and content are identical
 *  (a reel published again in a later week without spending voice credits). */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const m = /^(\d{4}-W\d{2})-d([1-7])-(ig|li|ig2)$/.exec(id);
    if (!m) return NextResponse.json({ error: "Id non valido (es. 2026-W50-d1-ig2)" }, { status: 400 });
    const body = (await req.json()) as { format?: string; hook?: string; caption?: string; content?: unknown; status?: string; voiceFrom?: string };
    const format = FORMATS.find((f) => f.id === body.format);
    if (!format) return NextResponse.json({ error: "Formato sconosciuto" }, { status: 400 });
    const platform = m[3] === "li" ? "linkedin" : "instagram";
    if (!format.platforms.includes(platform)) return NextResponse.json({ error: `${format.name} non va su ${platform}` }, { status: 400 });
    if ((format.kind === "reel") !== (m[3] === "ig" && ["2", "4", "6"].includes(m[2]))) return NextResponse.json({ error: "I reel vanno solo negli slot Instagram di martedì, giovedì e sabato" }, { status: 400 });
    if (!body.hook?.trim() || !body.caption?.trim()) return NextResponse.json({ error: "Servono hook e didascalia" }, { status: 400 });
    const old = await getSocialPost(id);
    const post = {
      id,
      week: m[1],
      day: Number(m[2]),
      platform,
      format: format.id,
      content: parseContent(format.id, body.content),
      hook: body.hook.trim(),
      caption: body.caption.trim(),
      status: body.status === "approved" ? "approved" : "draft",
      ...(old?.published ? { published: old.published } : {}),
      updatedAt: new Date().toISOString(),
    } as SocialPost;
    if (body.voiceFrom) {
      const src = await getSocialPost(body.voiceFrom);
      if (!src?.voice) return NextResponse.json({ error: "Il reel da cui copiare la voce non ha una voce registrata" }, { status: 400 });
      if (src.format !== post.format || stable(src.content) !== stable(post.content))
        return NextResponse.json({ error: "Per riusare la voce, formato e testo del reel devono essere identici" }, { status: 400 });
      post.voice = src.voice;
    }
    post.qc = qcPost(post);
    await saveSocialPost(post);
    return NextResponse.json(post);
  } catch (err) {
    return errorResponse(err);
  }
}

/** JSON with object keys sorted, so two contents compare equal whatever their key order. */
function stable(v: unknown): string {
  return JSON.stringify(v, (_k, x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : x,
  );
}
