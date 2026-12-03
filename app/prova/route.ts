import { NextResponse } from "next/server";
import { getWeekPack } from "@/lib/store";
import { TRIAL_WEEK } from "@/data/trialWeek";

// "Prova gratis una settimana": opens week 1 at the right level once it is reviewed in the Studio,
// otherwise the hand-written sample week, so the link never lands on a 404.
const SAMPLE = { B1: "s1-w3-b1", B2: "s1-w3-b2" } as const;

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const level = url.searchParams.get("livello") === "B2" ? "B2" : "B1";
  const pack = await getWeekPack(TRIAL_WEEK[level]).catch(() => undefined);
  const id = pack?.status === "reviewed" ? TRIAL_WEEK[level] : SAMPLE[level];
  return NextResponse.redirect(new URL(`/settimana/${id}`, url), 307);
}
