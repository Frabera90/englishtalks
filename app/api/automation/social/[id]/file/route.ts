import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { MEDIA_DIR } from "@/lib/engine/tts";
import { isSupabaseConfigured } from "@/lib/storage/supabase";

/** Local development only: stands in for Supabase's signed upload URL. */
export async function PUT(req: Request) {
  if (isSupabaseConfigured()) return NextResponse.json({ error: "Non disponibile" }, { status: 404 });
  const name = new URL(req.url).searchParams.get("name") ?? "";
  if (!/^[\w.-]+\.(jpg|pdf|mp4)$/.test(name)) return NextResponse.json({ error: "Nome non valido" }, { status: 400 });
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, name), Buffer.from(await req.arrayBuffer()));
  return NextResponse.json({ ok: true });
}
