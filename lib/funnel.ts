import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { isSupabaseConfigured, supabase } from "./storage/supabase";

/** Funnel counters (12 Dec 2026): anonymous, one row per step a visitor reaches.
 *  Supabase table `funnel_events` (migration 007); locally data/funnel.json. Never blocks the site. */
export const FUNNEL_STEPS = ["visit", "test_start", "test_done", "lead", "booked"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];
export const FUNNEL_LABELS: Record<FunnelStep, string> = {
  visit: "Visite alla home",
  test_start: "Test iniziati",
  test_done: "Risultati visti",
  lead: "Email lasciate",
  booked: "Prime serate prenotate",
};

type Row = { step: FunnelStep; source: string | null; session: string | null; created_at: string };
const LOCAL = path.join(process.cwd(), "data", "funnel.json");

export async function recordFunnel(step: FunnelStep, source?: string | null, session?: string | null) {
  const row: Row = { step, source: source || null, session: session || null, created_at: new Date().toISOString() };
  try {
    if (isSupabaseConfigured()) {
      const { error } = await supabase().from("funnel_events").insert({ step, source: row.source, session: row.session });
      if (error) console.error("funnel insert failed", error.message);
      return;
    }
    const rows: Row[] = JSON.parse(await fs.readFile(LOCAL, "utf8").catch(() => "[]"));
    rows.push(row);
    await fs.writeFile(LOCAL, JSON.stringify(rows));
  } catch (err) {
    console.error("funnel insert failed", err);
  }
}

/** Distinct visitors per step since `days` ago (a visitor counts once per step), split by source. */
export async function funnelCounts(days: number) {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  let rows: Row[] = [];
  try {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase().from("funnel_events").select("step,source,session,created_at").gte("created_at", since).limit(20000);
      if (error) return { ok: false as const, error: error.message };
      rows = (data ?? []) as Row[];
    } else {
      rows = (JSON.parse(await fs.readFile(LOCAL, "utf8").catch(() => "[]")) as Row[]).filter((r) => r.created_at >= since);
    }
  } catch (err) {
    return { ok: false as const, error: String(err) };
  }
  const seen = new Set<string>();
  const total: Record<FunnelStep, number> = { visit: 0, test_start: 0, test_done: 0, lead: 0, booked: 0 };
  const bySource: Record<string, Record<FunnelStep, number>> = {};
  for (const r of rows) {
    const key = `${r.step}|${r.session ?? r.created_at}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total[r.step]++;
    const s = r.source || "diretto";
    (bySource[s] ||= { visit: 0, test_start: 0, test_done: 0, lead: 0, booked: 0 })[r.step]++;
  }
  return { ok: true as const, total, bySource };
}
