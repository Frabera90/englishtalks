import { NextResponse } from "next/server";
import { z } from "zod";
import { updateLead } from "@/lib/store";
import { errorResponse } from "@/lib/api";

// Studio only (the middleware requires a session; only POST /api/leads is public).
// Ticks what happened after a request: contacted, paid, attended, wants the club.
const Body = z.object({
  contacted: z.boolean().optional(),
  paid: z.boolean().optional(),
  attended: z.boolean().optional(),
  wantsClub: z.enum(["si", "forse", "no", ""]).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Dati non validi" }, { status: 400 });
    const b = parsed.data;
    const now = new Date().toISOString();
    const lead = await updateLead(id, (l) => {
      const p = (l.progress ??= {});
      for (const k of ["contacted", "paid", "attended"] as const) {
        if (b[k] === true) p[k] ??= now;
        if (b[k] === false) delete p[k];
      }
      if (b.wantsClub !== undefined) {
        if (b.wantsClub) p.wantsClub = b.wantsClub;
        else delete p.wantsClub;
      }
    });
    return NextResponse.json(lead);
  } catch (err) {
    return errorResponse(err);
  }
}
