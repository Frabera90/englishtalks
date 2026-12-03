import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { whenLabel, type OpenTalk } from "@/data/sessions";
import { OpenTalkInput } from "@/lib/openTalkSchema";
import { listOpenTalks, saveOpenTalk } from "@/lib/store";
import { errorResponse } from "@/lib/api";

// Studio only (the middleware requires a session): create an Open Talk.
export async function POST(req: Request) {
  try {
    const parsed = OpenTalkInput.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi" }, { status: 400 });
    const existing = await listOpenTalks();
    if (existing === null) return NextResponse.json({ error: "Prima va creata la tabella: esegui supabase/migrations/005_open_talks.sql in Supabase." }, { status: 409 });
    const d = parsed.data;
    const talk: OpenTalk = {
      ...d,
      phrases: d.phrases.filter((p) => p.en),
      questions: d.questions.filter(Boolean),
      id: `ot-${d.date.slice(0, 10)}-${Math.random().toString(36).slice(2, 6)}`,
      when: whenLabel(d.date),
      updatedAt: new Date().toISOString(),
    };
    await saveOpenTalk(talk);
    revalidatePath("/");
    revalidatePath("/livello");
    return NextResponse.json(talk);
  } catch (err) {
    return errorResponse(err);
  }
}
