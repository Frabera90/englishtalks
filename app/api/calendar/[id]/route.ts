import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteCalendarItem, updateCalendarItem } from "@/lib/store";
import { errorResponse } from "@/lib/api";

const Body = z.object({
  status: z.enum(["draft", "scheduled", "blocked"]).optional(),
  publishAt: z.iso.datetime().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Modifica non valida" }, { status: 400 });
    return NextResponse.json(await updateCalendarItem((await params).id, parsed.data));
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await deleteCalendarItem((await params).id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
