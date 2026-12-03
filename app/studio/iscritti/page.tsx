import { listLeads, listMembers } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { MembersEditor } from "@/components/studio/MembersEditor";
import { mailerReady } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const members = await listMembers().catch(() => null);
  const leads = await listLeads().catch(() => []);
  const emails = new Set((members ?? []).map((m) => m.email));
  const seen = new Set<string>();
  const candidates = leads
    .filter((l) => l.kind === "session" && l.progress?.paid && !emails.has(l.email) && !seen.has(l.email) && seen.add(l.email))
    .map((l) => ({ leadId: l.id, name: l.name ?? l.email, email: l.email, level: l.level }));

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Club" title={<>Iscritti, <em>e la loro area.</em></>} />
      <p className="-mt-4 mb-8 max-w-2xl text-[14px] text-ink-2">
        Chi è qui entra nella sua area su <strong>/area</strong> con un link personale (niente password): vede le settimane del suo livello man mano che si aprono (la 1 subito, poi una ogni lunedì), scrive i suoi appunti, ritrova le parole salvate e i riepiloghi approvati del tutor (abbinati per nome). Le settimane si vedono solo quando le hai segnate come riviste.
      </p>
      {members === null ? (
        <div className="rounded-2xl border border-warn/40 bg-card p-6 text-[14px]">
          <p className="font-bold">Manca un ultimo passaggio su Supabase (una volta sola).</p>
          <p className="mt-2">Apri Supabase → SQL Editor → New query, incolla il testo del file <code>supabase/migrations/006_members.sql</code> e premi Run. Poi ricarica questa pagina.</p>
        </div>
      ) : (
        <MembersEditor initial={members} candidates={candidates} mailOn={mailerReady()} />
      )}
    </div>
  );
}
