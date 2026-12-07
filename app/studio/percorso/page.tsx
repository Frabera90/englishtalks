import { PageHeader } from "@/components/ui";
import { JourneyBoard } from "@/components/studio/JourneyBoard";
import { WEEKLY_TOPICS } from "@/data/weeklyTopics";
import { listLeads } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function JourneyPage({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  const { lead } = await searchParams;
  const leads = await listLeads().catch(() => []);
  const people = leads
    .filter((l) => l.kind === "session")
    .map((l) => ({ id: l.id, name: l.name ?? l.email, sessionId: l.sessionId ?? "", sessionTitle: l.sessionTitle ?? "" }));

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Percorso cliente" title={<>Cosa arriva al cliente, <em>e quando.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni passaggio, dal primo post al riepilogo del venerdì, con lo stato di oggi. Per i messaggi da inviare a mano: scegliete la persona e il tema,
          il testo si compila da solo, poi lo copiate.
        </p>
      </PageHeader>
      <JourneyBoard
        topics={WEEKLY_TOPICS.map((t) => ({ id: `week-${t.id}`, title: `${t.title} · ${t.it}` }))}
        people={people}
        initialLead={lead}
      />
    </div>
  );
}
