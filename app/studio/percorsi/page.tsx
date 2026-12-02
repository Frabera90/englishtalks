import Link from "next/link";
import { SEASONS, weekKey } from "@/data/curriculum";
import { listWeekPacks } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import type { WeekPack } from "@/lib/types";
import { OPEN_TALK_FLOW, OPEN_TOPICS } from "@/data/sessions";

export const dynamic = "force-dynamic";

const LEVELS = ["B1", "B2"] as const;

export default async function ProgrammePage() {
  let packs: WeekPack[] = [];
  let error: string | null = null;
  try {
    packs = await listWeekPacks();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  const byId = new Map(packs.map((p) => [p.id, p]));
  const launch = SEASONS.filter((s) => s.status === "launch");
  const total = launch.length * 8 * LEVELS.length;
  const ready = launch.flatMap((s) => s.weeks.flatMap((w) => LEVELS.map((l) => byId.get(weekKey(s.id, w.n, l))))).filter((p) => p?.status === "reviewed").length;

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Il programma" title={<>Tre stagioni, <em>otto settimane</em> l&apos;una.</>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni settimana ha un tema e una mossa di conversazione. Per ognuna, a ogni livello, lo Studio produce il pacchetto completo:
          audio, frasi, esercizi, domande, guida del tutor e schede dei ruoli.
        </p>
        <p className="mt-3 text-[14px] font-bold">Pronte per il lancio: {ready} di {total} settimane riviste.</p>
      </PageHeader>

      {error && (
        <p className="mb-8 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">
          Non riesco a leggere le settimane: {error}. Se usi Supabase, esegui la migrazione <code>003_week_packs.sql</code>.
        </p>
      )}

      {SEASONS.map((s, si) => (
        <section key={s.id} className="mt-12">
          <div className="mb-4 flex flex-wrap items-baseline gap-3">
            <h2 className="display text-[28px]">Stagione {si + 1} · {s.title}</h2>
            <span className="text-[14px] text-ink-2">{s.it}</span>
            <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] ${s.status === "launch" ? "bg-lime" : "bg-paper-2 text-muted"}`}>
              {s.status === "launch" ? "Lancio" : "In preparazione"}
            </span>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {s.weeks.map((w) => (
              <li key={w.n} className="flex flex-col rounded-2xl border border-line bg-card p-4">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Settimana {w.n} · {w.move}</p>
                <p className="mt-1 text-[11.5px] font-bold text-ink-2">{w.territory}</p>
                <p className="display mt-1 mb-4 text-[18px] leading-snug">{w.topic}</p>
                <div className="mt-auto flex gap-2">
                  {LEVELS.map((l) => {
                    const id = weekKey(s.id, w.n, l);
                    const p = byId.get(id);
                    const state = !p ? "Da creare" : p.status === "reviewed" ? "Rivista" : "Bozza";
                    const cls = !p ? "border-line-2 text-muted" : p.status === "reviewed" ? "border-ink bg-lime" : "border-ink bg-[#efecff]";
                    return (
                      <Link key={l} href={`/studio/percorsi/${id}`} className={`flex-1 rounded-xl border px-3 py-2 text-[12.5px] transition-transform hover:-translate-y-0.5 ${cls}`}>
                        <span className="whitespace-nowrap"><strong>{l}</strong> · {state}</span>
                      </Link>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="mt-14 border-t-2 border-ink pt-6">
        <h2 className="display text-[28px]">Open Talks</h2>
        <p className="mb-5 max-w-2xl text-[14.5px] text-ink-2">
          Una al mese, aperta a tutti dal B1, €10. La pagina pubblica di ogni serata ha le frasi e le domande per prepararsi; sotto c&apos;è la scaletta per il tutor, uguale per tutte.
        </p>
        <ul className="mb-8 grid gap-3 md:grid-cols-3">
          {OPEN_TOPICS.map((t) => (
            <li key={t.id} className="rounded-2xl border border-line bg-card p-4">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{t.when}</p>
              <p className="display mt-1 text-[18px] leading-snug">{t.title}</p>
              <p className="mt-2 text-[13px] text-ink-2">Riscaldamento: {t.warmUp}</p>
              <a href={`/open-talk/${t.id}`} target="_blank" className="mt-3 inline-block text-[13px] font-bold underline underline-offset-4">Pagina per i partecipanti ↗</a>
            </li>
          ))}
        </ul>
        <ol className="grid gap-3 md:grid-cols-5">
          {OPEN_TALK_FLOW.map((f) => (
            <li key={f.minute} className="rounded-2xl bg-paper-2 p-4">
              <p className="text-[12px] font-extrabold text-muted">{f.minute}</p>
              <p className="mt-1 font-bold">{f.title}</p>
              <p className="mt-1 text-[13px] leading-snug text-ink-2">{f.instructions}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
