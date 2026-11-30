"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Level, LearningPack, Topic, VocabItem } from "@/lib/types";
import { Empty } from "./BriefView";
import { PodcastPlayer } from "./PodcastPlayer";

export function LearningView({ topic, ttsReady }: { topic: Topic; ttsReady: boolean }) {
  const available = topic.levels.filter((l) => topic.learning[l]);
  const [level, setLevel] = useState<Level | undefined>(available[0]);
  const pack = level ? topic.learning[level] : undefined;

  if (!pack) return <Empty text="Il percorso non è ancora stato generato. Dalla ricerca il motore scrive, per ogni livello, articolo, podcast a due voci, vocabolario, esercizi e la scheda per la sessione." />;

  return (
    <div>
      {available.length > 1 && (
        <div className="mb-8 flex gap-1.5" role="group" aria-label="Livello">
          {available.map((l) => (
            <button key={l} onClick={() => setLevel(l)} aria-pressed={l === level}
              className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold ${l === level ? "border-ink bg-ink text-paper" : "border-line-2"}`}>
              {l}
            </button>
          ))}
        </div>
      )}
      <Article pack={pack} />
      <PodcastBlock topicId={topic.id} pack={pack} ttsReady={ttsReady} />
      <Vocabulary pack={pack} />
      <Exercises key={pack.level} pack={pack} />
      <Prep pack={pack} />
    </div>
  );
}

function Article({ pack }: { pack: LearningPack }) {
  const [active, setActive] = useState<VocabItem | null>(null);
  const terms = useMemo(() => [...pack.vocabulary].sort((a, b) => b.term.length - a.term.length), [pack.vocabulary]);
  const paragraphs = pack.article.split(/\n\s*\n/);

  function renderParagraph(text: string) {
    if (!terms.length) return text;
    const escaped = terms.map((t) => t.term.replace(/^to /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`\\b(${escaped.join("|")})\\w*`, "gi");
    const out: React.ReactNode[] = [];
    let last = 0;
    for (const m of text.matchAll(re)) {
      const item = terms.find((t) => m[0].toLowerCase().startsWith(t.term.replace(/^to /, "").toLowerCase()));
      if (!item || m.index === undefined) continue;
      out.push(text.slice(last, m.index));
      out.push(
        <button key={m.index} onClick={() => setActive(item)}
          className={`rounded-sm border-b border-dotted border-accent/60 text-left hover:bg-accent-soft ${active === item ? "bg-accent-soft" : ""}`}>
          {m[0]}
        </button>,
      );
      last = m.index + m[0].length;
    }
    out.push(text.slice(last));
    return out;
  }

  return (
    <section className="mb-16 grid gap-10 lg:grid-cols-[minmax(0,640px)_1fr]">
      <article>
        <p className="eyebrow mb-4">Articolo · {pack.level} · {pack.readingMinutes} min</p>
        <h2 className="display mb-4 text-4xl">{pack.title}</h2>
        <p className="mb-8 font-serif text-[21px] italic leading-snug text-ink-2">{pack.standfirst}</p>
        <div className="prose-ed">
          {paragraphs.map((p, i) => <p key={i}>{renderParagraph(p)}</p>)}
        </div>
      </article>
      <aside className="lg:pt-24">
        <div className="sticky top-24 rounded-2xl border border-line bg-card p-5">
          {active ? (
            <>
              <p className="eyebrow mb-2">Parola nel contesto</p>
              <p className="display text-2xl">{active.term}</p>
              <p className="mt-2 text-[14px]">{active.meaning}</p>
              <p className="mt-2 text-[13px] text-muted">IT · {active.translation}</p>
              <p className="mt-3 border-l-2 border-accent pl-3 font-serif text-[15px] italic">{active.example}</p>
            </>
          ) : (
            <p className="text-[13px] text-muted">Tocca una parola sottolineata nel testo per vedere significato, traduzione ed esempio — così la vedrà anche l'utente.</p>
          )}
        </div>
      </aside>
    </section>
  );
}

function PodcastBlock({ topicId, pack, ttsReady }: { topicId: string; pack: LearningPack; ttsReady: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function generate() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/topics/${topicId}/audio`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "podcast", level: pack.level }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Errore");
    router.refresh();
  }
  return (
    <section className="mb-16">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Podcast · {pack.podcast.hostName} & {pack.podcast.guestName}</p>
          <h3 className="display text-3xl">{pack.podcast.title}</h3>
        </div>
        <button className="btn btn-ghost" onClick={generate} disabled={!ttsReady || busy}
          title={ttsReady ? "" : "Configura ElevenLabs nelle Impostazioni"}>
          {busy ? "Genero l'audio…" : pack.podcast.audioUrl ? "Rigenera audio" : "Genera audio con voci reali"}
        </button>
      </div>
      {error && <p role="alert" className="mb-3 text-[13px] text-bad">{error}</p>}
      <PodcastPlayer podcast={pack.podcast} />
    </section>
  );
}

function Vocabulary({ pack }: { pack: LearningPack }) {
  return (
    <section className="mb-16">
      <p className="eyebrow mb-6">Vocabolario ed espressioni</p>
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {pack.vocabulary.map((v) => (
            <div key={v.term} className="border-t border-line py-4">
              <dt className="font-serif text-[20px]">{v.term}</dt>
              <dd className="mt-1 text-[13px] text-ink-2">{v.meaning}</dd>
              <dd className="text-[12px] text-muted">IT · {v.translation}</dd>
            </div>
          ))}
        </dl>
        <ul className="space-y-3">
          {pack.expressions.map((e) => (
            <li key={e.phrase} className="rounded-xl bg-accent-soft/60 p-4">
              <p className="font-serif text-[19px] italic">{e.phrase}</p>
              <p className="mt-1 text-[13px]">{e.usage}</p>
              <p className="text-[12px] text-muted">IT · {e.translation}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Exercises({ pack }: { pack: LearningPack }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const done = Object.keys(answers).length;
  const correct = pack.exercises.filter((e, i) => answers[i] === e.answer).length;
  return (
    <section className="mb-16">
      <div className="mb-6 flex items-end justify-between">
        <p className="eyebrow">Comprensione</p>
        {done > 0 && (
          <p className="text-[13px] text-muted" aria-live="polite">
            {correct}/{done} corrette{" "}
            <button className="ml-2 underline" onClick={() => setAnswers({})}>Ricomincia</button>
          </p>
        )}
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {pack.exercises.map((ex, i) => {
          const picked = answers[i];
          const answered = picked !== undefined;
          return (
            <li key={i} className="rounded-2xl border border-line bg-card p-5">
              <p className="mb-4 font-serif text-[17px] leading-snug">{ex.question}</p>
              <div className="flex flex-col gap-2">
                {ex.options.map((o, oi) => {
                  const isRight = oi === ex.answer;
                  const state = !answered ? "border-line-2 hover:border-ink" : isRight ? "border-ok bg-ok-soft" : oi === picked ? "border-bad bg-bad-soft" : "border-line opacity-60";
                  return (
                    <button key={oi} disabled={answered} onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                      className={`rounded-lg border px-3 py-2 text-left text-[14px] transition-colors ${state}`}>
                      {o}
                    </button>
                  );
                })}
              </div>
              {answered && <p className="mt-3 text-[13px] text-ink-2"><strong>{picked === ex.answer ? "Esatto." : "Non proprio."}</strong> {ex.explanation}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Prep({ pack }: { pack: LearningPack }) {
  return (
    <section className="rounded-2xl bg-ink p-8 text-paper md:p-10">
      <p className="eyebrow mb-2 !text-faint">Prep pack · speaking session</p>
      <h3 className="display mb-8 text-3xl">Per la conversazione dal vivo</h3>
      <div className="grid gap-8 md:grid-cols-3">
        <div>
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">Warm-up</p>
          <ul className="space-y-2 font-serif text-[16px]">{pack.prep.warmUp.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>
        <div>
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">Discussione</p>
          <ol className="list-decimal space-y-2 pl-4 font-serif text-[16px]">{pack.prep.discussion.map((q) => <li key={q}>{q}</li>)}</ol>
        </div>
        <div>
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">Role play</p>
          <ul className="space-y-4">
            {pack.prep.rolePlay.map((r) => (
              <li key={r.title}>
                <p className="font-serif text-[16px] italic">{r.title}</p>
                <p className="text-[13px] text-paper/75">{r.setup}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
