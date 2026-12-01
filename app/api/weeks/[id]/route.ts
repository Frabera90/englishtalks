import { NextResponse } from "next/server";
import { z } from "zod";
import { updateWeekPack } from "@/lib/store";
import { errorResponse } from "@/lib/api";

const Body = z.union([
  z.object({ status: z.enum(["draft", "reviewed"]) }),
  z.object({ recapId: z.string(), recapStatus: z.enum(["draft", "approved"]) }),
  z.object({ recapId: z.string(), remove: z.literal(true) }),
]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
    const body = parsed.data;
    const pack = await updateWeekPack(id, (p) => {
      if ("status" in body) p.status = body.status;
      else if ("remove" in body) p.recaps = p.recaps.filter((r) => r.id !== body.recapId);
      else {
        const r = p.recaps.find((x) => x.id === body.recapId);
        if (r) r.status = body.recapStatus;
      }
    });
    return NextResponse.json(pack);
  } catch (err) {
    return errorResponse(err);
  }
}
