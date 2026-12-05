import { NextResponse } from "next/server";
import { getSocialPost, saveSocialPost } from "@/lib/store";
import { errorResponse } from "@/lib/api";

/** Saves the rendered files of a post: { kind, urls, pdfUrl? }. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = await getSocialPost(id);
    if (!post) return NextResponse.json({ error: "Post non trovato" }, { status: 404 });
    const body = (await req.json()) as { kind?: string; urls?: string[]; pdfUrl?: string };
    if ((body.kind !== "images" && body.kind !== "video") || !Array.isArray(body.urls) || !body.urls.length) {
      return NextResponse.json({ error: "File non validi" }, { status: 400 });
    }
    const next = { ...post, media: { kind: body.kind as "images" | "video", urls: body.urls, pdfUrl: body.pdfUrl, at: new Date().toISOString() }, updatedAt: new Date().toISOString() };
    await saveSocialPost(next);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
