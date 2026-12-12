import { NextResponse } from "next/server";
import { z } from "zod";
import { recordFunnel } from "@/lib/funnel";

const Body = z.object({
  step: z.enum(["visit", "test_start", "test_done"]), // lead and booked are recorded by the server
  source: z.string().regex(/^[a-z0-9_-]{1,40}$/).optional(),
  session: z.string().regex(/^[a-z0-9]{8,40}$/).optional(),
});

/** Public: anonymous funnel step from the browser (no personal data). Always answers 204. */
export async function POST(req: Request) {
  try {
    const parsed = Body.safeParse(await req.json());
    if (parsed.success && !/bot|crawler|spider|preview/i.test(req.headers.get("user-agent") ?? "")) {
      await recordFunnel(parsed.data.step, parsed.data.source, parsed.data.session);
    }
  } catch {}
  return new NextResponse(null, { status: 204 });
}
