import { listLeads } from "@/lib/store";
import { formatRome, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const leads = await listLeads();
  const seats = leads.filter((l) => l.kind === "session");
  const newsletter = leads.filter((l) => l.kind === "newsletter");
  const bySession = seats.reduce<Record<string, number>>((acc, l) => {
    acc[l.sessionTitle ?? "—"] = (acc[l.sessionTitle ?? "—"] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Dal sito" title={<>Richieste, <em>in arrivo.</em></>} />

      <section className="mb-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        <div className="bg-card px-6 py-5"><p className="display text-[44px]">{seats.length}</p><p className="text-[13px] text-muted">posti richiesti</p></div>
        <div className="bg-card px-6 py-5"><p className="display text-[44px]">{newsletter.length}</p><p className="text-[13px] text-muted">iscritti alla newsletter</p></div>
        <div className="bg-card px-6 py-5">
          <p className="mb-2 text-[13px] text-muted">Per sessione</p>
          {Object.keys(bySession).length === 0 ? <p className="text-[13px]">—</p> : (
            <ul className="space-y-1 text-[13px]">
              {Object.entries(bySession).sort((a, b) => b[1] - a[1]).map(([t, n]) => <li key={t} className="flex justify-between gap-3"><span className="truncate">{t}</span><strong>{n}</strong></li>)}
            </ul>
          )}
        </div>
      </section>

      <h2 className="eyebrow mb-4">Posti richiesti</h2>
      {seats.length === 0 ? (
        <p className="mb-12 text-muted">Ancora nessuna richiesta. Arrivano dal bottone "Book your seat" del sito.</p>
      ) : (
        <div className="mb-12 overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[12px] text-muted">
              <tr className="border-b border-line"><th className="px-5 py-3 font-bold">Quando</th><th className="px-5 py-3 font-bold">Nome</th><th className="px-5 py-3 font-bold">Email</th><th className="px-5 py-3 font-bold">Sessione</th><th className="px-5 py-3 font-bold">Livello</th><th className="px-5 py-3 font-bold">Preferenze</th></tr>
            </thead>
            <tbody>
              {seats.map((l) => (
                <tr key={l.id} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-5 py-3 text-muted">{formatRome(l.createdAt)}</td>
                  <td className="px-5 py-3 font-semibold">{l.name}</td>
                  <td className="px-5 py-3"><a href={`mailto:${l.email}`} className="link-lime">{l.email}</a></td>
                  <td className="px-5 py-3">{l.sessionTitle}</td>
                  <td className="px-5 py-3">{l.level}</td>
                  <td className="px-5 py-3 text-muted">{l.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="eyebrow mb-4">Newsletter</h2>
      {newsletter.length === 0 ? <p className="text-muted">Nessun iscritto per ora.</p> : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
          {newsletter.map((l) => <li key={l.id} className="flex justify-between gap-4 px-5 py-3 text-[14px]"><span>{l.email}</span><span className="text-muted">{formatRome(l.createdAt)}</span></li>)}
        </ul>
      )}
    </div>
  );
}
