import Link from "next/link";
import { listTopics } from "@/lib/store";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { AreaTag, PageHeader, StepDot } from "@/components/ui";
import { NewTopicPanel } from "@/components/NewTopicPanel";
import type { Topic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TopicsPage({ searchParams }: { searchParams: Promise<{ nuovo?: string }> }) {
  const topics = await listTopics();
  const open = (await searchParams).nuovo === "1";
  const byWeek = topics.reduce<Record<string, Topic[]>>((acc, t) => {
    (acc[t.week] ||= []).push(t);
    return acc;
  }, {});

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Archivio editoriale" title="Temi" />
      <NewTopicPanel defaultOpen={open || topics.length === 0} engineReady={isClaudeConfigured()} />

      {topics.length === 0 ? (
        <p className="mt-12 text-muted">Ancora nessun tema. Creane uno qui sopra.</p>
      ) : (
        Object.entries(byWeek)
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([week, list]) => (
            <section key={week} className="mt-12">
              <h2 className="eyebrow mb-4">Settimana {week.split("-W")[1]} · {week.split("-")[0]}</h2>
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/studio/temi/${t.id}`}
                      className="group flex h-full flex-col rounded-2xl border border-line bg-card p-5 transition-colors hover:border-ink"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <AreaTag area={t.area} />
                        <span className="text-[11px] font-semibold text-muted">{t.levels.join(" · ")}</span>
                      </div>
                      <h3 className="display mb-3 text-[22px] leading-tight group-hover:text-accent">{t.title}</h3>
                      {t.brief?.angle && <p className="mb-4 text-[13px] text-muted">{t.brief.angle}</p>}
                      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-3 text-[11px] text-muted">
                        {(["research", "learning", "social", "qc"] as const).map((s) => (
                          <span key={s} className="inline-flex items-center gap-1.5">
                            <StepDot status={t.steps[s]} />
                            {{ research: "Ricerca", learning: "Percorso", social: "Social", qc: "QC" }[s]}
                          </span>
                        ))}
                        {t.isSample && <span className="ml-auto italic">esempio</span>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}
    </div>
  );
}
