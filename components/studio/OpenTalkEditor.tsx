"use client";
import { useState } from "react";
import { SESSION_LEVELS, type OpenTalk } from "@/data/sessions";
import { WEEKLY_TOPICS } from "@/data/weeklyTopics";

// Create and edit the sessions (funnel of 8 Dec 2026: the level-test invite offers the sessions of the person's group).
// A session without a level is a legacy Open Talk: it is never offered in the invite.

type Draft = {
  title: string; it: string; stream: string; date: string; warmUp: string;
  phrases: { en: string; it: string }[]; questions: string[];
  tutor: string; callUrl: string; paymentUrl: string; hidden: boolean;
  level: string; topicId: string; materialUrl: string;
  feedback: { worked: string; drop: string; missing: string };
};

const LEVEL_LABEL: Record<string, string> = { B1: "Gruppo intermedio (A2–B1)", B2: "Gruppo avanzato (B2 e oltre)", tutti: "Tutti insieme" };

const EMPTY_PHRASES = 5;
const EMPTY_QUESTIONS = 3;

function toDraft(t?: OpenTalk, territories: string[] = []): Draft {
  const phrases = [...(t?.phrases ?? [])];
  while (phrases.length < EMPTY_PHRASES) phrases.push({ en: "", it: "" });
  const questions = [...(t?.questions ?? [])];
  while (questions.length < EMPTY_QUESTIONS) questions.push("");
  return {
    title: t?.title ?? "", it: t?.it ?? "", stream: t?.stream ?? territories[0] ?? "", date: t?.date ?? "", warmUp: t?.warmUp ?? "",
    phrases, questions, tutor: t?.tutor ?? "", callUrl: t?.callUrl ?? "", paymentUrl: t?.paymentUrl ?? "", hidden: Boolean(t?.hidden),
    level: t ? t.level ?? "" : "B1", topicId: t?.topicId ?? "", materialUrl: t?.materialUrl ?? "",
    feedback: { worked: t?.feedback?.worked ?? "", drop: t?.feedback?.drop ?? "", missing: t?.feedback?.missing ?? "" },
  };
}

const isPast = (t: OpenTalk) => new Date(`${t.date}:00+01:00`).getTime() < Date.now();

