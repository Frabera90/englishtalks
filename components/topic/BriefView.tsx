import type { Brief } from "@/lib/types";

export function BriefView({ brief }: { brief?: Brief }) {
  if (!brief) return <Empty text="Nessuna ricerca ancora. Avvia il passaggio Ricerca: il motore cerca fonti recenti e tiene solo quelle che ha davvero consultato." />;
  return (
    <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <p className="eyebrow mb-3">Sintesi</p>
        <p className="prose-ed mb-10">{brief.summary}</p>
        <p className="eyebrow mb-3">Fatti chiave</p>
        <ol className="space-y-4">
          {brief.keyFacts.map((f, i) => (
            <li key={i} className="flex gap-4">
              <span className="display w-6 shrink-0 text-xl text-faint">{i + 1}</span>
              <div>
                <p className="text-[15px] text-ink-2">{f.fact}</p>
                <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="break-all text-[12px] text-accent hover:underline">
                  {hostOf(f.sourceUrl)} ↗
                </a>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <aside className="space-y-10">
        <div>
          <p className="eyebrow mb-3">Fonti</p>
          <ul className="space-y-3">
            {brief.sources.map((s) => (
              <li key={s.url} className="rounded-xl border border-line bg-card p-4">
                <a href={s.url} target="_blank" rel="noreferrer" className="font-serif text-[16px] leading-snug hover:text-accent">{s.title} ↗</a>
                <p className="mt-1 text-[12px] text-muted">{[s.publisher, s.date].filter(Boolean).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Domande per la sessione</p>
          <ul className="space-y-2 font-serif text-[17px] italic text-ink-2">
            {brief.debateQuestions.map((q) => <li key={q}>“{q}”</li>)}
          </ul>
        </div>
      </aside>
    </div>
  );
}

export function hostOf(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

export function Empty({ text }: { text: string }) {
  return <p className="max-w-xl rounded-2xl border border-dashed border-line-2 p-8 text-[14px] text-muted">{text}</p>;
}
