import Link from "next/link";
import { integrationStatus } from "@/lib/integrations";
import { PageHeader } from "@/components/ui";
import { isoWeek, weekRangeLabel } from "@/lib/social/plan";
import { getNextOpenTalk } from "@/lib/openTalks";
import { launchRows, loadAllPosts, loadLessons, summariseWeeks } from "@/lib/studio/overview";
import { listLeads } from "@/lib/store";

export const dynamic = "force-dynamic";

// The founders' review desk: how many lessons and posts are ready, and where to go next.

export default async function StudioHome() {
  const [{ rows, error: lessonError }, { posts, error: postError }, leads, talk] = await Promise.all([
    loadLessons(),
    loadAllPosts(),
    listLeads().catch(() => []),
    getNextOpenTalk(),
  ]);
  const lessons = launchRows(rows);
  const reviewed = lessons.filter((r) => r.state === "reviewed").length;
  const drafts = lessons.filter((r) => r.state === "draft");
  const weeks = summariseWeeks(posts);
  const approved = posts.filter((p) => p.status !== "draft").length;
  const reels = weeks.reduce((n, w) => n + w.reels, 0);
  const reelsWithVoice = weeks.reduce((n, w) => n + w.reelsWithVoice, 0);
  const missing = integrationStatus().filter((i) => !i.connected);
  const today = new Date().toLocaleDateString("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long" });

  const tiles = [
    { n: `${reviewed}/${lessons.length}`, l: "lezioni riviste", href: "/studio/percorsi?filtro=bozza" },
    { n: `${approved}/${posts.length}`, l: "post social approvati", href: "/studio/social/tutti?stato=bozza" },
    { n: `${reelsWithVoice}/${reels}`, l: "reel con la voce", href: "/studio/social/tutti?tipo=reel" },
    { n: String(leads.length), l: "richieste ricevute", href: "/studio/richieste" },
  ];

  return (
    <div className="animate-rise">
      <PageHeader eyebrow={`${today} · ${isoWeek()}`} title={<>Cosa c&apos;è <em>da rivedere.</em></>}>
        <p className="max-w-md text-[15px] text-ink-2">
          Tutte le lezioni e tutti i post sono in bozza finché non li rivedete. Qui vedete a che punto siete e da dove ripartire.
        </p>
      </PageHeader>

      {(lessonError || postError) && (
        <p className="mb-8 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">Non riesco a leggere tutti i contenuti: {lessonError ?? postError}</p>
      )}

      <section className="mb-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.l} href={t.href} className="bg-card px-6 py-5 transition-colors hover:bg-paper-2">
            <p className="display text-[44px] tabular-nums">{t.n}</p>
            <p className="mt-1 text-[13px] text-muted">{t.l} →</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="display text-[26px]">Lezioni · Stagione 1</h2>
            <Link href="/studio/percorsi" className="text-[13px] font-semibold underline-offset-4 hover:underline">Tutte le lezioni →</Link>
          </div>
          {drafts.length === 0 ? (
            <p className="text-muted">{lessons.length && reviewed === lessons.length ? "Tutte le lezioni sono riviste." : "Nessuna lezione in bozza."}</p>
          ) : (
            <>
              <p className="mb-3 text-[14px] text-ink-2">Da rivedere: {drafts.length}. Aprite una lezione, leggetela e premete &laquo;Segna come rivista&raquo;.</p>
              <ol className="divide-y divide-line border-y border-line">
                {drafts.slice(0, 6).map((r) => (
                  <li key={r.id}>
                    <Link href={`/studio/percorsi/${r.id}`} className="flex items-center gap-4 py-3 hover:bg-paper-2">
                      <span className="w-20 shrink-0 text-[12px] font-extrabold uppercase tracking-[0.06em] text-muted">Sett. {r.week.n} · {r.level}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-[17px]">{r.week.topic}</span>
                        <span className="block text-[12px] text-muted">{r.week.move}{r.hasAudio ? " · audio pronto" : " · audio da generare"}</span>
                      </span>
                      <span className="text-[13px] font-bold">Apri →</span>
                    </Link>
                  </li>
                ))}
              </ol>
              {drafts.length > 6 && (
                <Link href="/studio/percorsi?filtro=bozza" className="mt-3 inline-block text-[13px] font-semibold underline-offset-4 hover:underline">
                  Le altre {drafts.length - 6} da rivedere →
                </Link>
              )}
            </>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="display text-[26px]">Post social</h2>
            <Link href="/studio/social/tutti" className="text-[13px] font-semibold underline-offset-4 hover:underline">Tutti i post →</Link>
          </div>
          {weeks.length === 0 ? (
            <p className="text-muted">Ancora nessun post scritto.</p>
          ) : (
            <ol className="divide-y divide-line border-y border-line">
              {weeks.map((w) => (
                <li key={w.week}>
                  <Link href={`/studio/social?w=${w.week}`} className="flex items-center gap-4 py-3 hover:bg-paper-2">
                    <span className="w-28 shrink-0">
                      <span className="block font-serif text-[17px]">Settimana {w.week.split("-W")[1]}</span>
                      <span className="block text-[12px] text-muted">{weekRangeLabel(w.week)}</span>
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] text-ink-2">
                      {w.total} post · {w.approved} approvati{w.reels ? ` · ${w.reels} reel` : ""}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${w.approved === w.total ? "bg-lime" : "bg-lilac"}`}>
                      {w.approved === w.total ? "Approvata" : "Da rivedere"}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-10 rounded-xl border border-line bg-card p-5">
            <p className="eyebrow mb-2">Prossima Open Talk</p>
            {talk ? (
              <>
                <p className="display text-[20px] leading-snug">{talk.title}</p>
                <p className="mt-1 text-[13px] text-muted">{talk.when}{talk.tutor ? ` · tutor: ${talk.tutor}` : " · tutor da scegliere"}</p>
              </>
            ) : <p className="text-muted">Nessuna Open Talk in programma.</p>}
            <Link href="/studio/open-talk" className="mt-3 inline-block text-[13px] font-semibold underline-offset-4 hover:underline">Modifica, scaletta e pagine →</Link>
          </div>

          {missing.length > 0 && (
            <div className="mt-6 rounded-xl bg-paper-2 p-5">
              <h3 className="eyebrow mb-3">Collegamenti mancanti</h3>
              <ul className="space-y-2 text-[13px]">
                {missing.map((i) => (
                  <li key={i.key}>
                    <span className="font-semibold">{i.name}</span> <span className="text-muted">— {i.role}</span>
                  </li>
                ))}
              </ul>
              <Link href="/studio/impostazioni" className="mt-3 inline-block text-[13px] font-semibold underline-offset-4 hover:underline">Configura →</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
