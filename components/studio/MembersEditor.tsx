"use client";
import { useState } from "react";
import type { Member } from "@/lib/types";

type Draft = { id?: string; name: string; email: string; level: "B1" | "B2"; startDate: string; sessionDay: string; sessionTime: string; callUrl: string; active: boolean; leadId?: string };
type Candidate = { leadId: string; name: string; email: string; level?: string };

const nextMonday = () => {
  const d = new Date();
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return d.toLocaleDateString("sv-SE");
};
const empty = (): Draft => ({ name: "", email: "", level: "B1", startDate: "2027-01-11", sessionDay: "giovedì", sessionTime: "19:00", callUrl: "", active: true });
const fromMember = (m: Member): Draft => ({ id: m.id, name: m.name, email: m.email, level: m.level, startDate: m.startDate, sessionDay: m.sessionDay ?? "", sessionTime: m.sessionTime ?? "", callUrl: m.callUrl ?? "", active: m.active, leadId: m.leadId });

export function MembersEditor({ initial, candidates, mailOn }: { initial: Member[]; candidates: Candidate[]; mailOn: boolean }) {
  const [list, setList] = useState(initial);
  const [d, setD] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ id: string; text: string; bad?: boolean } | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => (x ? { ...x, [k]: v } : x));

  async function save() {
    if (!d) return;
    setBusy("save"); setMsg(null);
    const res = await fetch("/api/members", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) { setMsg({ id: "form", text: data.error ?? "Non salvato", bad: true }); return; }
    const m: Member = data.member;
    setList((l) => [...l.filter((x) => x.id !== m.id), m].sort((a, b) => a.name.localeCompare(b.name)));
    setD(null);
    setMsg({ id: m.id, text: "Salvato. Ora mandagli il link di accesso." });
  }
  async function link(m: Member, send: boolean) {
    setBusy(`${m.id}-${send}`); setMsg(null);
    const res = await fetch(`/api/members/${m.id}/link`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ send }) });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (data.url && !send) { await navigator.clipboard.writeText(data.url).catch(() => {}); setMsg({ id: m.id, text: "Link copiato: incollalo in un messaggio (vale 30 giorni)." }); return; }
    if (!res.ok) { if (data.url) await navigator.clipboard.writeText(data.url).catch(() => {}); setMsg({ id: m.id, text: `${data.error ?? "Errore"}${data.url ? " Il link è stato copiato." : ""}`, bad: true }); return; }
    setMsg({ id: m.id, text: `Email con il link mandata a ${m.email}.` });
  }
  async function remove(m: Member) {
    if (!confirm(`Togliere ${m.name} dagli iscritti? Perde l'accesso all'area.`)) return;
    await fetch(`/api/members/${m.id}`, { method: "DELETE" });
    setList((l) => l.filter((x) => x.id !== m.id));
  }

  const field = "w-full rounded-xl border border-line-2 bg-card px-3 py-2.5 text-[16px] outline-none focus:border-ink";
  const label = "block text-[12px] font-bold text-muted";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={() => setD({ ...empty(), startDate: "2027-01-11" })}>Nuovo iscritto</button>
        {!mailOn && <span className="text-[13px] font-semibold text-warn">Email automatiche non attive: usa &quot;Copia link&quot; e mandalo a mano.</span>}
      </div>

      {candidates.length > 0 && !d && (
        <div className="mb-6 rounded-2xl bg-lime-soft p-4">
          <p className="text-[13px] font-bold">Hanno pagato ma non sono ancora iscritti</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {candidates.map((c) => (
              <button key={c.leadId} className="rounded-full bg-card px-3 py-1.5 text-[13px] font-bold hover:bg-paper-2"
                onClick={() => setD({ ...empty(), name: c.name, email: c.email, level: c.level === "B2" || c.level === "C1" || c.level === "C2" ? "B2" : "B1", leadId: c.leadId })}>
                + {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {d && (
        <div className="mb-8 grid gap-4 rounded-2xl border border-line bg-card p-5 md:grid-cols-2">
          <label className={label}>Nome e cognome<input className={field} value={d.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label className={label}>Email<input className={field} type="email" value={d.email} onChange={(e) => set("email", e.target.value)} autoCapitalize="off" /></label>
          <label className={label}>Livello
            <select className={field} value={d.level} onChange={(e) => set("level", e.target.value as "B1" | "B2")}><option>B1</option><option>B2</option></select>
          </label>
          <label className={label}>Lunedì della sua settimana 1
            <input className={field} type="date" value={d.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </label>
          <label className={label}>Giorno della sessione<input className={field} value={d.sessionDay} onChange={(e) => set("sessionDay", e.target.value)} placeholder="giovedì" /></label>
          <label className={label}>Ora<input className={field} value={d.sessionTime} onChange={(e) => set("sessionTime", e.target.value)} placeholder="19:00" /></label>
          <label className={`${label} md:col-span-2`}>Link fisso della call (facoltativo)<input className={field} value={d.callUrl} onChange={(e) => set("callUrl", e.target.value)} placeholder="https://meet.google.com/…" /></label>
          <label className="flex items-center gap-2 text-[14px] font-semibold"><input type="checkbox" checked={d.active} onChange={(e) => set("active", e.target.checked)} /> Attivo (può entrare nell&apos;area)</label>
          <div className="flex flex-wrap items-center gap-2 md:col-span-2">
            <button className="btn btn-primary" disabled={busy === "save"} onClick={save}>{busy === "save" ? "Salvo…" : "Salva"}</button>
            <button className="btn btn-ghost" onClick={() => setD(null)}>Annulla</button>
            {msg?.id === "form" && <span className="text-[13px] font-semibold text-bad">{msg.text}</span>}
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-2 p-6 text-[14px] text-ink-2">Ancora nessun iscritto. Quando qualcuno paga il Gruppo fondatori, aggiungilo qui e mandagli il link: entra nella sua area con le lezioni del suo livello.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((m) => (
            <li key={m.id} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[16px] font-bold">{m.name} {!m.active && <span className="ml-1 rounded-full bg-paper-2 px-2 py-0.5 text-[11px] text-muted">non attivo</span>}</p>
                  <p className="break-all text-[13px] text-muted">{m.email}</p>
                  <p className="mt-1 text-[13px]">{m.level} · da lunedì {new Date(`${m.startDate}T12:00:00`).toLocaleDateString("it-IT", { day: "numeric", month: "long" })}{m.sessionDay ? ` · ${m.sessionDay} ${m.sessionTime ?? ""}` : ""} · {Object.keys(m.notes ?? {}).length} appunti · {m.words?.length ?? 0} parole</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-lime !py-2" disabled={!mailOn || busy !== null} onClick={() => link(m, true)}>{busy === `${m.id}-true` ? "Invio…" : "Manda link"}</button>
                  <button className="btn btn-ghost !py-2" disabled={busy !== null} onClick={() => link(m, false)}>Copia link</button>
                  <button className="btn btn-ghost !py-2" onClick={() => setD(fromMember(m))}>Modifica</button>
                  <button className="btn btn-ghost !py-2" onClick={() => remove(m)}>Togli</button>
                </div>
              </div>
              {msg?.id === m.id && <p className={`mt-2 text-[13px] font-semibold ${msg.bad ? "text-bad" : "text-ok"}`}>{msg.text}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
