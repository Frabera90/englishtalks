import { PageHeader } from "@/components/ui";
import { OPEN_TALK_FLOW, OPEN_TALK_OVERBOOK, OPEN_TALK_SEATS } from "@/data/sessions";
import { TERRITORIES } from "@/data/curriculum";
import { bookingCounts, getOpenTalks } from "@/lib/openTalks";
import { OpenTalkEditor } from "@/components/studio/OpenTalkEditor";

export const dynamic = "force-dynamic";

export default async function OpenTalkPage() {
  const { talks, editable, error } = await getOpenTalks({ includeHidden: true });
  const counts = await bookingCounts();
  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Open Talk" title={<>Serate gratuite, <em>aperte a tutti.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Dal B1 in su, gratis. {OPEN_TALK_SEATS} posti per serata: il sito accetta fino a {OPEN_TALK_SEATS + OPEN_TALK_OVERBOOK} prenotazioni (qualcuno non si presenta), poi mette in lista d&apos;attesa. Quando una serata è piena, createne un&apos;altra.
          Il sito si aggiorna appena salvate. Tutor, link della call e appunti del tutor restano qui: sul sito non compaiono.
        </p>
      </PageHeader>

      {error && <p className="mb-6 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">Non riesco a leggere le Open Talk dal database: {error}. Intanto uso le date scritte nel codice.</p>}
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

      <OpenTalkEditor initial={talks} editable={editable} territories={[...TERRITORIES]} counts={counts} />

      <h2 className="eyebrow mt-16 mb-4">La scaletta del tutor (60 minuti, uguale per tutte le serate)</h2>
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
