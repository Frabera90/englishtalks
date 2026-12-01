"use client";
import { useState } from "react";
import Link from "next/link";
import type { WeekPack } from "@/lib/types";
import { EpisodeBlock, ExercisesBlock, KitBlock, QuestionsBlock, ReadingBlock } from "./WeekBlocks";
import { SpeakBlock } from "./SpeakBlock";

interface Info { season: string; week: number; move: string; topic: string; episode: string; level: string; territory: string }

export function WeekWorkspace({ id, initial, engineReady, ttsReady, info }: { id: string; initial: WeekPack | null; engineReady: boolean; ttsReady: boolean; info: Info }) {
  const [pack, setPack] = useState<WeekPack | null>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function call(label: string, url: string, init: RequestInit) {
    setBusy(label);
    setError(null);
    try {
      const res = await fetch(url, { ...init, headers: { "content-type": "application/json" } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore");
      setPack(data);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(null);
    }
  }

  // Two steps, each its own request: first the audio script, then the materials built on it.
  const generate = async () => {
    if (await call("generate", `/api/weeks/${id}/generate`, { method: "POST", body: JSON.stringify({ part: "episode" }) }))
      await call("materials", `/api/weeks/${id}/generate`, { method: "POST", body: JSON.stringify({ part: "materials" }) });
  };
  const voices = () => call("audio", `/api/weeks/${id}/audio`, { method: "POST", body: "{}" });
  const setStatus = (status: "draft" | "reviewed") => call("status", `/api/weeks/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });

  return (
    <div className="animate-rise">
      <Link href="/studio/percorsi" className="text-[13px] text-muted hover:text-ink">← Il programma</Link>
      <p className="mt-6 text-[12px] font-extrabold uppercase tracking-[0.1em] text-muted">{info.season} · Settimana {info.week} · {info.level} · {info.territory}</p>
      <h1 className="display mt-2 text-[40px] leading-[1.02] md:text-[52px]">{info.topic}</h1>
      <p className="mt-3 text-[16px]"><strong>Mossa:</strong> {info.move} · <span className="text-ink-2">{info.episode}</span></p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {pack && (
          <span className={`rounded-full px-3 py-1 text-[12px] font-extrabold ${pack.status === "reviewed" ? "bg-lime" : "bg-[#efecff]"}`}>
            {pack.status === "reviewed" ? "Rivista" : "Bozza"}{pack.isSample ? " · esempio scritto a mano" : ""}
          </span>
        )}
        <button className="btn btn-primary" disabled={!engineReady || busy !== null} onClick={generate}
          title={engineReady ? undefined : "Serve ANTHROPIC_API_KEY"}>
          {busy === "generate" ? "1/2 · Scrivo l'audio…" : busy === "materials" ? "2/2 · Scrivo kit ed esercizi…" : pack ? "Rigenera" : "Genera la settimana"}
        </button>
        {pack && pack.status === "draft" && <button className="btn btn-lime" disabled={busy !== null} onClick={() => setStatus("reviewed")}>Segna come rivista</button>}
        {pack && pack.status === "reviewed" && <button className="btn btn-ghost" disabled={busy !== null} onClick={() => setStatus("draft")}>Riporta in bozza</button>}
        {pack && (pack.status === "reviewed" || pack.isSample) && (
          <a href={`/settimana/${id}`} target="_blank" className="text-[14px] font-bold link-lime">Pagina del partecipante ↗</a>
        )}
      </div>
      {!engineReady && !pack && <p className="mt-3 text-[13px] text-muted">Per generare serve la chiave di Claude (ANTHROPIC_API_KEY) nelle impostazioni.</p>}
      {(busy === "generate" || busy === "materials") && <p className="mt-3 text-[13px] text-muted">Ci vogliono circa 4 minuti in tutto. Puoi restare su questa pagina.</p>}
      {error && <p className="mt-3 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">{error}</p>}

      {pack && (
        <div className="mt-12 space-y-14">
          <Section n="1" title="L'audio della settimana" note={pack.episode.audioUrl ? "Ascolto prima della sessione, con le voci vere." : "Ascolto prima della sessione. Finché non generi le voci vere, qui c'è l'anteprima con la voce del browser."}>
            <EpisodeBlock pack={pack} />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="btn btn-ghost" disabled={!ttsReady || busy !== null} onClick={voices}
                title={ttsReady ? undefined : "Servono ELEVENLABS_API_KEY e gli ID delle due voci"}>
                {busy === "audio" ? "Registro le voci… (2–4 minuti)" : pack.episode.audioUrl ? "Rigenera le voci vere" : "Genera le voci vere"}
              </button>
              {!ttsReady && <span className="text-[13px] text-muted">Per le voci vere servono la chiave ElevenLabs e gli ID delle due voci nelle impostazioni.</span>}
            </div>
          </Section>
          <Section n="2" title="Il kit">
            <KitBlock pack={pack} />
          </Section>
          <Section n="3" title="Esercizi">
            <ExercisesBlock pack={pack} />
          </Section>
          <Section n="4" title="Le domande della sessione" note="Il partecipante le vede in anticipo e può rispondere a voce, con un feedback immediato. Puoi provarlo anche da qui.">
            <div className="space-y-4"><QuestionsBlock pack={pack} /><SpeakBlock pack={pack} /></div>
          </Section>
          {pack.reading && (
            <Section n="4b" title="Lettura facoltativa">
              <ReadingBlock pack={pack} />
            </Section>
          )}
          <Section n="5" title="Guida del tutor" note="Solo per il tutor: non compare nella pagina del partecipante.">
            <ol className="grid border-t-2 border-ink lg:grid-cols-5">
              {pack.tutorGuide.map((g, i) => (
                <li key={g.minute} className={`border-b border-line py-4 lg:border-b-0 lg:px-4 lg:first:pl-0 ${i < pack.tutorGuide.length - 1 ? "lg:border-r" : ""}`}>
                  <p className="display text-[18px]">{g.minute}′</p>
                  <p className="mb-1 font-extrabold">{g.title}</p>
                  <p className="text-[13.5px] leading-relaxed text-ink-2">{g.instructions}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {pack.roleCards.map((r) => (
                <div key={r.role} className="rounded-2xl border border-dashed border-ink/40 p-4">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Scheda ruolo</p>
                  <p className="display text-[18px]">{r.role}</p>
                  <p className="text-[14px] text-ink-2">{r.brief}</p>
                </div>
              ))}
            </div>
          </Section>
          <Section n="6" title="Riepiloghi dopo la sessione" note="Scrivi gli appunti come vengono: l'AI prepara la bozza, tu la controlli e la approvi.">
            <Recaps id={id} pack={pack} engineReady={engineReady} onChange={setPack} />
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ n, title, note, children }: { n: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-5 flex items-baseline gap-3 border-t border-line pt-5">
        <span className="display text-[15px] text-muted">0{n}</span>
        <h2 className="display text-[26px]">{title}</h2>
      </div>
      {note && <p className="-mt-3 mb-5 text-[13px] text-muted">{note}</p>}
      {children}
    </section>
  );
}

function recapText(r: WeekPack["recaps"][number]) {
  if (!r.draft) return "";
  return [
    `Ciao ${r.participant}, ecco il tuo riepilogo della settimana.`,
    "",
    "Cosa hai fatto bene:",
    ...r.draft.wentWell.map((w) => `- ${w}`),
    "",
    "Da sistemare:",
    ...r.draft.corrections.map((c) => `- "${c.said}" → "${c.better}" (${c.why})`),
    "",
    `Il compito della settimana: ${r.draft.task}`,
  ].join("\n");
}

function Recaps({ id, pack, engineReady, onChange }: { id: string; pack: WeekPack; engineReady: boolean; onChange: (p: WeekPack) => void }) {
  const [participant, setParticipant] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!participant.trim()) return setError("Scrivi il nome del partecipante.");
    if (notes.trim().length < 10) return setError("Scrivi almeno qualche riga di appunti.");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/weeks/${id}/recap`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ participant, notes }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore");
      onChange(data);
      setParticipant("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function patch(body: object) {
    const res = await fetch(`/api/weeks/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-5">
        <label className="mb-1 block text-[13px] font-bold" htmlFor="rp">Partecipante</label>
        <input id="rp" value={participant} onChange={(e) => { setParticipant(e.target.value); setError(null); }}
          className="mb-4 w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[14px]" placeholder="Giulia" />
        <label className="mb-1 block text-[13px] font-bold" htmlFor="rn">Appunti del tutor</label>
        <textarea id="rn" value={notes} onChange={(e) => { setNotes(e.target.value); setError(null); }} rows={6}
          className="mb-4 w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[14px]"
          placeholder={"ha detto \"I'm agree\" due volte\nottimo esempio sul report del cliente\nha usato \"I see your point, but\" bene\nparla poco nel gruppo grande"} />
        {error && <p className="mb-3 text-[13px] text-bad" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy || !engineReady} title={engineReady ? undefined : "Serve ANTHROPIC_API_KEY"}>
          {busy ? "Scrivo la bozza…" : "Prepara la bozza"}
        </button>
      </form>
      <div className="space-y-4">
        {pack.recaps.length === 0 && <p className="text-[14px] text-muted">Ancora nessun riepilogo per questa settimana.</p>}
        {pack.recaps.map((r) => (
          <article key={r.id} className="rounded-2xl border border-line bg-card p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="display text-[20px]">{r.participant}</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${r.status === "approved" ? "bg-lime" : "bg-[#efecff]"}`}>{r.status === "approved" ? "Approvato" : "Bozza"}</span>
            </div>
            {r.draft && (
              <div className="space-y-3 text-[14px]">
                <ul className="space-y-1">{r.draft.wentWell.map((w) => <li key={w}>✓ {w}</li>)}</ul>
                <ul className="space-y-1">{r.draft.corrections.map((c) => <li key={c.said}><span className="text-ink/50 line-through">{c.said}</span> → <strong>{c.better}</strong> <span className="text-ink-2">· {c.why}</span></li>)}</ul>
                <p><strong>Compito:</strong> {r.draft.task}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn btn-ghost" type="button" onClick={async () => { await navigator.clipboard.writeText(recapText(r)); setCopied(r.id); }}>
                {copied === r.id ? "Copiato" : "Copia il testo"}
              </button>
              {r.status === "draft"
                ? <button className="btn btn-lime" type="button" onClick={() => patch({ recapId: r.id, recapStatus: "approved" })}>Approva</button>
                : <button className="btn btn-ghost" type="button" onClick={() => patch({ recapId: r.id, recapStatus: "draft" })}>Riporta in bozza</button>}
              <button className="btn btn-ghost" type="button" onClick={() => patch({ recapId: r.id, remove: true })}>Elimina</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
