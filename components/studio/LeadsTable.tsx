"use client";
import { useState } from "react";
import Link from "next/link";
import type { Lead, LeadProgress } from "@/lib/types";

// Seat requests with what happened next: contacted, paid, attended, wants to book the next session (field wantsClub).
// These ticks feed the weekly scoreboard (docs/validazione/scoreboard.md).

const TICKS: { key: "contacted" | "paid" | "attended"; label: string }[] = [
  { key: "contacted", label: "Contattato" },
  { key: "paid", label: "Pagato" },
  { key: "attended", label: "Presente" },
];

function fmt(iso: string) {
  return new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function LeadsTable({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  async function patch(id: string, body: Record<string, unknown>) {
    setError(null);
    const res = await fetch(`/api/leads/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || "Non sono riuscito a salvare.");
    setLeads((list) => list.map((l) => (l.id === id ? (data as Lead) : l)));
  }

  // Counters per session, the numbers the scoreboard asks for.
  const groups = new Map<string, { title: string; n: number; contacted: number; paid: number; attended: number; si: number }>();
  for (const l of leads) {
    const key = l.sessionId ?? "—";
    const g = groups.get(key) ?? { title: l.sessionTitle ?? "—", n: 0, contacted: 0, paid: 0, attended: 0, si: 0 };
    const p: LeadProgress = l.progress ?? {};
    g.n++;
    if (p.contacted) g.contacted++;
    if (p.paid) g.paid++;
    if (p.attended) g.attended++;
    if (p.wantsClub === "si") g.si++;
    groups.set(key, g);
  }

  return (
    <div>
      {groups.size > 0 && (
        <div className="mb-8 overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[12px] text-muted">
              <tr className="border-b border-line">
                <th className="px-5 py-3 font-bold">Sessione</th><th className="px-3 py-3 font-bold">Richieste</th><th className="px-3 py-3 font-bold">Contattati</th>
                <th className="px-3 py-3 font-bold">Pagati</th><th className="px-3 py-3 font-bold">Presenti</th><th className="px-3 py-3 font-bold">«Prenoto la prossima»</th>
              </tr>
            </thead>
            <tbody>
              {[...groups.entries()].map(([k, g]) => (
                <tr key={k} className="border-b border-line last:border-0 tabular-nums">
                  <td className="px-5 py-3 font-semibold">{g.title}</td><td className="px-3 py-3">{g.n}</td><td className="px-3 py-3">{g.contacted}</td>
                  <td className="px-3 py-3">{g.paid}</td><td className="px-3 py-3">{g.attended}</td><td className="px-3 py-3">{g.si}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && <p className="mb-4 rounded-xl bg-bad-soft px-4 py-3 text-[14px]" role="alert">{error}</p>}

      <ul className="space-y-3">
        {leads.map((l) => {
          const p = l.progress ?? {};
          return (
            <li key={l.id} className="rounded-2xl border border-line bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{l.name ?? l.email} <span className="font-normal text-muted">· {l.level ?? "livello ?"}</span></p>
                  <p className="text-[13px]"><a href={`mailto:${l.email}`} className="link-lime">{l.email}</a> <span className="text-muted">· {fmt(l.createdAt)}</span></p>
                  <p className="text-[13px] text-ink-2">{l.sessionTitle}</p>
                  {l.note && <p className="mt-1 text-[12.5px] text-muted">{l.note}</p>}
                </div>
                <Link href={`/studio/percorso?lead=${l.id}`} className="btn btn-ghost">Prepara un messaggio</Link>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {TICKS.map((t) => (
                  <button key={t.key} type="button" onClick={() => patch(l.id, { [t.key]: !p[t.key] })} aria-pressed={Boolean(p[t.key])}
                    className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition-colors ${p[t.key] ? "border-ink bg-lime" : "border-line-2 hover:border-ink"}`}
                    title={p[t.key] ? `Dal ${fmt(p[t.key] as string)}` : undefined}>
                    {p[t.key] ? "✓ " : ""}{t.label}
                  </button>
                ))}
                <label className="ml-1 flex items-center gap-2 text-[13px]">
                  Prossima?
                  <select value={p.wantsClub ?? ""} onChange={(e) => patch(l.id, { wantsClub: e.target.value })} className="rounded-lg border border-line-2 bg-paper px-2 py-1 text-[13px]">
                    <option value="">—</option><option value="si">Sì</option><option value="forse">Forse</option><option value="no">No</option>
                  </select>
                </label>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
