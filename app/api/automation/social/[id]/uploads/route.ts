import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/storage/supabase";
import { errorResponse } from "@/lib/api";

const TYPES: Record<string, string> = { jpg: "image/jpeg", pdf: "application/pdf", mp4: "video/mp4" };

/** Where the runner uploads the rendered files: signed upload URLs in the public "media" bucket. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { files } = (await req.json()) as { files?: string[] };
    if (!Array.isArray(files) || !files.length || files.length > 12) return NextResponse.json({ error: "Elenco file non valido" }, { status: 400 });
    const stamp = Date.now();
    const out = [];
    for (const name of files) {
      const ext = name.split(".").pop() ?? "";
      if (!/^[\w-]+\.(jpg|pdf|mp4)$/.test(name)) return NextResponse.json({ error: `Nome file non valido: ${name}` }, { status: 400 });
      const path = `social/${id}-${stamp}-${name}`;
      if (isSupabaseConfigured()) {
        const { data, error } = await supabase().storage.from("media").createSignedUploadUrl(path);
        if (error || !data) throw new Error(`Upload: ${error?.message ?? "nessun indirizzo"}`);
        out.push({ name, contentType: TYPES[ext], uploadUrl: data.signedUrl, publicUrl: supabase().storage.from("media").getPublicUrl(path).data.publicUrl });
      } else {
        const file = path.replace("/", "-");
        const origin = new URL(req.url).origin;
        out.push({ name, contentType: TYPES[ext], uploadUrl: `${origin}/api/automation/social/${id}/file?name=${file}`, publicUrl: `${origin}/api/media/${file}` });
      }
    }
    return NextResponse.json({ files: out });
  } catch (err) {
    return errorResponse(err);
  }
}
