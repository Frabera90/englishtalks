import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { launchRows, loadLessons, PACK_LEVELS, type LessonRow, type LessonState } from "@/lib/studio/overview";

export const dynamic = "force-dynamic";

const FILTERS = [
  { id: "tutte", label: "Tutte" },
  { id: "bozza", label: "Da rivedere" },
  { id: "riviste", label: "Riviste" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

const MATCH: Record<FilterId, (s: LessonState) => boolean> = {
  tutte: () => true,
  bozza: (s) => s === "draft",
  riviste: (s) => s === "reviewed",
};

const STATE_LABEL: Record<LessonState, string> = { missing: "Da creare", draft: "Da rivedere", reviewed: "Rivista" };
const STATE_CLASS: Record<LessonState, string> = {
  missing: "border-line-2 text-muted",
  draft: "border-ink bg-lilac",
  reviewed: "border-ink bg-lime",
};

export default async function LessonsPage({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro } = await searchParams;
  const filter: FilterId = FILTERS.some((f) => f.id === filtro) ? (filtro as FilterId) : "tutte";
  const { rows, error } = await loadLessons();
  const launch = launchRows(rows);
  const count = (f: FilterId) => launch.filter((r) => MATCH[f](r.state)).length;
  const reviewed = count("riviste");

  // Group by season and week; a week is shown if at least one of its levels matches the filter.
  const seasons = [...new Map(rows.map((r) => [r.season.id, r])).values()].map((first) => {
    const seasonRows = rows.filter((r) => r.season.id === first.season.id);
    const weeks = first.season.weeks
      .map((w) => ({ week: w, levels: seasonRows.filter((r) => r.week.n === w.n) }))
      .filter((w) => w.levels.some((l) => MATCH[filter](l.state)));
    return { season: first.season, index: first.seasonIndex, weeks };
  });

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Lezioni" title={<>Le lezioni, <em>settimana per settimana.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni settimana ha una lezione per livello (B1 e B2): audio, kit di frasi, esercizi, domande, lettura, guida del tutor e schede dei ruoli.
          Apritela, controllatela e premete &laquo;Segna come rivista&raquo;: solo le lezioni riviste arrivano ai partecipanti.
        </p>
      </PageHeader>

      {error && (
        <p className="mb-8 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">
          Non riesco a leggere le lezioni: {error}. Se usi Supabase, esegui la migrazione <code>003_week_packs.sql</code>.
        </p>
      )}

      <div className="mb-10 flex flex-wrap items-center gap-3">
        <p className="mr-2 text-[15px] font-bold">Stagione 1: {reviewed} di {launch.length} riviste</p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtra le lezioni">
          {FILTERS.map((f) => (
            <Link key={f.id} href={f.id === "tutte" ? "/studio/percorsi" : `/studio/percorsi?filtro=${f.id}`} role="tab" aria-selected={filter === f.id}
              className={`rounded-full border px-4 py-1.5 text-[13px] font-bold transition-colors ${filter === f.id ? "border-ink bg-ink text-paper" : "border-line-2 hover:border-ink"}`}>
              {f.label} <span className="tabular-nums opacity-70">{count(f.id)}</span>
            </Link>
          ))}
        </div>
      </div>

      {seasons.map(({ season, index, weeks }) => {
        const soon = season.status !== "launch";
        if (soon && filter !== "tutte") return null;
        const body = weeks.length === 0 ? (
          <p className="text-muted">Nessuna lezione in questo stato.</p>
        ) : (
          <ol className="divide-y divide-line border-y border-line">
            {weeks.map(({ week, levels }) => (
              <li key={week.n} className="grid gap-3 py-4 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Settimana {week.n} · {week.territory}</p>
                  <p className="display mt-0.5 text-[20px] leading-snug">{week.topic}</p>
                  <p className="text-[13.5px] text-ink-2">Mossa: {week.move}</p>
                </div>
                <div className="flex gap-2">
                  {PACK_LEVELS.map((level) => {
                    const r = levels.find((l) => l.level === level) as LessonRow;
                    const dim = !MATCH[filter](r.state);
                    return (
                      <Link key={level} href={`/studio/percorsi/${r.id}`}
                        className={`min-w-[150px] rounded-xl border px-3 py-2 text-[12.5px] transition-transform hover:-translate-y-0.5 ${STATE_CLASS[r.state]} ${dim ? "opacity-40" : ""}`}>
                        <span className="block whitespace-nowrap"><strong>{level}</strong> · {STATE_LABEL[r.state]}</span>
                        <span className="block text-[11.5px] opacity-75">{r.state === "missing" ? "—" : r.hasAudio ? "Audio pronto" : "Audio da generare"}</span>
                      </Link>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>
        );
        return soon ? (
          <details key={season.id} className="mt-12">
            <summary className="cursor-pointer">
              <span className="display text-[24px]">Stagione {index} · {season.title}</span>
              <span className="ml-3 rounded-full bg-paper-2 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted">In preparazione</span>
            </summary>
            <p className="mt-2 mb-4 text-[14px] text-ink-2">{season.it}. Si scrive quando il primo gruppo arriva alla settimana 8.</p>
            {body}
          </details>
        ) : (
          <section key={season.id} className="mt-4">
            <div className="mb-4 flex flex-wrap items-baseline gap-3">
              <h2 className="display text-[28px]">Stagione {index} · {season.title}</h2>
              <span className="text-[14px] text-ink-2">{season.it}</span>
            </div>
            {body}
          </section>
        );
      })}
    </div>
  );
}
