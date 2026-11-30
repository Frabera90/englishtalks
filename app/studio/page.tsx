import Link from "next/link";
import { listCalendar, listTopics } from "@/lib/store";
import { integrationStatus } from "@/lib/integrations";
import { AreaTag, formatRome, PageHeader, PublishPill, StepDot } from "@/components/ui";
import { CHANNEL_LABEL, type Topic } from "@/lib/types";
import { isoWeek } from "@/lib/schedule";

export const dynamic = "force-dynamic";

const STEP_LABEL = { research: "Ricerca", learning: "Percorso", social: "Social", qc: "Controllo" } as const;

function nextAction(t: Topic): string {
  if (t.steps.research !== "done") return "Avvia la ricerca";
  if (t.steps.learning !== "done") return "Genera il percorso";
  if (t.steps.social !== "done") return "Genera i social";
  if (t.steps.qc !== "done") return "Esegui il controllo qualità";
  if (!t.qc?.passed) return "Risolvi i problemi del controllo";
  return "Pronto";
}

export default async function StudioHome() {
  const [topics, calendar] = await Promise.all([listTopics(), listCalendar()]);
  const integrations = integrationStatus();
  const now = new Date().toISOString();
  const upcoming = calendar.filter((c) => c.publishAt >= now && c.status !== "published").slice(0, 6);
  const blocked = calendar.filter((c) => c.status === "blocked" || c.status === "failed");
  const inProgress = topics.filter((t) => nextAction(t) !== "Pronto");
  const ready = topics.filter((t) => nextAction(t) === "Pronto");
  const missing = integrations.filter((i) => !i.connected);
  const today = new Date().toLocaleDateString("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="animate-rise">
      <PageHeader eyebrow={`${today} · ${isoWeek()}`} title={<>La redazione, <em>oggi.</em></>}>
        <Link href="/studio/temi?nuovo=1" className="btn btn-lime">Nuovo tema →</Link>
      </PageHeader>

      <section className="mb-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {[
          { n: topics.length, l: "temi in archivio" },
          { n: inProgress.length, l: "in lavorazione" },
          { n: upcoming.length, l: "uscite in arrivo" },
          { n: blocked.length, l: "bloccati o in errore" },
        ].map((s) => (
          <div key={s.l} className="bg-card px-6 py-5">
            <p className="display text-[44px]">{s.n}</p>
            <p className="mt-1 text-[13px] text-muted">{s.l}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
        <section>
          <h2 className="eyebrow mb-4">Prossime uscite</h2>
          {upcoming.length === 0 ? (
            <p className="text-muted">Nessuna uscita programmata. Porta un tema fino al controllo qualità e programmalo.</p>
          ) : (
            <ol className="divide-y divide-line border-y border-line">
              {upcoming.map((c) => (
                <li key={c.id} className="flex items-center gap-4 py-4">
                  <time className="w-28 shrink-0 text-[13px] tabular-nums text-muted">{formatRome(c.publishAt)}</time>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif text-[17px]">{c.title}</p>
                    <p className="text-[12px] text-muted">{CHANNEL_LABEL[c.channel]}</p>
                  </div>
                  <PublishPill status={c.status} />
                </li>
              ))}
            </ol>
          )}
          <Link href="/studio/calendario" className="mt-4 inline-block text-[13px] font-semibold underline-offset-4 hover:underline">
            Apri il calendario →
          </Link>
        </section>

        <section>
          <h2 className="eyebrow mb-4">Da completare</h2>
          {inProgress.length === 0 ? (
            <p className="text-muted">Tutti i temi sono pronti. {ready.length > 0 && "Ottimo lavoro."}</p>
          ) : (
            <ul className="space-y-3">
              {inProgress.map((t) => (
                <li key={t.id}>
                  <Link href={`/studio/temi/${t.id}`} className="block rounded-xl border border-line bg-card p-4 transition-colors hover:border-ink">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <AreaTag area={t.area} />
                      <span className="flex gap-1.5" title="Ricerca · Percorso · Social · Controllo">
                        {(Object.keys(STEP_LABEL) as (keyof typeof STEP_LABEL)[]).map((s) => (
                          <StepDot key={s} status={t.steps[s]} />
                        ))}
                      </span>
                    </div>
                    <p className="font-serif text-[17px] leading-snug">{t.title}</p>
                    <p className="mt-1 text-[12px] font-bold text-ink link-lime">{nextAction(t)} →</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {missing.length > 0 && (
            <div className="mt-10 rounded-xl bg-paper-2 p-5">
              <h3 className="eyebrow mb-3">Collegamenti mancanti</h3>
              <ul className="space-y-2 text-[13px]">
                {missing.map((i) => (
                  <li key={i.key}>
                    <span className="font-semibold">{i.name}</span> <span className="text-muted">— {i.role}</span>
                  </li>
                ))}
              </ul>
              <Link href="/studio/impostazioni" className="mt-3 inline-block text-[13px] font-semibold underline-offset-4 hover:underline">
                Configura →
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
