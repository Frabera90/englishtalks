"use client";
import { useEffect, useRef, useState } from "react";
import { readJSON, writeJSON } from "@/lib/clientStore";
import { WORDS_KEY, type SavedWord } from "@/components/week/TapText";

/** "Mandami il link": the member writes their email and receives the access link. */
export function AreaLogin({ expired }: { expired?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError(null);
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    const res = await fetch("/api/area/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    if (!res?.ok) { setError((await res?.json().catch(() => null))?.error ?? "Qualcosa non ha funzionato. Riprova."); setState("idle"); return; }
    setState("sent");
  }
  if (state === "sent")
    return (
      <div className="rounded-[22px] bg-lime-soft p-6" aria-live="polite">
        <p className="display text-[26px]">Controlla la tua email.</p>
        <p className="mt-2 text-[15px] text-ink-2">Se sei iscritto, ti abbiamo mandato il link per entrare. Aprilo da questo dispositivo: vale 30 giorni. Non arriva? Guarda nello spam o scrivici.</p>
      </div>
    );
  return (
    <form onSubmit={submit} className="rounded-[22px] bg-card p-6 shadow-[0_1px_0_rgba(24,60,54,0.06)]">
      {expired && <p className="mb-4 rounded-xl bg-coral/25 px-3 py-2 text-[14px] font-semibold">Il link è scaduto o non è valido: chiedine uno nuovo qui sotto.</p>}
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-bold">La tua email di iscrizione</span>
        <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="nome@esempio.it" className="field" />
      </label>
      {error && <p className="mt-3 text-[14px] font-semibold text-bad" role="alert">{error}</p>}
      <button className="btn btn-primary mt-4 w-full justify-center" disabled={state === "sending"}>{state === "sending" ? "Invio…" : "Mandami il link per entrare"}</button>
      <p className="mt-3 text-[12.5px] text-muted">Niente password: ricevi un link personale via email.</p>
    </form>
  );
}

/** Personal notes for one lesson, saved in the account (on blur and after a pause). */
export function NotesBox({ lessonId, initial }: { lessonId: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState<"" | "saving" | "saved" | "error">("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = useRef(initial);
  async function save(v: string) {
    if (v === last.current) return;
    setSaved("saving");
    const res = await fetch("/api/area/notes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lessonId, text: v }) }).catch(() => null);
    if (res?.ok) { last.current = v; setSaved("saved"); } else setSaved("error");
  }
  return (
    <label className="mt-3 block">
      <span className="mb-1 flex items-center justify-between text-[12px] font-bold text-muted">
        I tuoi appunti
        <span aria-live="polite">{saved === "saving" ? "Salvo…" : saved === "saved" ? "Salvati" : saved === "error" ? "Non salvati: riprova" : ""}</span>
      </span>
      <textarea value={text} rows={3} maxLength={5000} placeholder="Parole nuove, frasi da usare giovedì, cosa vuoi chiedere al tutor…"
        onChange={(e) => { setText(e.target.value); if (timer.current) clearTimeout(timer.current); const v = e.target.value; timer.current = setTimeout(() => save(v), 1200); }}
        onBlur={() => save(text)}
        className="w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[16px] leading-snug outline-none focus:border-ink" />
    </label>
  );
}

/** Brings the words saved on this device into the account and the account's words onto this device. */
export function WordsSync({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  useEffect(() => {
    const local = readJSON<SavedWord[]>(WORDS_KEY, []);
    fetch("/api/area/words", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ words: local }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { words?: SavedWord[] } | null) => {
        if (!d?.words) return;
        writeJSON(WORDS_KEY, d.words);
        setCount(d.words.length);
      })
      .catch(() => {});
  }, []);
  return (
    <a href="/parole" className="flex items-center justify-between rounded-[22px] bg-lilac px-5 py-4 hover:brightness-[0.98]">
      <span>
        <span className="display block text-[22px] leading-tight">Le mie parole</span>
        <span className="text-[13.5px] text-ink-2">Salvate su tutti i tuoi dispositivi</span>
      </span>
      <span className="rounded-full bg-paper px-3 py-1 text-[14px] font-extrabold">{count}</span>
    </a>
  );
}
