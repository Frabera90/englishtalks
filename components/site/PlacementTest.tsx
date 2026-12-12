"use client";
import { readSource, track } from "@/components/site/SourceTracker";
import { SESSION_DAYS_CHOICES, inviteFriendUrl, whatsappUrl } from "@/lib/share";
import { forgetTest, loadTest, markSent, saveTest } from "@/lib/testMemory";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SELF_CHECK, TOTAL_STEPS, itemsFor, scorePlacement, type Clip, type PlacementLevel } from "@/data/placement";

// The entry test: about 3 minutes, 12 steps. Phase 1 is the same for everyone; phase 2 is easier or harder
// depending on phase 1; one self-assessment closes it. The level shows at once; the detailed result goes
// with the invitation to the first free session (name + email, WhatsApp optional). Nobody is left out: A2 joins the
// intermediate group, C1+ the advanced one (8 Dec 2026). No AI, no cost.

const RESULT_COPY: Record<PlacementLevel, { big: string; title: string; body: string }> = {
  A2: { big: "A2", title: "Ti aspettiamo nel gruppo intermedio.", body: "Ti fai già capire nelle situazioni di tutti i giorni: ti presenti, chiedi, racconti. È un ottimo punto di partenza. Nel gruppo intermedio si parla con calma, tra persone vicine al tuo livello, e prima della serata ti mandiamo il materiale del tema, così arrivi sapendo già cosa dire." },
  B1: { big: "B1", title: "Ti aspettiamo nel gruppo intermedio.", body: "Te la cavi nelle situazioni di tutti i giorni, racconti esperienze e progetti e dici la tua. Ti manca solo un posto dove usarlo: nel gruppo intermedio parli dal primo minuto, con persone come te." },
  "B1?": { big: "B1", title: "Ti aspettiamo nel gruppo intermedio.", body: "Te la cavi bene nelle situazioni di tutti i giorni e dici la tua senza problemi. Sei a un passo dal gruppo avanzato: alla prima serata il tutor vede con te dove ti trovi meglio." },
  B2: { big: "B2", title: "Ti aspettiamo nel gruppo avanzato.", body: "Reggi una conversazione con scioltezza, spieghi il tuo punto di vista e sai discutere i pro e i contro. Nel gruppo avanzato le chiacchierate vanno più a fondo: è lì che ti divertirai di più." },
  "C1+": { big: "C1+", title: "Ti aspettiamo nel gruppo avanzato.", body: "Ti esprimi con naturalezza, cogli anche quello che non viene detto e trovi sempre il tono giusto. Nel gruppo avanzato trovi persone al tuo livello e conversazioni che vanno a fondo." },
};

/** Warm-up (12 Dec 2026): an easy, personal first question (foot in the door). Not scored; the result answers it by name. */
const WARMUP = {
  prompt: "Prima una domanda facile: dove ti blocchi di più quando parli inglese?",
  options: ["Nelle call e nelle riunioni di lavoro", "In viaggio o vivendo all'estero", "Ai colloqui e nelle presentazioni", "Nelle chiacchiere di tutti i giorni"],
  answer: [
    "Hai detto che ti blocchi nelle call di lavoro: il lavoro è uno dei temi che tornano più spesso nelle serate, e lì lo alleni senza nessuno che ti valuta.",
    "Hai detto che ti blocchi in viaggio o all'estero: la vita fuori dall'Italia (case, viaggi, burocrazia) è uno dei temi delle serate.",
    "Hai detto che ti blocchi ai colloqui e nelle presentazioni: dire la tua davanti a un piccolo gruppo, ogni settimana, è l'allenamento più vicino a quei momenti.",
    "Hai detto che ti blocchi nelle chiacchiere di tutti i giorni: è proprio quello che si fa nelle serate, un'ora di conversazione vera.",
  ],
};

