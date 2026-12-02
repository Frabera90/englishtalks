"use client";
import { useEffect, useRef, useState } from "react";
import type { Bookable } from "@/data/sessions";

const LEVELS = ["B1", "B2", "C1", "A2", "Non so"] as const;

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

  useEffect(() => {
    const d = dialog.current;
    const onClose = () => { setState("idle"); setError(null); };
    d?.addEventListener("close", onClose);
    return () => d?.removeEventListener("close", onClose);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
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
              <p className="display mb-2 text-[24px]">Il tuo posto è <em>riservato.</em></p>
              <p className="text-[14px] text-ink-2">
                {session.when
                  ? <>Ti scriviamo entro 48 ore con il link alla sessione e il pagamento. Intanto segna la data: {session.when}.</>
                  : <>Ti scriviamo entro 48 ore con la data, il link alla sessione e il pagamento. Nel frattempo non devi fare nulla.</>}
              </p>
              <button type="button" className="btn btn-primary mt-6" onClick={() => dialog.current?.close()}>Perfetto</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-[13px] text-muted">
                {session.when
                  ? <>{session.when}. Online, 60 minuti. Lascia i tuoi dati: ti mandiamo il link e il pagamento. Paghi solo dopo la conferma.</>
                  : <>Le date del primo ciclo sono in via di definizione: lascia i tuoi dati e ti riserviamo un posto. Il pagamento avviene solo dopo la conferma.</>}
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
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold">Giorni e orari preferiti <span className="font-medium text-muted">(facoltativo)</span></span>
                <input name="note" maxLength={500} placeholder="Es. martedì o giovedì sera" className="field" />
              </label>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
              <button className="btn btn-lime w-full justify-center !py-3" disabled={state === "sending"}>
                {state === "sending" ? "Invio…" : "Riserva il mio posto"}
              </button>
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
