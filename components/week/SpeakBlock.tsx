"use client";
import { useEffect, useRef, useState } from "react";
import type { WeekPack } from "@/lib/types";
import { checkAnswer, norm, type Check } from "@/lib/speakCheck";
import { deleteRecording, getRecording, putRecording } from "@/lib/clientStore";

// "Parla tu": answer one of Thursday's questions out loud, listen back, see what you did.
// Everything runs in the browser: its own speech recognition, fixed checks against the week's kit,
// and a model answer written once in the Studio. No AI is called. The last attempt for each question
// (recording, transcript, feedback) is kept on this device in IndexedDB, never uploaded.

type Phase = "idle" | "recording" | "done";
type SavedAttempt = { blob: Blob; seconds: number; transcript: string; check: Check; at: string };
const MAX_SECONDS = 120;
const GOAL = 120; // seconds of speaking a day, before Thursday's session
const LOG_KEY = "et-speak-log";
type Log = Record<string, number>;
const dayKey = (d = new Date()) => d.toLocaleDateString("sv-SE");
function readLog(): Log { try { return JSON.parse(localStorage.getItem(LOG_KEY) || "{}"); } catch { return {}; } }
function streakOf(log: Log) {
  const d = new Date();
  if ((log[dayKey(d)] ?? 0) < GOAL) d.setDate(d.getDate() - 1);
  let n = 0;
  while ((log[dayKey(d)] ?? 0) >= GOAL) { n += 1; d.setDate(d.getDate() - 1); }
  return n;
}
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