export function OpenTalkEditor({ initial, editable, territories, counts = {} }: { initial: OpenTalk[]; editable: boolean; territories: string[]; counts?: Record<string, number> }) {
  const [talks, setTalks] = useState(initial);
  const [open, setOpen] = useState<string | null>(null); // talk id, or "new"

  const upsert = (t: OpenTalk) => setTalks((list) => [...list.filter((x) => x.id !== t.id), t].sort((a, b) => a.date.localeCompare(b.date)));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="eyebrow">Le serate</h2>
        {editable && open !== "new" && <button className="btn btn-primary" onClick={() => setOpen("new")}>Nuova sessione</button>}
      </div>

      {open === "new" && (
        <Form territories={territories} onCancel={() => setOpen(null)}
          onSaved={(t) => { upsert(t); setOpen(null); }} />
      )}

      <ul className="space-y-3">
        {talks.map((t) => {
          const missing = [!t.tutor && "tutor", !t.callUrl && "link Zoom", t.level && !t.materialUrl && !WEEKLY_TOPICS.find((w) => w.id === t.topicId)?.pack && "materiale"].filter(Boolean) as string[];
          const booked = counts[t.id] ?? 0;
          return (
            <li key={t.id} className={`rounded-2xl border bg-card ${isPast(t) ? "border-line opacity-70" : "border-line"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {t.when}{t.level ? ` · ${LEVEL_LABEL[t.level]}` : " · Open Talk vecchia: non è nell'invito"}{isPast(t) ? " · passata" : ""}{t.hidden ? " · nascosta" : ""}
                  </p>
                  <p className="display mt-1 text-[22px] leading-snug">{t.title}</p>
                  <p className="text-[13px] text-ink-2">{t.stream}{t.it ? ` · ${t.it}` : ""}</p>
                  <p className="mt-2 text-[13px]">
                    <span className="font-bold">Prenotati {booked}</span>
                    {" · "}{missing.length ? <span className="font-bold text-warn">Manca: {missing.join(", ")}</span> : <span className="font-bold">Pronta</span>}
                    {t.tutor && <span className="text-ink-2"> · tutor: {t.tutor}</span>}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!isPast(t) && booked > 0 && <RemindButton id={t.id} booked={booked} hasCall={Boolean(t.callUrl)} remindedAt={t.remindedAt} />}
                  {!t.level && <a href={`/open-talk/${t.id}`} target="_blank" className="btn btn-ghost">Pagina pubblica ↗</a>}
                  {editable && <button className="btn btn-ghost" onClick={() => setOpen(open === t.id ? null : t.id)}>{open === t.id ? "Chiudi" : "Modifica"}</button>}
                </div>
              </div>
              {open === t.id && (
                <div className="border-t border-line p-5">
                  <Form talk={t} territories={territories} onCancel={() => setOpen(null)}
                    onSaved={(x) => { upsert(x); setOpen(null); }}
                    onDeleted={() => { setTalks((list) => list.filter((x) => x.id !== t.id)); setOpen(null); }} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {talks.length === 0 && <p className="text-muted">Nessuna sessione. Create la prima con &laquo;Nuova sessione&raquo;.</p>}
    </div>
  );
}

function Form({ talk, territories, onSaved, onCancel, onDeleted }: {
  talk?: OpenTalk; territories: string[]; onSaved: (t: OpenTalk) => void; onCancel: () => void; onDeleted?: () => void;
}) {
  const [d, setD] = useState<Draft>(() => toDraft(talk, territories));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => ({ ...x, [k]: v })); setError(null); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(talk ? `/api/open-talks/${talk.id}` : "/api/open-talks", {
        method: talk ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(d),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
      onSaved(data as OpenTalk);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!talk || !confirm(`Eliminare "${talk.title}"? Non sarà più prenotabile. Le richieste già arrivate restano in Richieste.`)) return;
    setBusy(true);
    const res = await fetch(`/api/open-talks/${talk.id}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onDeleted?.();
    else setError("Non sono riuscito a eliminarla.");
  }

  const input = "mt-1 block w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[14px]";
  const label = "block text-[13px] font-semibold";

  return (
    <form onSubmit={save} className={`space-y-6 ${talk ? "" : "mb-6 rounded-2xl border-2 border-ink bg-card p-5"}`}>
      {!talk && <p className="display text-[22px]">Nuova sessione</p>}

      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="eyebrow mb-2">Chi la riceve nell&apos;invito</legend>
        <label className={label}>Gruppo
          <select className={input} value={d.level} onChange={(e) => set("level", e.target.value)}>
            {SESSION_LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            <option value="">Nessuno (Open Talk vecchia)</option>
          </select>
        </label>
        <label className={`${label} md:col-span-2`}>Tema della settimana
          <select className={input} value={d.topicId} onChange={(e) => {
            const w = WEEKLY_TOPICS.find((x) => x.id === e.target.value);
            setD((x) => ({ ...x, topicId: e.target.value, title: w && !x.title ? w.title : x.title, it: w && !x.it ? w.it : x.it }));
          }}>
            <option value="">Altro tema</option>
            {WEEKLY_TOPICS.map((w) => <option key={w.id} value={w.id}>{w.title} · {w.it}</option>)}
          </select>
        </label>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="eyebrow mb-2">Cosa vede chi prenota</legend>
        <label className={`${label} md:col-span-2`}>Titolo (in inglese)
          <input className={input} value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="Will AI take my job, or just the boring parts?" required />
        </label>
        <label className={`${label} md:col-span-2`}>Sottotitolo in italiano
          <input className={input} value={d.it} onChange={(e) => set("it", e.target.value)} />
        </label>
        <label className={label}>Data e ora (ora italiana)
          <input type="datetime-local" className={input} value={d.date} onChange={(e) => set("date", e.target.value)} required />
        </label>
        <label className={label}>Territorio
          <select className={input} value={d.stream} onChange={(e) => set("stream", e.target.value)}>
            {territories.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className={`${label} md:col-span-2`}>Domanda di riscaldamento (30 secondi a testa)
          <input className={input} value={d.warmUp} onChange={(e) => set("warmUp", e.target.value)} />
        </label>
        <div className="md:col-span-2">
          <p className={label}>Frasi da rubare (inglese · italiano)</p>
          <div className="mt-1 space-y-2">
            {d.phrases.map((p, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-2">
                <input className={input.replace("mt-1 ", "")} value={p.en} placeholder="English" onChange={(e) => set("phrases", d.phrases.map((x, k) => (k === i ? { ...x, en: e.target.value } : x)))} />
                <input className={input.replace("mt-1 ", "")} value={p.it} placeholder="Italiano" onChange={(e) => set("phrases", d.phrases.map((x, k) => (k === i ? { ...x, it: e.target.value } : x)))} />
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <p className={label}>Le 3 domande della serata</p>
          <div className="mt-1 space-y-2">
            {d.questions.map((q, i) => (
              <input key={i} className={input.replace("mt-1 ", "")} value={q} placeholder={`Domanda ${i + 1}`} onChange={(e) => set("questions", d.questions.map((x, k) => (k === i ? e.target.value : x)))} />
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-[14px] md:col-span-2">
          <input type="checkbox" checked={d.hidden} onChange={(e) => set("hidden", e.target.checked)} />
          Nascondi (bozza: non compare nell&apos;invito)
        </label>
      </fieldset>

      <fieldset className="grid gap-4 rounded-2xl bg-paper-2 p-4 md:grid-cols-2">
        <legend className="eyebrow mb-2 px-1">Link (arrivano per email a chi prenota)</legend>
        <label className={label}>Tutor
          <input className={input} value={d.tutor} onChange={(e) => set("tutor", e.target.value)} placeholder="Nome e cognome" />
        </label>
        <label className={label}>Link Zoom (va nel promemoria)
          <input className={input} value={d.callUrl} onChange={(e) => set("callUrl", e.target.value)} placeholder="https://…" />
        </label>
        <label className={`${label} md:col-span-2`}>Link al materiale del tema (va nella conferma e nel promemoria)
          <input className={input} value={d.materialUrl} onChange={(e) => set("materialUrl", e.target.value)} placeholder="https://… (pagina della settimana, Google Drive, PDF)" />
          <span className="mt-1 block text-[12px] font-normal text-muted">Vuoto = la lezione della Stagione 1 collegata al tema{(() => { const p = WEEKLY_TOPICS.find((w) => w.id === d.topicId)?.pack; return p ? ` (${p.replace("s1-w", "settimana ")})` : ""; })()}, solo quando è segnata come rivista.</span>
        </label>
      </fieldset>

      {talk && (
        <fieldset className="grid gap-4 rounded-2xl bg-paper-2 p-4 md:grid-cols-3">
          <legend className="eyebrow mb-2 px-1">Dopo la serata: le note del tutor</legend>
          {([["worked", "Cosa ha funzionato"], ["drop", "Cosa toglierei"], ["missing", "Cosa è mancato"]] as const).map(([k, l]) => (
            <label key={k} className={label}>{l}
              <textarea className={input} rows={4} value={d.feedback[k]} onChange={(e) => set("feedback", { ...d.feedback, [k]: e.target.value })} />
            </label>
          ))}
        </fieldset>
      )}

      {error && <p className="rounded-xl bg-bad-soft px-4 py-3 text-[14px]" role="alert">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary" disabled={busy}>{busy ? "Salvo…" : talk ? "Salva le modifiche" : "Crea la sessione"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Annulla</button>
        {talk && <button type="button" className="btn btn-ghost ml-auto text-bad" onClick={remove} disabled={busy}>Elimina</button>}
      </div>
    </form>
  );
}

/** Before the session: emails the reminder with the Zoom link (and the material) to everyone booked. */
function RemindButton({ id, booked, hasCall, remindedAt }: { id: string; booked: number; hasCall: boolean; remindedAt?: string }) {
  const [state, setState] = useState<"idle" | "busy">("idle");
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(
    remindedAt ? { text: `Promemoria mandato il ${new Date(remindedAt).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` } : null);
  async function send() {
    if (!hasCall) { setMsg({ text: "Prima inserisci il link Zoom (Modifica).", bad: true }); return; }
    if (!confirm(`Mandare promemoria e link Zoom a ${booked} ${booked === 1 ? "persona" : "persone"}?`)) return;
    setState("busy");
    const res = await fetch(`/api/open-talks/${id}/remind`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setState("idle");
    setMsg(res.ok ? { text: `Mandato a ${data.sent} su ${data.total}.`, bad: data.sent < data.total } : { text: data.error ?? "Non riuscito", bad: true });
  }
  return (
    <span className="flex flex-col items-start gap-1">
      <button className="btn btn-lime" disabled={state === "busy"} onClick={send}>{state === "busy" ? "Invio…" : "Manda promemoria e link Zoom"}</button>
      {msg && <span className={`text-[12px] font-semibold ${msg.bad ? "text-bad" : "text-ok"}`}>{msg.text}</span>}
    </span>
  );
}
