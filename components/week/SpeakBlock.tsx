"use client";
import { useEffect, useRef, useState } from "react";
import type { WeekPack } from "@/lib/types";

// "Parla tu": answer one of Thursday's questions out loud, listen back, get private feedback.
// The recording never leaves the browser except to be transcribed; nothing is saved.

type Feedback = {
  transcript: string;
  wentWell: string[];
  corrections: { said: string; better: string; why: string }[];
  movesUsed: string[];
  tryNext: string;
};
type Phase = "idle" | "recording" | "recorded" | "sending" | "done";

const MAX_SECONDS = 120;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]) if (MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

export function SpeakBlock({ pack }: { pack: WeekPack }) {
  const [q, setQ] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fb, setFb] = useState<Feedback | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { if (phase === "recording" && seconds >= MAX_SECONDS) stop(); }, [phase, seconds]);

  async function start() {
    setError(null); setFb(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Il tuo browser non permette di registrare. Prova con Chrome o Safari aggiornati."); return;
    }
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { setError("Serve il permesso del microfono: consentilo dal browser e riprova."); return; }
    const mime = pickMime();
    const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: BlobPart[] = [];
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const b = new Blob(chunks, { type: r.mimeType || "audio/webm" });
      setBlob(b); setUrl(URL.createObjectURL(b)); setPhase("recorded");
    };
    rec.current = r;
    r.start();
    setSeconds(0); setPhase("recording");
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function stop() {
    if (timer.current) clearInterval(timer.current);
    if (rec.current?.state === "recording") rec.current.stop();
  }
  function reset() { setBlob(null); setUrl(null); setFb(null); setError(null); setPhase("idle"); setSeconds(0); }

  async function send() {
    if (!blob) return;
    setPhase("sending"); setError(null);
    const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
    const form = new FormData();
    form.append("audio", new File([blob], `answer.${ext}`, { type: blob.type }));
    form.append("question", String(q));
    try {
      const res = await fetch(`/api/weeks/${pack.id}/speak`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Qualcosa non ha funzionato.");
      setFb(data); setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Qualcosa non ha funzionato."); setPhase("recorded");
    }
  }

  const tips = pack.kit.phrases.slice(0, 3);

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-card">
      <div className="bg-[#eefadd] p-5 md:p-7">
        <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Parla tu · 1–2 minuti · solo tu lo senti</p>
        <p className="mt-1 text-[15px] leading-snug text-ink-2">
          Scegli una domanda, rispondi a voce e riascoltati. Poi, se vuoi, ricevi un feedback: cosa hai detto bene, le correzioni che contano, una frase da provare giovedì.
        </p>

        <div className="mt-4 grid gap-2 md:grid-cols-3" role="radiogroup" aria-label="Domanda">
          {pack.questions.map((text, i) => (
            <button key={i} role="radio" aria-checked={q === i} disabled={phase === "recording" || phase === "sending"}
              onClick={() => { setQ(i); if (phase === "done") reset(); }}
              className={`rounded-2xl border px-4 py-3 text-left text-[14.5px] leading-snug transition-colors ${q === i ? "border-ink bg-card" : "border-transparent bg-card/60 hover:bg-card"}`}>
              <span className="display mr-1 text-[13px] text-ink-2">0{i + 1}</span> {text}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[auto_1fr] md:items-center md:p-7">
        {/* Record button */}
        <div className="flex items-center gap-4">
          {phase === "recording" ? (
            <button onClick={stop} aria-label="Ferma la registrazione"
              className="relative grid h-20 w-20 place-items-center rounded-full bg-coral text-ink">
              <span aria-hidden className="absolute inset-0 rounded-full bg-coral animate-ping-soft" />
              <span aria-hidden className="relative h-6 w-6 rounded-[6px] bg-ink" />
            </button>
          ) : (
            <button onClick={start} disabled={phase === "sending"} aria-label={blob ? "Registra di nuovo" : "Inizia a registrare"}
              className="grid h-20 w-20 place-items-center rounded-full bg-ink text-lime transition-transform hover:scale-105 disabled:opacity-40">
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </button>
          )}
          <div>
            <p className="display text-[22px] tabular-nums">{fmt(seconds)}</p>
            <p className="text-[12.5px] text-muted">
              {phase === "recording" ? "Sto registrando… premi per fermare" : blob ? "Registrazione pronta" : `Premi e parla (max ${MAX_SECONDS / 60} minuti)`}
            </p>
          </div>
        </div>

        {/* Right side: phrases while speaking, then playback and actions */}
        <div>
          {(phase === "idle" || phase === "recording") && (
            <div>
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Prova a usare</p>
              <ul className="flex flex-wrap gap-2">
                {tips.map((p) => <li key={p.en} className="rounded-full bg-lilac px-3 py-1.5 text-[14px] font-semibold">{p.en}</li>)}
              </ul>
            </div>
          )}
          {(phase === "recorded" || phase === "sending" || phase === "done") && url && (
            <div className="flex flex-col gap-3">
              <audio src={url} controls className="w-full max-w-[420px]" />
              {phase !== "done" && (
                <div className="flex flex-wrap gap-2">
                  <button onClick={send} disabled={phase === "sending"}
                    className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-paper disabled:opacity-60">
                    {phase === "sending" ? "Ascolto e preparo il feedback…" : "Ricevi il feedback"}
                  </button>
                  <button onClick={reset} disabled={phase === "sending"} className="rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink-2 hover:text-ink">
                    Rifai
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {error && <p role="alert" className="mx-5 mb-5 rounded-xl bg-bad-soft px-4 py-3 text-[14px] text-bad md:mx-7">{error}</p>}

      {fb && (
        <div className="animate-rise border-t border-line p-5 md:p-7">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[22px] bg-lime-soft p-5">
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Cosa hai fatto bene</p>
              <ul className="space-y-2 text-[15px] leading-snug">{fb.wentWell.map((w) => <li key={w}>{w}</li>)}</ul>
              {fb.movesUsed.length > 0 && (
                <p className="mt-3 text-[13.5px] text-ink-2">Frasi della settimana che hai usato: {fb.movesUsed.map((m) => <strong key={m} className="mr-1">“{m}”</strong>)}</p>
              )}
            </div>
            <div className="rounded-[22px] bg-[#ffe9e4] p-5">
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">
                {fb.corrections.length ? "Da sistemare" : "Correzioni"}
              </p>
              {fb.corrections.length ? (
                <ul className="space-y-3 text-[14.5px]">
                  {fb.corrections.map((c) => (
                    <li key={c.said}>
                      <p><span className="text-ink/50 line-through">{c.said}</span> → <strong>{c.better}</strong></p>
                      <p className="text-[13px] text-ink-2">{c.why}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-[14.5px]">Niente di importante da correggere. Bravo/a.</p>}
            </div>
          </div>
          <p className="mt-5 rounded-[22px] bg-ink px-5 py-4 text-[15px] text-paper"><span className="font-bold text-lime">Giovedì prova così: </span>{fb.tryNext}</p>
          <details className="mt-4 text-[14px]">
            <summary className="cursor-pointer font-semibold text-ink-2">Cosa abbiamo sentito</summary>
            <p className="mt-2 font-serif text-[16px] leading-relaxed text-ink-2">{fb.transcript}</p>
          </details>
          <button onClick={reset} className="mt-4 text-[13.5px] font-semibold underline underline-offset-4">Rispondi a un&apos;altra domanda</button>
        </div>
      )}
    </div>
  );
}
