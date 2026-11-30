import Link from "next/link";
import { listCalendar, listTopics } from "@/lib/store";
import { PageHeader, AREA_DOT } from "@/components/ui";
import { CalendarRow } from "@/components/CalendarRow";
import type { CalendarItem } from "@/lib/types";

export const dynamic = "force-dynamic";

function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Rome" });
}

export default async function CalendarPage() {
  const [items, topics] = await Promise.all([listCalendar(), listTopics()]);
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const days = items.reduce<Record<string, CalendarItem[]>>((acc, c) => {
    (acc[dayKey(c.publishAt)] ||= []).push(c);
    return acc;
  }, {});
  const today = dayKey(new Date().toISOString());

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Pubblicazione" title="Calendario">
        <p className="max-w-sm text-[13px] text-muted">
          Ciò che è <strong>Programmato</strong> esce in automatico quando la pubblicazione è collegata. <strong>Blocca</strong> per fermare un'uscita.
        </p>
      </PageHeader>

      {items.length === 0 ? (
        <p className="text-muted">Il calendario è vuoto. Programma un tema dalla sua pagina dopo il controllo qualità.</p>
      ) : (
        <div className="space-y-10">
          {Object.entries(days).map(([day, list]) => {
            const d = new Date(`${day}T12:00:00Z`);
            const past = day < today;
            return (
              <section key={day} className={`grid gap-4 md:grid-cols-[160px_1fr] ${past ? "opacity-55" : ""}`}>
                <div className="md:pt-3">
                  <p className="display text-3xl">{d.toLocaleDateString("it-IT", { day: "numeric", timeZone: "UTC" })}</p>
                  <p className="text-[13px] text-muted">
                    {d.toLocaleDateString("it-IT", { weekday: "long", timeZone: "UTC" })} · {d.toLocaleDateString("it-IT", { month: "long", timeZone: "UTC" })}
                    {day === today && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold text-ink">oggi</span>}
                  </p>
                </div>
                <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
                  {list.map((c) => {
                    const topic = c.topicId ? topicById.get(c.topicId) : undefined;
                    return (
                      <CalendarRow key={c.id} item={c}
                        topicLink={topic ? (
                          <Link href={`/studio/temi/${topic.id}`} className="inline-flex items-center gap-2 hover:link-lime">
                            <span className={`h-1.5 w-1.5 rounded-full ${AREA_DOT[topic.area]}`} />{c.title}
                          </Link>
                        ) : <span>{c.title}</span>}
                      />
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
