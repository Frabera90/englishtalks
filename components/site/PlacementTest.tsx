"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PLACEMENT, SELF_CHECK, scorePlacement } from "@/data/placement";
import { BOOKABLES, nextOpenTalk, openTalkBookable, type Bookable } from "@/data/sessions";
import { BookButton } from "./forms";

// The placement test, one question at a time. Runs in the browser: no AI, nothing saved
// until the person decides to book (then the result travels with the request).

const RESULT_COPY = {
  A2: {
    title: "Sei vicino al B1.",
    body: "Capisci le frasi di tutti i giorni, ma un'ora di conversazione di lavoro oggi sarebbe faticosa. Il club e le Open Talks partono dal B1, perché si parla dal primo minuto. Lasciaci la tua email: ti avvisiamo quando apriamo un percorso per arrivarci. Intanto, ascoltare podcast in inglese sul tuo lavoro è il modo più rapido per fare il salto.",
  },
  B1: {
    title: "Il tuo gruppo è il B1.",
    body: "Ti fai capire e segui le conversazioni, ma quando tocca a te cerchi le parole e semplifichi quello che pensi. È esattamente il punto da cui parte il gruppo B1: frasi pronte per le situazioni di lavoro, tanto spazio per parlare e correzioni gentili.",
  },
  B2: {
    title: "Il tuo gruppo è il B2.",
    body: "Hai una buona base e reggi una discussione. Ti manca la scioltezza: dire quello che pensi con le sfumature giuste, senza tradurre dall'italiano. Il gruppo B2 lavora su questo, con temi più aperti e più discussione.",
  },
};

export function PlacementTest({ openTalk: fromServer }: { openTalk?: Bookable } = {}) {
  const [step, setStep] = useState(0); // 0 intro, 1..n questions, then self-check, then result
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [self, setSelf] = useState<Record<string, number>>({});
  const total = PLACEMENT.length + SELF_CHECK.length;
  const done = step > total;
  const result = useMemo(() => (done ? scorePlacement(answers, self) : null), [done, answers, self]);
  const season = BOOKABLES.find((b) => b.id === "season-s1")!;
  const fallback = nextOpenTalk();
  const openTalk = fromServer ?? (fallback ? openTalkBookable(fallback) : undefined);

  if (step === 0)
    return (
      <div className="rounded-[30px] bg-lilac p-7 md:p-10">
        <p className="eyebrow mb-3">5 minuti · 18 domande · gratis</p>
        <h1 className="display text-[40px] leading-[1.02] md:text-[56px]">Qual è il tuo <em>gruppo?</em></h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-2">
          Nel club ogni gruppo è dello stesso livello, così nessuno resta indietro e nessuno si annoia.
          Sedici domande sull&apos;inglese del lavoro, dalle più facili alle più difficili, e due su come ti senti quando parli. Niente trabocchetti: se non sai, scegli quella che ti suona meglio.
        </p>
        <button className="btn btn-primary mt-7" onClick={() => setStep(1)}>Inizia il test <span aria-hidden>→</span></button>
      </div>
    );

  if (!done) {
    const isSelf = step > PLACEMENT.length;
    const item = isSelf ? null : PLACEMENT[step - 1];
    const check = isSelf ? SELF_CHECK[step - PLACEMENT.length - 1] : null;
    const pick = (i: number) => {
      if (item) setAnswers((a) => ({ ...a, [item.id]: i }));
      if (check) setSelf((s) => ({ ...s, [check.id]: i }));
      setStep((n) => n + 1);
    };
    return (
      <div className="rounded-[30px] border border-line bg-card p-7 md:p-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="eyebrow">{item ? item.part : "Come parli"} · {step} di {total}</p>
          {step > 1 && <button className="text-[13px] font-semibold text-muted underline underline-offset-4" onClick={() => setStep((n) => n - 1)}>Indietro</button>}
        </div>
        <div className="mb-8 h-2 overflow-hidden rounded-full bg-paper-2" aria-hidden>
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${((step - 1) / total) * 100}%` }} />
        </div>
        {item?.context && <p className="mb-3 text-[15px] text-ink-2">{item.context}</p>}
        <h2 className="display mb-6 text-[26px] leading-snug md:text-[32px]">
          {item ? item.prompt.split("___").map((part, i, all) => (
            <span key={i}>{part}{i < all.length - 1 && <span className="mx-1 inline-block min-w-[80px] border-b-[3px] border-ink align-baseline">&nbsp;</span>}</span>
          )) : check!.prompt}
        </h2>
        <div className="grid gap-2.5" role="radiogroup" aria-label="Risposte">
          {(item ? item.options : check!.options).map((o, i) => {
            const chosen = item ? answers[item.id] === i : self[check!.id] === i;
            return (
              <button key={i} role="radio" aria-checked={chosen} onClick={() => pick(i)}
                className={`rounded-2xl border-[1.5px] px-5 py-3.5 text-left text-[16px] transition-colors ${chosen ? "border-ink bg-lime" : "border-line-2 hover:border-ink"}`}>
                {o}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const r = result!;
  const copy = RESULT_COPY[r.level];
  const note = `Test di livello: ${r.level}${r.strong ? " (sopra il B2)" : ""}, ${r.score}/${r.total}`;
  return (
    <div className="rounded-[30px] bg-ink p-7 text-paper md:p-10">
      <p className="eyebrow mb-3 !text-lime">Il tuo risultato · {r.score} risposte giuste su {r.total}</p>
      <p className="display text-[120px] leading-none text-lime md:text-[160px]">{r.level}</p>
      <h2 className="display mt-2 text-[34px] text-paper md:text-[44px]">{copy.title}</h2>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-paper/85">{copy.body}</p>
      {r.strong && (
        <p className="mt-3 max-w-2xl text-[15px] text-paper/85">
          Sei anche sopra il B2: nel gruppo B2 ti troverai bene, e il tutor ti darà sfide in più. Stiamo preparando un gruppo avanzato (C1–C2): se vuoi, ti avvisiamo quando apre.
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {r.level === "A2" ? (
          <BookButton session={BOOKABLES.find((b) => b.id === "waitlist-a2")!} label="Avvisami" className="btn btn-lime" defaultLevel="A2" extraNote={note} />
        ) : (
          <>
            <BookButton session={season} label={`Entra nel gruppo ${r.level}`} className="btn btn-lime" defaultLevel={r.level} extraNote={note} />
            {openTalk && <BookButton session={openTalk} label="Prima prova un'Open Talk gratuita" className="btn btn-ghost !border-paper !text-paper" defaultLevel={r.level} extraNote={note} />}
            {r.strong && <BookButton session={BOOKABLES.find((b) => b.id === "waitlist-advanced")!} label="Avvisami per il gruppo avanzato" className="btn btn-ghost !border-paper !text-paper" defaultLevel="C1" extraNote={note} />}
          </>
        )}
      </div>
      <p className="mt-6 text-[13px] text-paper/70">
        Il test misura quanto capisci; il club allena il parlato. Nella prima sessione il tutor conferma il gruppo giusto per te.
        <button className="ml-2 underline underline-offset-4" onClick={() => { setAnswers({}); setSelf({}); setStep(0); }}>Rifai il test</button>
        <Link href="/" className="ml-3 underline underline-offset-4">Torna al sito</Link>
      </p>
    </div>
  );
}
