"use client";
import { useEffect, useState } from "react";
import { readJSON, writeJSON } from "@/lib/clientStore";
import type { WeekPack } from "@/lib/types";
import { PodcastPlayer } from "@/components/topic/PodcastPlayer";
import { TalkingScene } from "@/components/week/TalkingScene";
import { TapHint, TapText } from "@/components/week/TapText";

// Blocks shared by the Studio week workspace and the participant's weekly page.

export function EpisodeBlock({ pack }: { pack: WeekPack }) {
  return (
    <div>
      <p className="mb-1 text-[14px] text-ink-2">{pack.episode.summary}</p>
      {pack.episode.audioUrl ? <TalkingScene episode={pack.episode} /> : <PodcastPlayer podcast={pack.episode} />}
    </div>
  );
}

export function KitBlock({ pack }: { pack: WeekPack }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-[22px] border border-line bg-card p-5 md:p-6">
        <p className="mb-4 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Le frasi della settimana</p>
        <ul className="divide-y divide-line">
          {pack.kit.phrases.map((p) => (
            <li key={p.en} className="grid gap-1 py-3 sm:grid-cols-[1fr_1fr] sm:gap-4">
              <div>
                <p className="display text-[18px] leading-snug">{p.en}</p>
                <p className="text-[13px] text-muted">{p.it}</p>
              </div>
              <p className="text-[13.5px] leading-snug text-ink-2">{p.use}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-6">
        <div className="rounded-[22px] bg-[#efecff] p-5 md:p-6">
          <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Parole del tema</p>
          <ul className="space-y-2 text-[14px]">
            {pack.kit.words.map((w) => (
              <li key={w.en}><strong>{w.en}</strong> <span className="text-ink-2">· {w.it}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-[22px] bg-[#ffe9e4] p-5 md:p-6">
          <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Errori da italiani</p>
          <ul className="space-y-3 text-[14px]">
            {pack.kit.mistakes.map((m) => (
              <li key={m.wrong}>
                <p><span className="text-ink/50 line-through">{m.wrong}</span> → <strong>{m.right}</strong></p>
                <p className="text-[13px] text-ink-2">{m.why}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: "ascolto", title: "Hai capito l'audio?" },
  { id: "mossa", title: "La mossa della settimana" },
  { id: "errori", title: "Gli errori da italiani" },
  { id: "parole", title: "Le parole" },
] as const;

export function ExercisesBlock({ pack }: { pack: WeekPack }) {
  const [answers, setAnswersState] = useState<Record<number, number>>({});
  // Answers stay on this device, per lesson, so a reload or coming back later keeps them.
  // The key includes updatedAt: if the lesson is edited, old answers would point at different questions.
  const key = `et-ex:${pack.id}:${pack.updatedAt}`;
  useEffect(() => setAnswersState(readJSON<Record<number, number>>(key, {})), [key]);
  const setAnswers = (next: Record<number, number> | ((a: Record<number, number>) => Record<number, number>)) =>
    setAnswersState((cur) => { const v = typeof next === "function" ? next(cur) : next; writeJSON(key, v); return v; });
  const done = Object.keys(answers).length;
  const correct = pack.exercises.filter((e, i) => answers[i] === e.answer).length;
  const total = pack.exercises.length;
  // Older packs have no sections: show them as one group.
  const groups = pack.exercises.some((e) => e.section)
    ? SECTIONS.map((s) => ({ title: s.title, items: pack.exercises.map((e, i) => ({ e, i })).filter((x) => x.e.section === s.id) })).filter((g) => g.items.length)
    : [{ title: "", items: pack.exercises.map((e, i) => ({ e, i })) }];
  return (
    <div>
      <p className="mb-4 text-[13px] text-muted" aria-live="polite">
        {total} esercizi · circa {Math.max(5, Math.round(total * 1.1))} minuti
        {done > 0 && <> · {correct}/{done} corrette <button className="ml-2 underline" onClick={() => setAnswers({})}>Ricomincia</button></>}
      </p>
      <div className="space-y-7">
        {groups.map((g) => (
          <section key={g.title || "all"}>
            {g.title && <h4 className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">{g.title}</h4>}
            <ol className="grid gap-4 md:grid-cols-2">
              {g.items.map(({ e: ex, i }) => {
                const picked = answers[i];
                const answered = picked !== undefined;
                return (
                  <li key={i} className="rounded-[22px] border border-line bg-card p-5">
                    <p className="mb-4 text-[15.5px] font-semibold leading-snug">{ex.question}</p>
                    <div className="flex flex-col gap-2">
                      {ex.options.map((o, oi) => {
                        const isRight = oi === ex.answer;
                        const state = !answered ? "border-line-2 hover:border-ink" : isRight ? "border-ok bg-ok-soft" : oi === picked ? "border-bad bg-bad-soft" : "border-line opacity-60";
                        return (
                          <button key={oi} disabled={answered} onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                            className={`rounded-xl border px-3 py-2 text-left text-[14px] transition-colors ${state}`}>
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
        ))}
      </div>
    </div>
  );
}

export function QuestionsBlock({ pack }: { pack: WeekPack }) {
  return (
    <>
    <TapHint className="mb-3" />
    <ol className="grid gap-3 md:grid-cols-3">
      {pack.questions.map((q, i) => (
        <li key={q} className="rounded-[22px] bg-ink p-5 text-paper">
          <p className="display mb-2 text-[15px] text-lime">0{i + 1}</p>
          <p className="display text-[19px] leading-snug text-paper"><TapText text={q} /></p>
        </li>
      ))}
    </ol>
    </>
  );
}

export function ReadingBlock({ pack }: { pack: WeekPack }) {
  if (!pack.reading) return null;
  const words = pack.reading.text.split(/\s+/).length;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <article className="rounded-[22px] border border-line bg-card p-6 md:p-8">
        <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{words} parole · circa {Math.max(3, Math.round(words / 90))} minuti</p>
        <TapHint className="mb-4" />
        <h3 className="display mb-5 text-[26px] leading-tight"><TapText text={pack.reading.title} /></h3>
        <div className="space-y-4 font-serif text-[16.5px] leading-[1.75]">
          {pack.reading.text.split(/\n\s*\n/).map((para, i) => <p key={i}><TapText text={para} /></p>)}
        </div>
      </article>
      <aside className="content-start rounded-[22px] bg-[#efecff] p-5 md:p-6">
        <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Glossario</p>
        <ul className="space-y-2 text-[14px]">
          {pack.reading.glossary.map((g) => <li key={g.en}><strong>{g.en}</strong> <span className="text-ink-2">· {g.it}</span></li>)}
        </ul>
      </aside>
    </div>
  );
}

export function VoiceNoteBlock({ pack }: { pack: WeekPack }) {
  if (!pack.voicePrompt) return null;
  return (
    <div className="flex flex-col gap-3 rounded-[22px] bg-[#eefadd] p-5 sm:flex-row sm:items-center md:p-6">
      <span aria-hidden className="display grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lime text-[16px]">60″</span>
      <div>
        <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Facoltativo · 60 secondi</p>
        <p className="text-[15.5px] leading-snug">{pack.voicePrompt}</p>
      </div>
    </div>
  );
}
