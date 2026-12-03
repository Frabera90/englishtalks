import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { getWeekPack } from "@/lib/store";
import { parsePackId } from "@/lib/engine/weekpack";
import { SAMPLE_WEEKS } from "@/data/weekSample";
import { SAMPLE_GLOSSARY } from "@/data/sampleGlossary";
import { EpisodeBlock, ExercisesBlock, KitBlock, QuestionsBlock, ReadingBlock } from "@/components/week/WeekBlocks";
import { SpeakBlock } from "@/components/week/SpeakBlock";
import { GlossaryProvider, MyWordsLink } from "@/components/week/TapText";

export const dynamic = "force-dynamic";
export const metadata = { title: "La tua settimana · English Talks", robots: { index: false, follow: false } };

// The participant's page for one week: listen, learn the phrases, practise, read the questions.
// Shown only once the week has been reviewed (or for the hand-written sample).

export default async function ParticipantWeek({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = parsePackId(id);
  if (!parsed) notFound();
  const found = (await getWeekPack(id).catch(() => undefined)) ?? SAMPLE_WEEKS.find((w) => w.id === id);
  const pack = found && !found.glossary && SAMPLE_GLOSSARY[found.id] ? { ...found, glossary: SAMPLE_GLOSSARY[found.id] } : found;
  // Lessons in draft are visible only to the Studio (logged in), as a preview of what participants will see.
  const studio = await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value).catch(() => false);
  if (!pack || (pack.status !== "reviewed" && !pack.isSample && !studio)) notFound();
  const preview = pack.status !== "reviewed" && !pack.isSample;
  const seasonIndex = ["s1", "s2", "s3"].indexOf(parsed.season.id) + 1;

  const steps = [
    { n: "1", title: "Ascolta", when: "Lunedì · 7 minuti", body: <EpisodeBlock pack={pack} /> },
    { n: "2", title: "Le parole che ti servono", when: "5 minuti", body: <KitBlock pack={pack} /> },
    { n: "3", title: "Esercitati", when: "10 minuti", body: <ExercisesBlock pack={pack} /> },
    { n: "4", title: "Le domande di giovedì", when: "Pensaci prima · 2 minuti", body: <QuestionsBlock pack={pack} /> },
    { n: "5", title: "Parla tu", when: "5 minuti · con feedback", body: <SpeakBlock pack={pack} /> },
    ...(pack.reading ? [{ n: "+", title: "Se hai tempo: leggi", when: "Facoltativo · 5–10 minuti", body: <ReadingBlock pack={pack} /> }] : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 md:px-8">
        <Link href="/" aria-label="English Talks">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        </Link>
        <nav aria-label="Livello" className="flex gap-1 rounded-full bg-paper-2 p-1 text-[12px] font-extrabold">
          {(["B1", "B2"] as const).map((l) => {
            const target = id.replace(/-b[12]$/, `-${l.toLowerCase()}`);
            return l === parsed.level
              ? <span key={l} aria-current="page" className="rounded-full bg-lime px-3 py-1">{l}</span>
              : <a key={l} href={`/settimana/${target}`} className="rounded-full px-3 py-1 text-muted hover:text-ink">{l}</a>;
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-20 md:px-8">
        {preview && (
          <p className="mt-2 rounded-2xl bg-coral/25 px-4 py-3 text-[13.5px] font-semibold">
            Anteprima dello Studio: questa lezione è in bozza e i partecipanti non la vedono ancora. Diventa visibile dopo &quot;Segna come rivista&quot;.
          </p>
        )}
        <p className="mt-6 text-[12px] font-extrabold uppercase tracking-[0.1em] text-muted">
          Stagione {seasonIndex} · {parsed.season.title} · Settimana {parsed.week.n} di 8 · {parsed.week.territory}
        </p>
        <h1 className="display mt-2 text-[40px] leading-[1.02] md:text-[58px]">{parsed.week.topic}</h1>
        <p className="mt-4 max-w-2xl text-[17px]">
          Questa settimana alleni una mossa: <strong>{parsed.week.move.toLowerCase()}</strong>. Ascolta l&apos;audio, ripassa le frasi
          e arriva giovedì con qualcosa da dire. Circa 30 minuti in tutto, più gli extra se hai tempo.
        </p>
        {pack.glossary && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-lime-soft px-4 py-3">
            <p className="flex-1 text-[14px]"><strong>Non conosci una parola?</strong> Tocca una parola <span className="underline decoration-dotted decoration-[1.5px] underline-offset-[4px]">sottolineata</span> nel dialogo, nelle domande o nella lettura: compare la traduzione. Con <strong>+ Salva</strong> la ritrovi nelle tue parole.</p>
            <MyWordsLink />
          </div>
        )}
        {pack.isSample && !pack.episode.audioUrl && <p className="mt-3 text-[13px] text-muted">Settimana di esempio: l&apos;audio qui è un&apos;anteprima con la voce del browser.</p>}

        <GlossaryProvider glossary={pack.glossary} source={`/settimana/${id}`} sourceLabel={`Settimana ${parsed.week.n} · ${parsed.week.topic}`}>
        <div className="mt-12 space-y-14">
          {steps.map((s) => (
            <section key={s.n}>
              <div className="mb-5 flex flex-wrap items-baseline gap-3 border-t-2 border-ink pt-5">
                <span className="display grid h-10 w-10 place-items-center rounded-[10px_20px_10px_20px] bg-lime text-[18px]">{s.n}</span>
                <h2 className="display text-[28px]">{s.title}</h2>
                <span className="text-[13px] text-muted">{s.when}</span>
              </div>
              {s.body}
            </section>
          ))}
        </div>

        <section className="mt-16 rounded-[28px] bg-ink px-7 py-9 text-paper md:px-10">
          <h2 className="display text-[30px] text-paper">See you on Thursday.</h2>
          <p className="mt-2 max-w-xl text-[15px] text-paper/80">
            Se vuoi, prima della sessione registra un vocale di 60 secondi con la tua opinione e mandalo al tutor. Dopo la sessione ricevi il tuo riepilogo personale.
          </p>
        </section>
        </GlossaryProvider>
      </main>
    </div>
  );
}