type Rec = { start(): void; stop(): void; abort(): void; continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

function recognitionCtor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]) if (MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

/** Highlights the week's phrases inside a model answer. */
function Highlighted({ text, phrases }: { text: string; phrases: string[] }) {
  const cores = phrases.map((p) => p.split("/")[0].replace(/\(.*?\)/g, "").replace(/…|\.\.\./g, "").trim().replace(/[,.!?]+$/, "")).filter((c) => c.split(" ").length >= 2);
  if (!cores.length) return <>{text}</>;
  const re = new RegExp(`(${cores.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(re).map((part, i) => (i % 2 ? <mark key={i} className="rounded bg-lime px-0.5 text-ink">{part}</mark> : part))}</>;
}

export function SpeakBlock({ pack }: { pack: WeekPack }) {
  const [q, setQ] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const [result, setResult] = useState<{ check: Check; transcript: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canRecognise, setCanRecognise] = useState(true);
  const [log, setLog] = useState<Log>({});
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const recKey = useRef("");
  const blobRef = useRef<Blob | null>(null);
  const pending = useRef<Omit<SavedAttempt, "blob"> | null>(null);

  const media = useRef<MediaRecorder | null>(null);
  const recog = useRef<Rec | null>(null);
  const finals = useRef<string[]>([]);
  const interim = useRef("");
  const lastHeard = useRef(0);
  const pauses = useRef(0);
  const recording = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);

  useEffect(() => setCanRecognise(Boolean(recognitionCtor())), []);
  useEffect(() => setLog(readLog()), []);

  // Show the last attempt saved on this device for the chosen question.
  useEffect(() => {
    if (phase !== "idle") return;
    let gone = false;
    const key = `${pack.id}:${q}`;
    void getRecording<SavedAttempt>(key).then((a) => {
      if (gone || !a?.blob) return;
      setUrl(URL.createObjectURL(a.blob));
      setResult({ check: a.check, transcript: a.transcript });
      setSeconds(a.seconds);
      setSavedAt(a.at);
      setPhase("done");
    });
    return () => { gone = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, pack.id]);

  /** Saves the attempt once both the audio file and the feedback are ready (they arrive in either order). */
  function trySave() {
    if (!blobRef.current || !pending.current) return;
    const attempt: SavedAttempt = { blob: blobRef.current, ...pending.current };
    blobRef.current = null; pending.current = null;
    void putRecording(recKey.current, attempt).then(() => setSavedAt(attempt.at));
  }
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => () => {
    recording.current = false;
    if (timer.current) clearInterval(timer.current);
    recog.current?.abort();
    media.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  function startRecognition() {
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      const now = Date.now();
      if (lastHeard.current && now - lastHeard.current > 2500) pauses.current += 1;
      lastHeard.current = now;
      let partial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finals.current.push(res[0].transcript.trim());
        else partial += res[0].transcript;
      }
      interim.current = partial;
      setLive([...finals.current, partial].join(" ").trim());
    };
    r.onerror = (e) => { if (e.error === "not-allowed") setError("Serve il permesso del microfono: consentilo dal browser e riprova."); };
    // Browsers stop listening after a silence: restart while we are still recording.
    r.onend = () => { if (recording.current) { try { r.start(); } catch { /* already running */ } } };
    recog.current = r;
    try { r.start(); } catch { /* ignore */ }
  }

  async function start() {
    setError(null); setResult(null); setLive("");
    if (!navigator.mediaDevices?.getUserMedia) { setError("Il tuo browser non permette di registrare. Prova con Chrome o Safari aggiornati."); return; }
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { setError("Serve il permesso del microfono: consentilo dal browser e riprova."); return; }

    if (url) { URL.revokeObjectURL(url); setUrl(null); }
    if (typeof MediaRecorder !== "undefined") {
      const mime = pickMime();
      const m = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: BlobPart[] = [];
      m.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      m.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: m.mimeType || "audio/webm" });
        setUrl(URL.createObjectURL(blob));
        blobRef.current = blob;
        trySave();
      };
      media.current = m;
      m.start();
    }
    finals.current = []; interim.current = ""; pauses.current = 0; lastHeard.current = 0;
    recKey.current = `${pack.id}:${q}`; blobRef.current = null; pending.current = null; setSavedAt(null);
    recording.current = true;
    startRecognition();
    secondsRef.current = 0; setSeconds(0); setPhase("recording");
    timer.current = setInterval(() => { secondsRef.current += 1; setSeconds(secondsRef.current); }, 1000);
  }

  function stop() {
    if (!recording.current) return;
    recording.current = false;
    if (timer.current) clearInterval(timer.current);
    const next = { ...readLog(), [dayKey()]: (readLog()[dayKey()] ?? 0) + secondsRef.current };
    try { localStorage.setItem(LOG_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setLog(next);
    if (media.current?.state === "recording") media.current.stop();
    recog.current?.stop();
    // Give the recogniser a moment to deliver its last words.
    setTimeout(() => {
      const transcript = [...finals.current, interim.current].join(" ").trim();
      const check = checkAnswer(pack, transcript, secondsRef.current, pauses.current);
      setResult({ check, transcript });
      pending.current = { seconds: secondsRef.current, transcript, check, at: new Date().toISOString() };
      trySave();
      setPhase("done");
    }, 800);
  }

  useEffect(() => { if (phase === "recording" && seconds >= MAX_SECONDS) stop(); });

  function reset() {
    setResult(null); setLive(""); setError(null); setPhase("idle"); setSeconds(0); setSavedAt(null);
    if (url) { URL.revokeObjectURL(url); setUrl(null); }
  }

  const model = pack.modelAnswers?.[q];
  const tips = pack.kit.phrases.slice(0, 3);
  const check = result?.check;
  const today = (log[dayKey()] ?? 0) + (phase === "recording" ? seconds : 0);
  const streak = streakOf(log);
  const heardNothing = Boolean(result && !norm(result.transcript));

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-card">
      <div className="bg-[#eefadd] p-5 md:p-7">
        <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Parla tu · 1–2 minuti · resta sul tuo dispositivo</p>
        <p className="mt-1 text-[15px] leading-snug text-ink-2">
          Scegli una domanda e rispondi a voce. Poi riascoltati: vedi quali frasi della settimana hai usato, gli errori tipici da sistemare{pack.modelAnswers ? " e come avrebbe risposto un madrelingua" : ""}.
        </p>
        <div className="mt-4 rounded-2xl bg-card/70 px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-[14px] font-bold">Il tuo allenamento di oggi: <span className="tabular-nums">{fmt(Math.min(today, 5999))}</span> di 2:00</p>
            <p className="text-[12.5px] text-ink-2">{today >= GOAL ? "Fatto per oggi. Domani di nuovo!" : streak > 0 ? `${streak} ${streak === 1 ? "giorno" : "giorni"} di fila: non fermarti` : "Due minuti al giorno a voce: giovedì arrivi già sciolto."}</p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuemin={0} aria-valuemax={GOAL} aria-valuenow={Math.min(today, GOAL)} aria-label="Minuti parlati oggi">
            <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${Math.min(100, (today / GOAL) * 100)}%` }} />
          </div>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-3" role="radiogroup" aria-label="Domanda">
          {pack.questions.map((text, i) => (
            <button key={i} role="radio" aria-checked={q === i} disabled={phase === "recording"}
              onClick={() => { setQ(i); if (phase === "done") reset(); }}
              className={`rounded-2xl border px-4 py-3 text-left text-[14.5px] leading-snug transition-colors ${q === i ? "border-ink bg-card" : "border-transparent bg-card/60 hover:bg-card"}`}>
              <span className="display mr-1 text-[13px] text-ink-2">0{i + 1}</span> {text}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[auto_1fr] md:items-center md:p-7">
        <div className="flex items-center gap-4">
          {phase === "recording" ? (
            <button onClick={stop} aria-label="Ferma la registrazione" className="relative grid h-20 w-20 place-items-center rounded-full bg-coral">
              <span aria-hidden className="absolute inset-0 rounded-full bg-coral animate-ping-soft" />
              <span aria-hidden className="relative h-6 w-6 rounded-[6px] bg-ink" />
            </button>
          ) : (
            <button onClick={start} aria-label={phase === "done" ? "Registra di nuovo" : "Inizia a registrare"}
              className="grid h-20 w-20 place-items-center rounded-full bg-ink text-lime transition-transform hover:scale-105">
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </button>
          )}
          <div>
            <p className="display text-[22px] tabular-nums">{fmt(seconds)}</p>
            <p className="text-[12.5px] text-muted">
              {phase === "recording" ? "Ti ascolto… premi per fermare" : phase === "done" ? "Premi per riprovare" : `Premi e parla (max ${MAX_SECONDS / 60} minuti)`}
            </p>
          </div>
        </div>

        <div>
          {phase === "recording" && canRecognise && (
            <p className="mb-3 min-h-[2.5em] font-serif text-[16px] leading-snug text-ink-2" aria-live="polite">{live || "…"}</p>
          )}
          {phase !== "done" && (
            <div>
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Prova a usare</p>
              <ul className="flex flex-wrap gap-2">
                {tips.map((p) => <li key={p.en} className="rounded-full bg-lilac px-3 py-1.5 text-[14px] font-semibold">{p.en}</li>)}
              </ul>
            </div>
          )}
          {phase === "done" && url && <audio src={url} controls className="w-full max-w-[420px]" />}
          {phase === "done" && savedAt && (
            <p className="mt-2 text-[12.5px] text-muted">
              Salvata su questo dispositivo · {new Date(savedAt).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} ·{" "}
              <button className="font-semibold underline underline-offset-2 hover:text-ink"
                onClick={() => { void deleteRecording(`${pack.id}:${q}`); reset(); }}>Elimina</button>
            </p>
          )}
        </div>
      </div>

      {error && <p role="alert" className="mx-5 mb-5 rounded-xl bg-bad-soft px-4 py-3 text-[14px] text-bad md:mx-7">{error}</p>}

      {phase === "done" && result && (
        <div className="animate-rise border-t border-line p-5 md:p-7">
          {!canRecognise || heardNothing ? (
            <p className="mb-5 rounded-[22px] bg-paper-2 px-5 py-4 text-[14.5px] text-ink-2">
              {canRecognise
                ? "Non sono riuscito a capire le parole: prova a parlare più vicino al microfono, in un posto silenzioso. Intanto riascoltati."
                : "Questo browser non trascrive la voce (succede con Firefox). Riascoltati e confrontati con la risposta qui sotto: per l'analisi automatica usa Chrome, Edge o Safari."}
            </p>
          ) : check && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-[22px] bg-lime-soft p-5">
                <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Come è andata</p>
                <ul className="space-y-2 text-[15px] leading-snug">
                  <li>{check.length}</li>
                  {check.pace && <li>{check.pace}</li>}
                  <li>
                    {check.usedPhrases.length
                      ? <>Frasi della settimana che hai usato: {check.usedPhrases.map((m) => <strong key={m} className="mr-1">“{m}”</strong>)}</>
                      : "Non abbiamo sentito le frasi della settimana."}
                    {check.suggestPhrases.length > 0 && <> La prossima volta prova anche {check.suggestPhrases.map((m, i) => <strong key={m}>{i ? " o " : ""}“{m}”</strong>)}.</>}
                  </li>
                </ul>
              </div>
              <div className="rounded-[22px] bg-[#ffe9e4] p-5">
                <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Errori tipici</p>
                {check.mistakes.length ? (
                  <ul className="space-y-3 text-[14.5px]">
                    {check.mistakes.map((c) => (
                      <li key={c.said}>
                        <p><span className="text-ink/50 line-through">{c.said}</span> → <strong>{c.better}</strong></p>
                        <p className="text-[13px] text-ink-2">{c.why}</p>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-[14.5px]">Non abbiamo trovato gli errori tipici di questa settimana. Il resto lo guardiamo insieme giovedì.</p>}
              </div>
            </div>
          )}

          {!heardNothing && canRecognise && (
            <details className="mt-5 text-[14px]">
              <summary className="cursor-pointer font-semibold text-ink-2">Cosa ha capito il browser</summary>
              <p className="mt-2 font-serif text-[16px] leading-relaxed text-ink-2">{result.transcript}</p>
              <p className="mt-1 text-[12.5px] text-muted">Se una parola è stata capita male, forse vale la pena lavorare sulla sua pronuncia.</p>
            </details>
          )}

          {model && (
            <div className="mt-5 rounded-[22px] bg-ink p-5 text-paper md:p-6">
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-lime">Come avrebbe risposto un madrelingua</p>
              <p className="font-serif text-[17px] leading-relaxed"><Highlighted text={model} phrases={pack.kit.phrases.map((p) => p.en)} /></p>
              <p className="mt-3 text-[13px] text-paper/70">Leggila ad alta voce, poi riprova con parole tue.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
