import type { Metadata } from "next";
import Image from "next/image";
import { currentMember, openWeeks, weekOpensOn } from "@/lib/memberSession";
import { listWeekPacks } from "@/lib/store";
import { LAUNCH_SEASON, weekKey } from "@/data/curriculum";
import { AreaLogin, NotesBox, WordsSync } from "@/components/area/AreaClient";
import type { Recap, WeekPack } from "@/lib/types";

export const metadata: Metadata = { title: "La tua area — English Talks", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AreaPage({ searchParams }: { searchParams: Promise<{ scaduto?: string }> }) {
  const m = await currentMember();
  const { scaduto } = await searchParams;

  if (!m)
    return (
      <main className="mx-auto max-w-md px-5 pb-20 pt-10">
        <a href="/"><Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-11 w-auto" /></a>
        <h1 className="display mt-8 text-[40px] leading-none">La tua area</h1>
        <p className="mb-6 mt-3 text-[15.5px] text-ink-2">Le tue settimane, i tuoi appunti, le parole salvate e i riepiloghi del tutor. Solo per chi è iscritto al club.</p>
        <AreaLogin expired={Boolean(scaduto)} />
        <p className="mt-6 text-[14px] text-ink-2">Non sei ancora iscritto? <a href="/#open-talks" className="font-bold underline underline-offset-4">Vieni a un&apos;Open Talk gratuita</a>.</p>
      </main>
    );

  const packs = await listWeekPacks().catch(() => [] as WeekPack[]);
  const byId = new Map(packs.map((p) => [p.id, p]));
  const open = openWeeks(m);
  const weeks = LAUNCH_SEASON.weeks.map((w) => ({ w, id: weekKey(LAUNCH_SEASON.id, w.n, m.level), pack: byId.get(weekKey(LAUNCH_SEASON.id, w.n, m.level)) }));
  const first = m.name.split(" ")[0];
  const recaps: { week: number; r: Recap }[] = weeks.flatMap(({ w, pack }) =>
    (pack?.recaps ?? []).filter((r) => r.status === "approved" && r.draft && sameName(r.participant, m.name)).map((r) => ({ week: w.n, r })));
  const current = weeks[open - 1];

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-8 md:px-8">
      <header className="flex items-center justify-between gap-4">
        <a href="/"><Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" /></a>
        <form action="/api/area/logout" method="post"><button className="text-[13px] font-bold text-muted hover:text-ink">Esci</button></form>
      </header>

      <h1 className="display mt-8 text-[42px] leading-none md:text-[54px]">Ciao {first}.</h1>
      <p className="mt-3 text-[16px] text-ink-2">
        Livello {m.level} · {LAUNCH_SEASON.title}
        {m.sessionDay && m.sessionTime ? <> · sessione ogni <strong>{m.sessionDay} alle {m.sessionTime}</strong></> : null}
      </p>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[22px] bg-ink p-5 text-paper">
          <p className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-lime">Questa settimana · {current.w.n} di 8</p>
          <p className="display mt-1 text-[24px] leading-tight text-paper">{current.w.topic}</p>
          <p className="mt-1 text-[14px] text-paper/80">La mossa: {current.w.move}</p>
          {current.pack?.status === "reviewed"
            ? <a href={`/settimana/${current.id}`} className="btn btn-lime mt-4">Apri la settimana →</a>
            : <p className="mt-4 text-[14px] font-semibold text-paper/80">In preparazione: la trovi qui lunedì.</p>}
        </div>
        <div className="grid gap-3">
          {m.callUrl
            ? <a href={m.callUrl} target="_blank" rel="noopener" className="flex flex-col justify-center rounded-[22px] bg-lime px-5 py-4"><span className="display text-[22px] leading-tight">Entra nella call</span><span className="text-[13.5px] text-ink-2">{m.sessionDay && m.sessionTime ? `${m.sessionDay}, ${m.sessionTime}` : "Il link della tua sessione"}</span></a>
            : <div className="rounded-[22px] bg-paper-2 px-5 py-4 text-[14px] text-ink-2">Il link della call arriva per email prima della sessione.</div>}
          <WordsSync initialCount={m.words?.length ?? 0} />
        </div>
      </section>

      <h2 className="display mt-12 text-[30px]">Le tue settimane</h2>
      <ol className="mt-4 space-y-3">
        {weeks.map(({ w, id, pack }) => {
          const unlocked = w.n <= open;
          const ready = unlocked && pack?.status === "reviewed";
          return (
            <li key={id} className={`rounded-[22px] p-5 ${unlocked ? "bg-card shadow-[0_1px_0_rgba(24,60,54,0.06)]" : "bg-paper-2"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Settimana {w.n} · {w.territory}</p>
                  <p className={`display mt-0.5 text-[21px] leading-tight ${unlocked ? "" : "text-muted"}`}>{w.topic}</p>
                  <p className="text-[13.5px] text-ink-2">{w.move}</p>
                </div>
                {ready
                  ? <a href={`/settimana/${id}`} className="btn btn-primary shrink-0">Apri</a>
                  : <span className="shrink-0 rounded-full bg-paper px-3 py-1.5 text-[12.5px] font-bold text-muted">{unlocked ? "In preparazione" : `Si apre ${weekOpensOn(m, w.n)}`}</span>}
              </div>
              {unlocked && <NotesBox lessonId={id} initial={m.notes?.[id] ?? ""} />}
            </li>
          );
        })}
      </ol>

      <h2 className="display mt-12 text-[30px]">I riepiloghi del tutor</h2>
      {recaps.length === 0
        ? <p className="mt-3 rounded-[22px] border border-dashed border-line-2 p-5 text-[14.5px] text-ink-2">Dopo ogni sessione il tutor ti scrive cosa hai detto bene, cosa sistemare e un compito. Li ritrovi tutti qui.</p>
        : (
          <ul className="mt-4 space-y-3">
            {recaps.map(({ week, r }) => (
              <li key={r.id} className="rounded-[22px] bg-card p-5">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Settimana {week}</p>
                <p className="mt-2 text-[14px] font-bold">Cosa hai fatto bene</p>
                <ul className="list-disc pl-5 text-[15px]">{r.draft!.wentWell.map((x, i) => <li key={i}>{x}</li>)}</ul>
                <p className="mt-3 text-[14px] font-bold">Da sistemare</p>
                <ul className="space-y-1 text-[15px]">{r.draft!.corrections.map((c, i) => <li key={i}><s className="text-muted">{c.said}</s> → <strong>{c.better}</strong> <span className="text-ink-2">({c.why})</span></li>)}</ul>
                <p className="mt-3 text-[15px]"><strong>Il compito:</strong> {r.draft!.task}</p>
              </li>
            ))}
          </ul>
        )}

      <p className="mt-12 text-[13px] text-muted">Hai un dubbio o non puoi venire alla sessione? Rispondi a una nostra email: ti leggiamo noi.</p>
    </main>
  );
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
/** Recaps are written by name in the Studio: match the full name or the first name alone. */
function sameName(participant: string, name: string) {
  const p = norm(participant), n = norm(name);
  return p === n || p === n.split(" ")[0];
}
