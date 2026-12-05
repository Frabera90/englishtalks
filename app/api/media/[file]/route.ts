import { promises as fs } from "fs";
import path from "path";
import { MEDIA_DIR } from "@/lib/engine/tts";

// Local development only: in production the files live in Supabase storage.
const TYPES: Record<string, string> = { mp3: "audio/mpeg", jpg: "image/jpeg", png: "image/png", pdf: "application/pdf", mp4: "video/mp4" };

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = TYPES[file.split(".").pop() ?? ""];
  if (!/^[\w.-]+$/.test(file) || !type) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(MEDIA_DIR, file));
    return new Response(new Uint8Array(data), { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
