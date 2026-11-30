import { NextResponse } from "next/server";
import { z } from "zod";
import { suggestTopics } from "@/lib/engine/pipeline";
import { AREAS } from "@/lib/types";
import { errorResponse } from "@/lib/api";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const parsed = z.object({ area: z.enum(AREAS) }).safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Area non valida" }, { status: 400 });
    return NextResponse.json({ ideas: await suggestTopics(parsed.data.area) });
  } catch (err) {
    return errorResponse(err);
  }
}
