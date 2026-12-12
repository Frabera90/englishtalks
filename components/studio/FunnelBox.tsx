import { FUNNEL_LABELS, FUNNEL_STEPS, funnelCounts } from "@/lib/funnel";

const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");

/** Funnel of the last 7 and 30 days: anonymous step counts, the share that goes on, and the split by channel. */
export async function FunnelBox() {
  const [week, month] = await Promise.all([funnelCounts(7), funnelCounts(30)]);
  if (!week.ok || !month.ok) {
    return (
      <section className="mb-12 rounded-2xl border border-line bg-card p-6 text-[14px]">
        <h2 className="eyebrow mb-2">Funnel</h2>
        <p className="text-ink-2">Il conteggio non è ancora attivo: in Supabase → SQL editor eseguite il file <code>supabase/migrations/007_funnel_events.sql</code>. Da quel momento ogni passaggio viene contato (in forma anonima).</p>
      </section>
    );
  }
  const sources = Object.entries(month.bySource).sort((a, b) => b[1].visit + b[1].test_start - (a[1].visit + a[1].test_start));
  return (
    <section className="mb-12">
      <h2 className="eyebrow mb-2">Funnel</h2>
      <p className="mb-4 max-w-2xl text-[14px] text-ink-2">Quante persone arrivano a ogni passaggio (anonime, una volta per visita) e quante vanno avanti rispetto al passaggio prima.</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full text-[14px]">
          <thead className="text-left text-[12px] uppercase tracking-[0.06em] text-muted">
            <tr><th className="px-5 py-3">Passaggio</th><th className="px-5 py-3 text-right">7 giorni</th><th className="px-5 py-3 text-right">vanno avanti</th><th className="px-5 py-3 text-right">30 giorni</th><th className="px-5 py-3 text-right">vanno avanti</th></tr>
          </thead>
          <tbody>
            {FUNNEL_STEPS.map((s, i) => {
              const prev = i > 0 ? FUNNEL_STEPS[i - 1] : null;
              return (
                <tr key={s} className="border-t border-line">
                  <td className="px-5 py-3 font-semibold">{FUNNEL_LABELS[s]}</td>
                  <td className="px-5 py-3 text-right font-bold">{week.total[s]}</td>
                  <td className="px-5 py-3 text-right text-ink-2">{prev ? pct(week.total[s], week.total[prev]) : ""}</td>
                  <td className="px-5 py-3 text-right font-bold">{month.total[s]}</td>
                  <td className="px-5 py-3 text-right text-ink-2">{prev ? pct(month.total[s], month.total[prev]) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sources.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-[14px]">
            <thead className="text-left text-[12px] uppercase tracking-[0.06em] text-muted">
              <tr><th className="px-5 py-3">Da dove (30 giorni)</th>{FUNNEL_STEPS.map((s) => <th key={s} className="px-5 py-3 text-right">{FUNNEL_LABELS[s].split(" ")[0]}</th>)}</tr>
            </thead>
            <tbody>
              {sources.map(([src, c]) => (
                <tr key={src} className="border-t border-line">
                  <td className="px-5 py-3 font-semibold">{src}</td>
                  {FUNNEL_STEPS.map((s) => <td key={s} className="px-5 py-3 text-right">{c[s]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