/** Fisher–Yates; done once when the test starts, so server and browser render the same page first. */
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function PlacementTest({ clipUrls = {} }: { clipUrls?: Record<string, string> }) {
  const [step, setStep] = useState(0); // 0 intro, 1..11 questions, 12 self-check, 13 result
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [self, setSelf] = useState<number | undefined>();
  const [order, setOrder] = useState<Record<string, number[]>>({});
  const [stuck, setStuck] = useState<number | undefined>();
  const [warm, setWarm] = useState(false); // warm-up question on screen
  const [resumed, setResumed] = useState(false);

  // A returning visitor finds their result instead of starting over.
  useEffect(() => {
    const t = loadTest();
    if (t && !t.sent) { setAnswers(t.answers); setSelf(t.self); setStuck(t.stuck); setResumed(true); setStep(TOTAL_STEPS + 1); }
  }, []);

  const items = itemsFor(answers);
  const done = step > TOTAL_STEPS;

  function start() {
    const o: Record<string, number[]> = {};
    for (const i of [...itemsFor({}), ...itemsFor({ "1": 1, "2": 0, "3": 0, "4": 1 })]) o[i.id] ??= shuffled(i.options.length);
    setOrder(o); setAnswers({}); setSelf(undefined); setStuck(undefined); setResumed(false); forgetTest(); setStep(1); setWarm(true);
    track("test_start");
  }

  if (step === 0)
    return (
      <div className="rounded-[30px] bg-lilac p-7 md:p-10">
        <ol className="mb-5 flex flex-wrap items-center gap-2 text-[12.5px] font-bold" aria-label="Come si prenota">
          <li className="rounded-full bg-ink px-3 py-1 text-paper">1 · Il tuo gruppo</li>
          <li aria-hidden className="text-ink-2">→</li>
          <li className="rounded-full bg-paper px-3 py-1 text-ink-2">2 · La tua serata</li>
        </ol>
        <p className="eyebrow mb-3">3 minuti · 12 domande · con ascolto · gratis</p>
        <h1 className="display text-[40px] leading-[1.02] md:text-[56px]">Trova il tuo <em>gruppo.</em></h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-2">
          Nel club non si fa lezione: si parla in inglese per un&apos;ora, in un piccolo gruppo di persone vicine al tuo livello. Ci sono due gruppi, intermedio e avanzato: questo test ti dice in quale ti trovi meglio, e alla fine ricevi l&apos;invito alla prima sessione, che è gratis.
        </p>
        <ul className="mt-4 space-y-1 text-[14.5px] text-ink-2">
          <li>• Domande di grammatica, parole e situazioni, più un breve ascolto (due, se vai avanti): alza il volume.</li>
          <li>• Se non sai, scegli quella che ti suona meglio. Niente trabocchetti.</li>
          <li>• Vedi subito il risultato. Poi, se vuoi, ti mandiamo l&apos;invito alla prima sessione, che è gratis.</li>
        </ul>
        <button className="btn btn-primary mt-7" onClick={start}>Inizia il test <span aria-hidden className="nudge">→</span></button>
        <dl className="mt-7 grid gap-3 border-t border-ink/10 pt-5 text-[14px] sm:grid-cols-3">
          <div><dt className="font-extrabold">È gratis?</dt><dd className="text-ink-2">La prima serata sì. Dopo decidi tu.</dd></div>
          <div><dt className="font-extrabold">Devo accendere la telecamera?</dt><dd className="text-ink-2">La prima volta è facoltativa.</dd></div>
          <div><dt className="font-extrabold">Quanto dura una serata?</dt><dd className="text-ink-2">60 minuti, online, nel tuo gruppo.</dd></div>
        </dl>
      </div>
    );

  if (!done && warm)
    return (
      <div className="rounded-[30px] border border-line bg-card p-7 md:p-10">
        <p className="eyebrow mb-6">Per cominciare</p>
        <div className="mb-8 h-2 overflow-hidden rounded-full bg-paper-2" aria-hidden><div className="h-full w-[6%] rounded-full bg-lime" /></div>
        <h2 className="display mb-6 text-[26px] leading-snug md:text-[32px]">{WARMUP.prompt}</h2>
        <div className="grid gap-2.5" role="radiogroup" aria-label="Risposte">
          {WARMUP.options.map((o, i) => (
            <button key={o} role="radio" aria-checked={stuck === i} onClick={() => { setStuck(i); setWarm(false); }}
              className="rounded-2xl border-[1.5px] border-line-2 px-5 py-3.5 text-left text-[16px] transition-colors hover:border-ink">{o}</button>
          ))}
        </div>
      </div>
    );

  if (!done) {
    const isSelf = step === TOTAL_STEPS;
    const item = isSelf ? null : items[step - 1];
    const opts = item ? (order[item.id] ?? item.options.map((_, i) => i)) : SELF_CHECK.options.map((_, i) => i);
    const pick = (i: number) => {
      if (item) setAnswers((a) => ({ ...a, [item.id]: i }));
      else setSelf(i);
      setStep((n) => n + 1);
    };
    return (
      <div className="rounded-[30px] border border-line bg-card p-7 md:p-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="eyebrow">{item ? item.skill : "Come parli"} · {step} di {TOTAL_STEPS}</p>
          {step > 1 && <button className="text-[13px] font-semibold text-muted underline underline-offset-4" onClick={() => setStep((n) => n - 1)}>Indietro</button>}
        </div>
        <div className="mb-8 h-2 overflow-hidden rounded-full bg-paper-2" aria-hidden>
          <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${10 + ((step - 1) / TOTAL_STEPS) * 90}%` }} />
        </div>
        {TOTAL_STEPS - step < 3 && <p className="-mt-6 mb-6 text-[13px] font-bold text-[#5d8f16]">Quasi fatto: {TOTAL_STEPS - step === 0 ? "ultima domanda" : `ancora ${TOTAL_STEPS - step + 1} domande`}</p>}
        {item?.clip && <ClipPlayer key={item.id} clip={item.clip} src={clipUrls[item.id]} />}
        {item?.context && <p className="mb-3 text-[15px] text-ink-2">{item.context}</p>}
        <h2 className="display mb-6 text-[26px] leading-snug md:text-[32px]">
          {item ? item.prompt.split("___").map((part, i, all) => (
            <span key={i}>{part}{i < all.length - 1 && <span className="mx-1 inline-block min-w-[80px] border-b-[3px] border-ink align-baseline">&nbsp;</span>}</span>
          )) : SELF_CHECK.prompt}
        </h2>
        <div className="grid gap-2.5" role="radiogroup" aria-label="Risposte">
          {opts.map((oi) => {
            const label = item ? item.options[oi] : SELF_CHECK.options[oi];
            const chosen = item ? answers[item.id] === oi : self === oi;
            return (
              <button key={oi} role="radio" aria-checked={chosen} onClick={() => pick(oi)}
                className={`rounded-2xl border-[1.5px] px-5 py-3.5 text-left text-[16px] transition-colors ${chosen ? "border-ink bg-lime" : "border-line-2 hover:border-ink"}`}>
                {label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return <Result answers={answers} self={self} stuck={stuck} resumed={resumed} onRestart={() => { forgetTest(); setStep(0); }} />;
}

/** Labor illusion (12 Dec 2026): a short, honest "reading your answers" moment makes the result feel earned. */
const ANALYSIS = ["Leggo le tue risposte", "Le confronto con i due gruppi", "Scelgo il gruppo giusto per te"];

function Result({ answers, self, stuck, resumed, onRestart }: { answers: Record<string, number>; self?: number; stuck?: number; resumed: boolean; onRestart: () => void }) {
  const tracked = useRef(false);
  const r = scorePlacement(answers, self);
  const copy = RESULT_COPY[r.level];
  const [phase, setPhase] = useState(resumed ? ANALYSIS.length + 1 : 0);
  useEffect(() => {
    if (phase > ANALYSIS.length) return;
    const fast = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setPhase((n) => n + 1), fast ? 150 : 600);
    return () => clearTimeout(id);
  }, [phase]);
  useEffect(() => {
    if (phase <= ANALYSIS.length || tracked.current) return;
    tracked.current = true;
    if (!resumed) { track("test_done"); saveTest({ answers, self, stuck, big: copy.big, at: Date.now() }); }
  }, [phase, resumed, answers, self, stuck, copy.big]);
  // If they leave the tab before asking for the invite, the tab title calls them back.
  useEffect(() => {
    const title = document.title;
    const onVis = () => { document.title = document.hidden && !loadTest()?.sent ? "Il tuo posto ti aspetta ✋" : title; };
    document.addEventListener("visibilitychange", onVis);
    return () => { document.removeEventListener("visibilitychange", onVis); document.title = title; };
  }, []);
  if (phase <= ANALYSIS.length)
    return (
      <div className="grid min-h-[420px] place-items-center rounded-[30px] bg-ink p-7 text-paper md:p-10" role="status" aria-live="polite">
        <ul className="grid gap-4 text-[18px] font-bold">
          {ANALYSIS.map((a, i) => (
            <li key={a} className={`flex items-center gap-3 transition-opacity duration-300 ${i < phase ? "opacity-100" : i === phase ? "opacity-70" : "opacity-20"}`}>
              <span className={`grid h-7 w-7 place-items-center rounded-full text-[14px] ${i < phase ? "bg-lime text-ink" : "border-2 border-paper/40"}`}>{i < phase ? "✓" : ""}</span>
              {a}{i === phase && <span className="animate-pulse">…</span>}
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <div className="grid gap-4">
      <div className="rounded-[30px] bg-ink p-7 text-paper md:p-10">
        <p className="eyebrow mb-3 !text-lime">Il tuo risultato</p>
        <div className="relative w-fit">
          {!resumed && <span aria-hidden className="burst pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 rounded-full border-[6px] border-lime" />}
          <p className={`display text-[110px] leading-none text-lime md:text-[150px] ${resumed ? "" : "pop"}`}>{copy.big}</p>
        </div>
        <h2 className="display mt-2 text-[34px] text-paper md:text-[44px]">{copy.title}</h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-paper/85">{copy.body}</p>
        {stuck !== undefined && <p className="mt-3 max-w-2xl rounded-2xl bg-paper/[0.08] p-4 text-[15px] leading-relaxed text-paper"><span className="font-extrabold text-lime">Per te: </span>{WARMUP.answer[stuck]}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#invito" className="btn btn-lime">Ricevi l&apos;invito alla prima sessione gratis <span aria-hidden>↓</span></a>
        </div>
        <p className="mt-6 text-[13px] text-paper/70">
          Il test è solo un punto di partenza: alla prima serata il tutor vede con te se il gruppo è quello giusto.
          <button className="ml-2 underline underline-offset-4" onClick={onRestart}>Rifai il test</button>
          <Link href="/" className="ml-3 underline underline-offset-4">Torna al sito</Link>
        </p>
      </div>
      <DetailForm answers={answers} self={self} level={copy.big} stuck={stuck} />
    </div>
  );
}

/** After the result: name and email to receive the detailed result; WhatsApp is optional. */
function DetailForm({ answers, self, level, stuck }: { answers: Record<string, number>; self?: number; level: string; stuck?: number }) {
  const [suggest, setSuggest] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [bookUrl, setBookUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/leads", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "test", name: f.get("name"), email: f.get("email"), whatsapp: f.get("whatsapp") || undefined, invitedBy: f.get("invitedBy") || undefined, evening: f.get("evening") || undefined, stuck: stuck === undefined ? undefined : WARMUP.options[stuck], source: readSource(), answers, self, website: f.get("website") || undefined }),
    }).catch(() => null);
    if (res?.ok) { setBookUrl((await res.json().catch(() => null))?.bookUrl ?? null); setState("sent"); markSent(); }
    else { setError((await res?.json().catch(() => null))?.error ?? "Qualcosa non ha funzionato. Riprova tra poco."); setState("error"); }
  }
  if (state === "sent")
    return (
      <div className="rounded-[26px] bg-[#eefadd] p-6 text-[15px] md:p-8">
        <p className="display text-[26px] leading-tight">Fatto, l&apos;invito è nella tua email!</p>
        {bookUrl ? (
          <>
            <p className="mt-2 text-ink-2">Dentro trovi il risultato completo e il tuo link per prenotare (se non lo vedi, dai un&apos;occhiata nello spam). Vuoi già scegliere la serata?</p>
            <a href={bookUrl} className="btn btn-primary mt-5">Scegli la tua serata <span aria-hidden>→</span></a>
          </>
        ) : (
          <p className="mt-2 text-ink-2">Il posto alla tua prima sessione gratuita è tenuto da parte. Stiamo fissando le date di gennaio: appena sono pronte ti scriviamo noi, e confermi con un clic. Intanto nell&apos;email trovi il risultato completo (se non la vedi, guarda nello spam).</p>
        )}
        <AfterInvite level={level} />
      </div>
    );
  return (
    <form id="invito" onSubmit={submit} className="scroll-mt-6 rounded-[26px] border border-line bg-card p-6 md:p-8">
      <h3 className="display text-[26px] leading-tight">Ricevi il tuo invito</h3>
      <p className="mt-1 text-[14.5px] text-ink-2">Ti teniamo un posto alla prima sessione (è gratis) e ti mandiamo il risultato completo. Al resto, giorno e ora compresi, pensiamo noi.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-[13px] font-bold">Nome<input name="name" required minLength={2} maxLength={80} className="field" autoComplete="given-name" /></label>
        <label className="grid gap-1 text-[13px] font-bold">Email<input name="email" type="email" required className="field" autoComplete="email" inputMode="email"
          onBlur={(e) => setSuggest(emailSuggestion(e.currentTarget.value))} onChange={() => suggest && setSuggest(null)} />
          {suggest && (
            <button type="button" className="pop w-fit text-left text-[13px] font-semibold text-ink-2" onClick={(e) => { const input = e.currentTarget.closest("label")?.querySelector("input"); if (input) input.value = suggest; setSuggest(null); }}>
              Intendevi <span className="font-extrabold text-ink underline underline-offset-2">{suggest}</span>?
            </button>
          )}
        </label>
        <fieldset className="grid gap-2 sm:col-span-2">
          <legend className="mb-1 text-[13px] font-bold">Quale sera ti va meglio? <span className="font-normal text-muted">(facoltativo: ci aiuta a fissare il tuo gruppo)</span></legend>
          <div className="flex flex-wrap gap-2">
            {SESSION_DAYS_CHOICES.map((d) => (
              <label key={d} className="cursor-pointer">
                <input type="radio" name="evening" value={d} className="peer sr-only" />
                <span className="inline-block rounded-full border border-line bg-paper px-3.5 py-1.5 text-[13.5px] font-bold transition peer-checked:border-ink peer-checked:bg-lime peer-focus-visible:ring-2 peer-focus-visible:ring-ink">{d}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1 text-[13px] font-bold sm:col-span-2">WhatsApp <span className="font-normal text-muted">(facoltativo: per conferme e promemoria delle sessioni)</span><input name="whatsapp" type="tel" maxLength={30} className="field" autoComplete="tel" /></label>
        <label className="grid gap-1 text-[13px] font-bold sm:col-span-2">Ti ha invitato qualcuno? <span className="font-normal text-muted">(facoltativo: scrivi il suo nome, la vostra prossima sessione è gratis)</span><input name="invitedBy" maxLength={80} className="field" autoComplete="off" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Invio…" : "Mandami l'invito"}</button>
        {state === "error" && <p className="text-[13.5px] text-bad">{error}</p>}
      </div>
      <p className="mt-4 text-[12px] text-muted">Usiamo i tuoi dati solo per mandarti il risultato, l&apos;invito e i dettagli delle sessioni che prenoti. <a href="/privacy" className="underline">Privacy</a>.</p>
    </form>
  );
}

const FEMALE = /samantha|karen|serena|kate|moira|tessa|fiona|victoria|susan|zira|female|libby|sonia|aria|jenny|hazel|martha|catherine|emma|amy/i;
const MALE = /daniel|alex|oliver|arthur|fred|tom|rishi|male|ryan|guy|david|mark|george|james|brian|aaron/i;

/**
 * Plays the clip's MP3 (the club's voices). If the file is missing or won't load, the browser's English voices
 * read it instead (free); if there are none, the text is shown. Two listens at most, like a real exam.
 */
function ClipPlayer({ clip, src }: { clip: Clip; src?: string }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [noVoice, setNoVoice] = useState(false);
  const [useFile, setUseFile] = useState(Boolean(src));
  const cancelled = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en")));
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => { cancelled.current = true; window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel(); };
  }, []);

  useEffect(() => () => { audio.current?.pause(); }, []);

  function pickVoice(kind: "f" | "m") {
    const pool = [...voices].sort((a, b) => Number(b.lang === "en-GB") - Number(a.lang === "en-GB"));
    const re = kind === "f" ? FEMALE : MALE;
    return pool.find((v) => re.test(v.name)) ?? (kind === "m" ? pool[1] ?? pool[0] : pool[0]);
  }

  /** The file failed: fall back to the browser's voices without spending a listen. */
  function fileFailed() {
    setUseFile(false);
    setPlaying(false);
    setPlays((p) => Math.max(0, p - 1));
  }

  function playFile() {
    const a = audio.current;
    if (!a) return fileFailed();
    a.currentTime = 0;
    setPlaying(true);
    setPlays((p) => p + 1);
    a.play().catch(fileFailed);
  }

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) { setNoVoice(true); return; }
    const synth = window.speechSynthesis;
    synth.cancel();
    cancelled.current = false;
    setPlaying(true);
    setPlays((p) => p + 1);
    // Some browsers have the API but no voice at all: if nothing starts within 3 s, show the text instead.
    let started = false;
    const guard = window.setTimeout(() => { if (!started) { synth.cancel(); setPlaying(false); setNoVoice(true); } }, 3000);
    clip.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line.text);
      if (i === 0) u.onstart = () => { started = true; window.clearTimeout(guard); };
      const v = pickVoice(line.voice);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = 0.95;
      if (i === clip.length - 1) { u.onend = () => setPlaying(false); u.onerror = () => setPlaying(false); }
      synth.speak(u);
    });
  }

  function play() {
    if (noVoice || playing || plays >= 2) return;
    if (useFile) playFile();
    else speak();
  }

  if (noVoice)
    return (
      <div className="mb-5 rounded-2xl bg-paper-2 p-4 text-[14.5px]">
        <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Questo browser non legge l&apos;audio: leggi il testo</p>
        {clip.map((l, i) => <p key={i}>{clip.length > 1 ? `${l.voice === "f" ? "Lei" : "Lui"}: ` : ""}{l.text}</p>)}
      </div>
    );
  return (
    <div className="mb-5 flex items-center gap-4 rounded-2xl bg-[#efecff] p-4">
      {src && useFile && <audio ref={audio} src={src} preload="auto" onEnded={() => setPlaying(false)} onError={() => { if (useFile) fileFailed(); }} />}
      <button type="button" onClick={play} disabled={playing || plays >= 2} aria-label="Ascolta"
        className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-[20px] text-paper disabled:opacity-40">
        {playing ? "…" : "▶"}
      </button>
      <div>
        <p className="text-[15px] font-bold">{plays === 0 ? "Ascolta l'audio" : playing ? "In ascolto…" : plays >= 2 ? "Hai usato i due ascolti" : "Puoi ascoltarlo ancora una volta"}</p>
        <p className="text-[13px] text-ink-2">{clip.length > 1 ? "Due persone parlano" : "Un messaggio vocale"} · massimo 2 ascolti · poi rispondi</p>
      </div>
    </div>
  );
}

/** After the invite: talk to us on WhatsApp (if the number is set) and invite a friend, at the moment of most enthusiasm. */
function AfterInvite({ level }: { level: string }) {
  const wa = whatsappUrl(`Ciao! Ho appena fatto il test di English Talks, il mio livello è ${level}. Mi tenete un posto alla prima serata?`);
  return (
    <div className="mt-6 grid gap-3 border-t border-ink/10 pt-5">
      {wa && (
        <a href={wa} target="_blank" rel="noopener" className="btn btn-primary w-fit">Scrivici su WhatsApp <span aria-hidden className="nudge">→</span></a>
      )}
      <p className="text-[14px] text-ink-2"><strong className="text-ink">Porta un amico:</strong> se viene anche lui, la vostra prossima sessione è gratis, per tutti e due.</p>
      <a href={inviteFriendUrl()} target="_blank" rel="noopener" className="btn btn-ghost w-fit">Invita un amico su WhatsApp</a>
    </div>
  );
}

/** Typo check for the most common Italian email domains (12 Dec 2026): a lost email is a lost lead. */
const DOMAINS = ["gmail.com", "hotmail.com", "hotmail.it", "yahoo.com", "yahoo.it", "libero.it", "outlook.com", "outlook.it", "icloud.com", "live.it", "live.com", "tiscali.it", "alice.it", "virgilio.it", "fastwebnet.it", "tim.it"];
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function emailSuggestion(v: string): string | null {
  const m = /^([^@\s]+)@([^@\s]+)$/.exec(v.trim().toLowerCase());
  if (!m || DOMAINS.includes(m[2])) return null;
  let best: string | null = null, bestD = 3;
  for (const dom of DOMAINS) { const dd = distance(m[2], dom); if (dd < bestD) { bestD = dd; best = dom; } }
  return best ? `${m[1]}@${best}` : null;
}
