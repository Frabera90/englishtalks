"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { SocialPost } from "@/lib/social/types";
import { formatById } from "@/lib/social/formats";
import { publishAt, SLOT_TIME, slotOf } from "@/lib/social/autopilot";
import { dayLabel, defaultClubWeek, planWeek, shiftWeek, type Slot } from "@/lib/social/plan";
import { LAUNCH_SEASON } from "@/data/curriculum";
import { PostPreview } from "./PostPreview";

// The week's 21 posts (3 a day): plan, generate (two at a time), review, edit, approve, download.

const PLATFORM = { instagram: "Instagram", linkedin: "LinkedIn" } as const;

async function api<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "content-type": "application/json" } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
  return data as T;
}

export function SocialBoard({ week, initial, engineReady }: { week: string; initial: SocialPost[]; engineReady: boolean }) {
  const [posts, setPosts] = useState<Record<string, SocialPost>>(() => Object.fromEntries(initial.map((p) => [p.id, p])));
  const [clubWeek, setClubWeek] = useState(defaultClubWeek(week));
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);
  const stop = useRef(false);
  const slots = useMemo(() => planWeek(week, clubWeek), [week, clubWeek]);
  const missing = slots.filter((s) => !posts[s.id]);
  const approved = Object.values(posts).filter((p) => p.status !== "draft").length;
  const cw = LAUNCH_SEASON.weeks.find((w) => w.n === clubWeek);

  function mark(id: string, on: boolean) {
    setBusy((b) => { const n = new Set(b); if (on) n.add(id); else n.delete(id); return n; });
  }

  async function generate(slot: Slot) {
    mark(slot.id, true);
    setErrors((e) => { const n = { ...e }; delete n[slot.id]; return n; });
    try {
      const post = await api<SocialPost>("/api/social/generate", { method: "POST", body: JSON.stringify({ week, slotId: slot.id, clubWeek }) });
      setPosts((p) => ({ ...p, [post.id]: post }));
    } catch (e) {
      setErrors((x) => ({ ...x, [slot.id]: e instanceof Error ? e.message : String(e) }));
    }
    mark(slot.id, false);
  }

  async function generateMissing() {
    setRunning(true);
    stop.current = false;
    const queue = [...missing];
    // two at a time: quick enough, gentle on the API
    await Promise.all([0, 1].map(async () => {
      while (queue.length && !stop.current) await generate(queue.shift()!);
    }));
    setRunning(false);
  }

  async function voice(id: string) {
    mark(id, true);
    setErrors((e) => { const n = { ...e }; delete n[id]; return n; });
    try {
      const post = await api<SocialPost>(`/api/social/posts/${id}/voice`, { method: "POST", body: "{}" });
      setPosts((p) => ({ ...p, [id]: post }));
    } catch (e) {
      setErrors((x) => ({ ...x, [id]: e instanceof Error ? e.message : String(e) }));
    }
    mark(id, false);
  }

  async function patch(id: string, body: object) {
    const post = await api<SocialPost>(`/api/social/posts/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    setPosts((p) => ({ ...p, [id]: post }));
  }
  async function remove(id: string) {
    if (!confirm("Eliminare questo post? Potrai rigenerarlo.")) return;
    await api(`/api/social/posts/${id}`, { method: "DELETE" });
    setPosts((p) => { const n = { ...p }; delete n[id]; return n; });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href={`/studio/social?w=${shiftWeek(week, -1)}`} className="btn btn-ghost" aria-label="Settimana precedente">←</Link>
        <p className="display text-[22px]">Settimana {week.split("-W")[1]} <span className="text-[15px] text-muted">· {dayLabel(week, 1)} – {dayLabel(week, 7)}</span></p>
        <Link href={`/studio/social?w=${shiftWeek(week, 1)}`} className="btn btn-ghost" aria-label="Settimana successiva">→</Link>
      </div>

      <div className="mb-8 grid gap-4 rounded-[22px] border border-line bg-card p-5 md:grid-cols-[1fr_auto] md:items-end">
        <label className="block">
          <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">Tema del club di questa settimana</span>
          <select value={clubWeek} onChange={(e) => setClubWeek(Number(e.target.value))} disabled={running}
            className="mt-1 block w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[15px]">
            {LAUNCH_SEASON.weeks.map((w) => <option key={w.n} value={w.n}>Settimana {w.n} · {w.topic} · {w.move}</option>)}
          </select>
          <span className="mt-1 block text-[13px] text-muted">Metà dei post segue il tema e la mossa ({cw?.move}); l&apos;altra metà spazia nei sei territori.</span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {running ? (
            <button className="btn btn-ghost" onClick={() => { stop.current = true; }}>Fermati dopo questi</button>
          ) : (
            <button className="btn btn-primary" disabled={!engineReady || !missing.length} onClick={generateMissing}>
              {missing.length ? `Scrivi i ${missing.length} post mancanti` : "Settimana completa"}
            </button>
          )}
          <span className="text-[13px] text-muted">{slots.filter((s) => posts[s.id]).length}/{slots.length} scritti · {approved} approvati</span>
        </div>
        {!engineReady && <p className="text-[13px] text-bad md:col-span-2">Serve la chiave di Claude nelle impostazioni.</p>}
      </div>

      <div className="space-y-10">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <section key={day}>
            <h3 className="display mb-3 text-[20px]">{dayLabel(week, day)}</h3>
            <div className="grid gap-4 xl:grid-cols-2">
              {slots.filter((s) => s.day === day).map((slot) => {
                const post = posts[slot.id];
                const f = formatById(slot.format);
                if (!post)
                  return (
                    <div key={slot.id} className="flex flex-col justify-between gap-4 rounded-[22px] border border-dashed border-line-2 p-5">
                      <div>
                        <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{PLATFORM[slot.platform]} · {f.name}</p>
                        <p className="mt-1 text-[14px] text-ink-2">{slot.focus.kind === "week" ? `Sul tema della settimana: ${slot.focus.move}` : `Territorio: ${slot.focus.territory}`}</p>
                        {errors[slot.id] && <p className="mt-2 text-[13px] text-bad">{errors[slot.id]}</p>}
                      </div>
                      <button className="btn btn-ghost self-start" disabled={!engineReady || busy.has(slot.id) || running} onClick={() => generate(slot)}>
                        {busy.has(slot.id) ? "Scrivo…" : "Scrivi questo post"}
                      </button>
                    </div>
                  );
                return (
                  <SocialCard key={slot.id} post={post} busy={busy.has(slot.id)} error={errors[slot.id]}
                    onRegenerate={() => generate(slot)} onPatch={(b) => patch(post.id, b)} onDelete={() => remove(post.id)} disabled={running} onVoice={() => voice(post.id)} />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function SocialCard(props: { post: SocialPost; busy: boolean; error?: string; disabled: boolean; onRegenerate: () => void; onPatch: (b: object) => Promise<void>; onDelete: () => void; onVoice: () => void }) {
  const { post, busy } = props;
  const [editing, setEditing] = useState(false);
  return (
    <div id={`post-${post.id}`} className={`min-w-0 scroll-mt-24 rounded-[26px] ${post.status === "approved" ? "ring-2 ring-lime" : post.status === "published" ? "ring-2 ring-ink" : ""}`}>
      <PostPreview post={post} onVoice={props.onVoice} voiceBusy={busy} />
      <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
        <span className={`rounded-full px-3 py-1 text-[12px] font-extrabold ${post.status === "draft" ? "bg-lilac" : post.status === "approved" ? "bg-lime" : "bg-ink text-paper"}`}>
          {post.status === "draft" ? "Bozza" : post.status === "approved" ? "Approvato" : "Pubblicato"}
        </span>
        {post.status === "draft" && <button className="btn btn-primary" onClick={() => props.onPatch({ status: "approved" })}>Approva</button>}
        {post.status === "approved" && <button className="btn btn-ghost" onClick={() => props.onPatch({ status: "published" })}>Segna pubblicato</button>}
        {post.status !== "draft" && <button className="btn btn-ghost" onClick={() => props.onPatch({ status: "draft" })}>Riporta in bozza</button>}
        <button className="btn btn-ghost" onClick={() => setEditing((v) => !v)}>{editing ? "Chiudi modifica" : "Modifica testi"}</button>
        <button className="btn btn-ghost" disabled={busy || props.disabled} onClick={props.onRegenerate}>{busy ? "Riscrivo…" : "Riscrivi"}</button>
        <button className="btn btn-ghost text-bad" onClick={props.onDelete}>Elimina</button>
      </div>
      <AutopilotLine post={post} />
      {post.qc && post.qc.length > 0 && (
        <ul className="mt-2 rounded-xl bg-warn-soft px-4 py-2 text-[13px] text-warn">{post.qc.map((q) => <li key={q}>{q}</li>)}</ul>
      )}
      {props.error && <p className="mt-2 text-[13px] text-bad">{props.error}</p>}
      {editing && <Editor post={post} onSave={async (b) => { await props.onPatch(b); setEditing(false); }} />}
    </div>
  );
}

/** Edits every text of a post: hook, caption and each field of the format's content. */
function Editor({ post, onSave }: { post: SocialPost; onSave: (b: object) => Promise<void> }) {
  const [hook, setHook] = useState(post.hook);
  const [caption, setCaption] = useState(post.caption);
  const [content, setContent] = useState<unknown>(structuredClone(post.content));
  const [saving, setSaving] = useState(false);
  return (
    <div className="mt-3 space-y-3 rounded-[22px] border border-line bg-card p-5">
      <p className="text-[13px] text-muted">Le parole tra *asterischi* escono in corsivo nelle slide.</p>
      <Field label="Cover" value={hook} onChange={setHook} />
      <ContentFields value={content} onChange={setContent} path="" />
      <Field label={post.platform === "linkedin" ? "Testo del post" : "Didascalia"} value={caption} onChange={setCaption} long />
      <button className="btn btn-primary" disabled={saving} onClick={async () => { setSaving(true); await onSave({ hook, caption, content }); setSaving(false); }}>
        {saving ? "Salvo…" : "Salva"}
      </button>
    </div>
  );
}

const LABELS: Record<string, string> = {
  trigger: "Frase che senti", situation: "Situazione", answers: "Risposte", level: "Livello", en: "Inglese", note: "Spiegazione", formula: "Formula",
  items: "Frasi", phrase: "Frase", means: "Cosa intendono", context: "Contesto", before: "Prima", after: "Dopo", changes: "Modifiche",
  from: "Da", to: "A", why: "Perché", wrong: "Sbagliato", right: "Giusto", heard: "Cosa sentono", more: "Stessa famiglia", move: "Mossa",
  phrases: "Frasi", it: "Italiano", question: "Domanda", options: "Opzioni", answer: "Risposta giusta (0, 1, 2)", word: "Parola",
  looksLike: "Sembra", wrongExample: "Esempio sbagliato", rightExample: "Esempio giusto", instead: "Usa invece", moment: "Momento",
  script: "Copione", steal: "Frasi da rubare", mark: "Segno",
};

function ContentFields({ value, onChange, path }: { value: unknown; onChange: (v: unknown) => void; path: string }) {
  const key = path.split(".").pop() ?? "";
  const name = LABELS[key.replace(/\[\d+\]$/, "")] ?? key;
  if (typeof value === "string") return <Field label={name} value={value} onChange={onChange} long={value.length > 80} />;
  if (typeof value === "number")
    return (
      <label className="block text-[13px]">
        <span className="font-semibold">{name}</span>
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 block w-24 rounded-lg border border-line-2 bg-paper px-2 py-1" />
      </label>
    );
  if (Array.isArray(value))
    return (
      <fieldset className="space-y-2 border-l-2 border-line pl-3">
        <legend className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{name}</legend>
        {value.map((v, i) => <ContentFields key={i} value={v} path={`${path}[${i}]`} onChange={(nv) => onChange(value.map((x, k) => (k === i ? nv : x)))} />)}
      </fieldset>
    );
  if (value && typeof value === "object")
    return (
      <div className="space-y-2">
        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
          <ContentFields key={k} value={v} path={`${path}.${k}`} onChange={(nv) => onChange({ ...(value as object), [k]: nv })} />
        ))}
      </div>
    );
  return null;
}

function Field({ label, value, onChange, long }: { label: string; value: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <label className="block text-[13px]">
      <span className="font-semibold">{label}</span>
      {long ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={Math.min(10, Math.max(3, Math.ceil(value.length / 70)))}
          className="mt-1 block w-full rounded-lg border border-line-2 bg-paper px-3 py-2 text-[14px]" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block w-full rounded-lg border border-line-2 bg-paper px-3 py-2 text-[14px]" />
      )}
    </label>
  );
}

/** When the post goes out by itself, or where it went. */
function AutopilotLine({ post }: { post: SocialPost }) {
  if (post.published) {
    const at = new Date(post.published.at).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    return (
      <p className="mt-2 px-1 text-[13px] text-ink-2">
        Pubblicato dal pilota automatico il {at}
        {post.published.url && <> · <a className="font-semibold underline" href={post.published.url} target="_blank" rel="noreferrer">apri il post ↗</a></>}
      </p>
    );
  }
  const past = publishAt(post).getTime() < Date.now();
  return (
    <p className="mt-2 px-1 text-[13px] text-muted">
      {past ? "Era previsto" : "Esce"} {dayLabel(post.week, post.day).toLowerCase()} alle {SLOT_TIME[slotOf(post)]}
      {post.media && " · file pronti"}
      {post.pending && " · Instagram sta elaborando il video"}
      {post.publishError && <span className="block font-semibold text-bad">Ultimo tentativo non riuscito: {post.publishError}</span>}
    </p>
  );
}
