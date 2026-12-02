import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { whenLabel, type OpenTalk } from "@/data/sessions";
import { OpenTalkInput } from "@/lib/openTalkSchema";
import { deleteOpenTalk, listOpenTalks, saveOpenTalk } from "@/lib/store";
import { errorResponse } from "@/lib/api";

function refresh(id: string) {
  revalidatePath("/");
  revalidatePath("/livello");
  revalidatePath(`/open-talk/${id}`);
}

// Studio only (the middleware requires a session): edit or delete an Open Talk.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const list = await listOpenTalks();
    if (list === null) return NextResponse.json({ error: "Prima va creata la tabella: esegui supabase/migrations/005_open_talks.sql in Supabase." }, { status: 409 });
    const current = list.find((t) => t.id === id);
    if (!current) return NextResponse.json({ error: "Open Talk non trovata" }, { status: 404 });
    const parsed = OpenTalkInput.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi" }, { status: 400 });
    const d = parsed.data;
    const talk: OpenTalk = {
      ...current,
      ...d,
      phrases: d.phrases.filter((p) => p.en),
      questions: d.questions.filter(Boolean),
      id,
      when: whenLabel(d.date),
      updatedAt: new Date().toISOString(),
    };
    await saveOpenTalk(talk);
    refresh(id);
    return NextResponse.json(talk);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if ((await listOpenTalks()) === null) return NextResponse.json({ error: "Tabella non ancora creata." }, { status: 409 });
    await deleteOpenTalk(id);
    refresh(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
