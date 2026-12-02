import { headers } from "next/headers";
import { PageHeader } from "@/components/ui";
import { JourneyBoard } from "@/components/studio/JourneyBoard";
import { getOpenTalks } from "@/lib/openTalks";
import { nextOpenTalk } from "@/data/sessions";
import { listLeads } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function JourneyPage({ searchParams }: { searchParams: Promise<{ lead?: string; ot?: string }> }) {
  const { lead, ot } = await searchParams;
  const [{ talks }, leads, h] = await Promise.all([getOpenTalks(), listLeads().catch(() => []), headers()]);
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origin = host ? `${host.startsWith("localhost") ? "http" : "https"}://${host}` : "";
  const people = leads
    .filter((l) => l.kind === "session")
    .map((l) => ({ id: l.id, name: l.name ?? l.email, sessionId: l.sessionId ?? "", sessionTitle: l.sessionTitle ?? "" }));

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Percorso cliente" title={<>Cosa arriva al cliente, <em>e quando.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni passaggio, dal primo post al riepilogo del venerdì, con lo stato di oggi. Per i messaggi da inviare a mano: scegliete la persona e la serata,
          il testo si compila da solo, poi lo copiate.
        </p>
      </PageHeader>
      <JourneyBoard
        origin={origin}
        talks={talks.map((t) => ({ id: t.id, title: t.title, when: t.when, callUrl: t.callUrl ?? "", paymentUrl: t.paymentUrl ?? "" }))}
        people={people}
        initialLead={lead}
        initialTalk={ot}
        nextTalkId={nextOpenTalk(new Date(), talks)?.id}
      />
    </div>
  );
}
