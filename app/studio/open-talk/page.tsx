import { PageHeader } from "@/components/ui";
import { OPEN_TALK_FLOW } from "@/data/sessions";
import { TERRITORIES } from "@/data/curriculum";
import { bookingCounts, getOpenTalks } from "@/lib/openTalks";
import { OpenTalkEditor } from "@/components/studio/OpenTalkEditor";
import { InviteWaiting } from "@/components/studio/InviteWaiting";
import { waitingForDates } from "@/lib/booking";

export const dynamic = "force-dynamic";

export default async function OpenTalkPage() {
  const { talks, editable, error } = await getOpenTalks({ includeHidden: true });
  const counts = await bookingCounts();
  const { people, open } = await waitingForDates().catch(() => ({ people: [], open: { B1: [], B2: [] } }));
  const pending = people.filter((p) => !p.lead.invitedAt);
  const toInvite = pending.filter((p) => open[p.group].length).length;
  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Sessioni" title={<>Le sessioni, <em>con data e link.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Il percorso di chi arriva dal sito: test di livello → email con il posto riservato → quando ci sono le date, «Manda le date a chi aspetta» → prenota con un clic una sessione del suo gruppo → conferma con il materiale → promemoria con il link Zoom (il pulsante verde, il giorno prima).
          Due gruppi: intermedio (A2–B1) e avanzato (B2 e oltre). Per ogni sessione: gruppo, tema, data e ora, link Zoom; il materiale, se non lo inserite, è la lezione della Stagione 1 collegata al tema (solo se segnata come rivista). Le sessioni senza gruppo sono le vecchie Open Talk e non compaiono nell&apos;invito.
        </p>
      </PageHeader>

      {error && <p className="mb-6 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">Non riesco a leggere le sessioni dal database: {error}. Intanto uso le date scritte nel codice.</p>}
      {!editable && !error && (
        <div className="mb-8 rounded-2xl border-2 border-ink bg-lime/40 p-5 text-[14px]">
          <p className="font-bold">Per modificare le Open Talk da qui serve un passaggio, una volta sola.</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Aprite il progetto su supabase.com → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
            <li>Incollate il contenuto del file <code>supabase/migrations/005_open_talks.sql</code> del repository e premete <strong>Run</strong>.</li>
            <li>Ricaricate questa pagina: le serate già previste vengono copiate nel database e diventano modificabili.</li>
          </ol>
          <p className="mt-2 text-muted">Fino ad allora qui sotto vedete le serate scritte nel codice, in sola lettura.</p>
        </div>
      )}

      <InviteWaiting waiting={pending.length} toInvite={toInvite} noDates={pending.length - toInvite} />

      <OpenTalkEditor initial={talks} editable={editable} territories={[...TERRITORIES]} counts={counts} />

      <h2 className="eyebrow mt-16 mb-4">La scaletta del tutor (60 minuti)</h2>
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
