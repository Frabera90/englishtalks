"use client";
import { useEffect, useRef, useState } from "react";
import type { Bookable } from "@/data/sessions";

const LEVELS = ["B1", "B2", "C1", "C2", "A2", "Non so"] as const;

const trialUrl = (level: string) => `/prova?livello=${level === "B1" || level === "A2" ? "B1" : "B2"}`;

/** "Book your seat": until payments are live, this collects a seat request we confirm by email. */
export function BookButton({ session, className = "", label = "Book your seat", defaultLevel, extraNote }: {
  session: Bookable; className?: string; label?: string;
  /** Pre-selects the level (e.g. from the placement test). */
  defaultLevel?: (typeof LEVELS)[number];
  /** Appended to the request, e.g. the placement test result. */
  extraNote?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [waitlisted, setWaitlisted] = useState(session.status === "full");
  const [level, setLevel] = useState<string>(defaultLevel ?? "B1");
  const kind = session.kind;

  useEffect(() => {
    const d = dialog.current;
    const onClose = () => { setState("idle"); setError(null); setWaitlisted(session.status === "full"); };
    d?.addEventListener("close", onClose);
    return () => d?.removeEventListener("close", onClose);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLevel(String(f.get("level") ?? "B1"));
    setState("sending");
    setError(null);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "session",
        sessionId: session.id,
        name: f.get("name"),
        email: f.get("email"),
        level: f.get("level"),
        note: [extraNote, f.get("note")].filter(Boolean).join(" · ") || undefined,
        website: f.get("website") || undefined,
      }),
    }).catch(() => null);
    if (!res?.ok) {
      setError((await res?.json().catch(() => null))?.error ?? "Qualcosa non ha funzionato. Riprova tra poco.");
      setState("idle");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (data?.waitlist) setWaitlisted(true);
    setState("done");
  }

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className || "btn btn-primary"}>
        {label} <span aria-hidden>→</span>
      </button>
      <dialog ref={dialog} aria-labelledby={`dlg-${session.id}`}
        className="m-auto w-[min(92vw,460px)] rounded-3xl bg-paper p-0 text-ink shadow-[0_40px_80px_-30px_rgba(24,60,54,0.45)] backdrop:bg-ink/40">
        <div className="p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{session.eyebrow}</p>
              <h3 id={`dlg-${session.id}`} className="display text-[28px]">{session.title}</h3>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Chiudi" className="rounded-full px-2 text-[20px] text-muted hover:text-ink">×</button>
          </div>
          {state === "done" ? (
            <div aria-live="polite">
              {kind === "trial" ? (
                <>
                  <p className="display mb-2 text-[24px]">Ecco la tua <em>settimana di prova.</em></p>
                  <p className="text-[14px] text-ink-2">Audio, frasi, esercizi, le domande del giovedì e &quot;Parla tu&quot;: quello che trovi nel club ogni lunedì.</p>
                  <a href={trialUrl(level)} className="btn btn-lime mt-6">Apri la settimana <span aria-hidden>→</span></a>
                </>
              ) : waitlisted ? (
                <>
                  <p className="display mb-2 text-[24px]">Sei in <em>lista d&apos;attesa.</em></p>
                  <p className="text-[14px] text-ink-2">Questa serata è piena. Se si libera un posto o apriamo una nuova data, ti scriviamo per primo.</p>
                  <button type="button" className="btn btn-primary mt-6" onClick={() => dialog.current?.close()}>Va bene</button>
                </>
              ) : kind === "openTalk" ? (
                <>
                  <p className="display mb-2 text-[24px]">Il tuo posto è <em>riservato.</em></p>
                  <p className="text-[14px] text-ink-2">È gratis. Il giorno prima ti mandiamo il link della call. Intanto segna la data: {session.when}.</p>
                  <a href={`/open-talk/${session.id}`} className="btn btn-lime mt-6">Preparati: frasi e domande <span aria-hidden>→</span></a>
                </>
              ) : (
                <>
                  <p className="display mb-2 text-[24px]">Ci siamo <em>segnati tutto.</em></p>
                  <p className="text-[14px] text-ink-2">Ti scriviamo entro 48 ore. Nel frattempo non devi fare nulla.</p>
                  <button type="button" className="btn btn-primary mt-6" onClick={() => dialog.current?.close()}>Perfetto</button>
                </>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-[13px] text-muted">
                {kind === "trial"
                  ? <>Una settimana vera del club, da fare da solo: si apre subito al tuo livello. Lasciaci nome ed email.</>
                  : kind === "openTalk"
                    ? (session.status === "full"
                      ? <>{session.when}. Questa serata è piena: lascia i tuoi dati e ti scriviamo se si libera un posto o apriamo una nuova data.</>
                      : <>{session.when}. Online, 60 minuti, gratis. Massimo 5 persone con un tutor: ti mandiamo il link il giorno prima.</>)
                    : kind === "waitlist"
                      ? <>Lascia i tuoi dati: ti scriviamo appena apre.</>
                      : session.id.startsWith("week-")
                        ? <>Si parte a gennaio: lascia i tuoi dati e ti riserviamo un posto. La prima sessione è gratis; dalla seconda paghi solo dopo la conferma della data.</>
                        : <>Lascia i tuoi dati: ti scriviamo entro 48 ore.</>}
              </p>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold">Nome</span>
                <input name="name" required minLength={2} autoComplete="given-name" className="field" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold">Email</span>
                <input name="email" type="email" required autoComplete="email" className="field" />
              </label>
              <fieldset>
                <legend className="mb-1.5 text-[12px] font-bold">Il tuo livello di inglese</legend>
                <div className="flex flex-wrap gap-1.5">
                  {LEVELS.map((l, i) => (
                    <label key={l} className="cursor-pointer">
                      <input type="radio" name="level" value={l} defaultChecked={defaultLevel ? l === defaultLevel : i === 1} className="peer sr-only" />
                      <span className="inline-block rounded-full border-[1.5px] border-line-2 px-3 py-1 text-[12px] font-bold peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                        {l}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {kind !== "trial" && kind !== "openTalk" && <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold">Giorni e orari preferiti <span className="font-medium text-muted">(facoltativo)</span></span>
                <input name="note" maxLength={500} placeholder="Es. martedì o giovedì sera" className="field" />
              </label>}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
              <button className="btn btn-lime w-full justify-center !py-3" disabled={state === "sending"}>
                {state === "sending" ? "Invio…" : kind === "trial" ? "Apri la settimana di prova" : waitlisted ? "Mettimi in lista d'attesa" : kind === "waitlist" ? "Avvisami" : "Riserva il mio posto"}
              </button>
              <p className="text-[11.5px] leading-snug text-muted">Usiamo nome ed email solo per questa richiesta e per scriverti di English Talks. <a href="/privacy" target="_blank" className="underline">Privacy</a></p>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError(null);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "newsletter", email: f.get("email"), website: f.get("website") || undefined }),
    }).catch(() => null);
    if (!res?.ok) {
      setError((await res?.json().catch(() => null))?.error ?? "Riprova tra poco.");
      setState("idle");
      return;
    }
    setState("done");
  }
  if (state === "done") return <p aria-live="polite" className="font-bold">Fatto. Ci sentiamo nella prossima edizione.</p>;
  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor="nl-email">La tua email</label>
      <input id="nl-email" name="email" type="email" required placeholder="La tua email" autoComplete="email" className="field !rounded-full !bg-white" />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button className="btn btn-primary shrink-0 justify-center" disabled={state === "sending"}>
        {state === "sending" ? "Invio…" : "Iscriviti"} <span aria-hidden>→</span>
      </button>
      {error && <p role="alert" className="text-[13px] text-bad sm:absolute sm:mt-12">{error}</p>}
    </form>
  );
}
