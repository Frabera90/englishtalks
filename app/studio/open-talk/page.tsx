import { PageHeader } from "@/components/ui";
import { nextOpenTalk, OPEN_TALK_FLOW, OPEN_TOPICS, SESSION_PRICE_EUR } from "@/data/sessions";

export const dynamic = "force-dynamic";

export default function OpenTalkPage() {
  const next = nextOpenTalk();
  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Open Talk" title={<>Una serata al mese, <em>aperta a tutti.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Dal B1 in su, €{SESSION_PRICE_EUR}. Ogni serata ha una pagina pubblica con le frasi e le domande per prepararsi.
          Sotto c&apos;è la scaletta del tutor, uguale per tutte le serate. Le date sono in <code>data/sessions.ts</code>.
        </p>
      </PageHeader>

      <h2 className="eyebrow mb-4">Le serate</h2>
      <ul className="mb-14 grid gap-3 md:grid-cols-3">
        {OPEN_TOPICS.map((t) => (
          <li key={t.id} className={`rounded-2xl border bg-card p-5 ${t.id === next.id ? "border-ink ring-2 ring-lime" : "border-line"}`}>
            <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{t.when}{t.id === next.id ? " · la prossima" : ""}</p>
            <p className="display mt-1 text-[20px] leading-snug">{t.title}</p>
            <p className="mt-1 text-[12.5px] font-bold text-ink-2">{t.stream}</p>
            <p className="mt-3 text-[13.5px] text-ink-2">Riscaldamento: {t.warmUp}</p>
            <a href={`/open-talk/${t.id}`} target="_blank" className="mt-4 inline-block text-[13px] font-bold underline underline-offset-4">Pagina per i partecipanti ↗</a>
          </li>
        ))}
      </ul>

      <h2 className="eyebrow mb-4">La scaletta del tutor (60 minuti)</h2>
      <ol className="grid gap-3 md:grid-cols-5">
        {OPEN_TALK_FLOW.map((f) => (
          <li key={f.minute} className="rounded-2xl bg-paper-2 p-4">
            <p className="text-[12px] font-extrabold text-muted">{f.minute}</p>
            <p className="mt-1 font-bold">{f.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink-2">{f.instructions}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
