"use client";
import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import type { PostStatus, SocialPost } from "@/lib/social/types";
import { FORMATS, formatById, isReel, TINT_HEX } from "@/lib/social/formats";
import { dayLabel, weekRangeLabel } from "@/lib/social/plan";

// Every post of every week on one page, as compact cards with filters.
// Reviewing and editing still happen in the week view, where slides and reels are rendered.

const PLATFORM_LABEL = { instagram: "Instagram", linkedin: "LinkedIn" } as const;
const STATUS_LABEL: Record<PostStatus, string> = { draft: "Bozza", approved: "Approvato", published: "Pubblicato" };
const STATUS_CLASS: Record<PostStatus, string> = { draft: "bg-lilac", approved: "bg-lime", published: "bg-ink text-paper" };

type Filters = { platform: string; status: string; kind: string; format: string; week: string };

const pick = (v: string | undefined, allowed: string[]) => (v && allowed.includes(v) ? v : "tutti");

/** *asterisks* in copy mark the words set in italic on the slides. */
function Accent({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/g).map((part, i) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { id: string; label: string }[] }) {
  return (
    <label className="block text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[14px] font-normal normal-case tracking-normal text-ink">
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function AllPosts({ posts, initial }: { posts: SocialPost[]; initial: { status?: string; kind?: string; platform?: string } }) {
  const [f, setF] = useState<Filters>({
    platform: pick(initial.platform, ["instagram", "linkedin"]),
    status: pick(initial.status, ["bozza", "approvato", "pubblicato"]),
    kind: pick(initial.kind, ["carosello", "reel"]),
    format: "tutti",
    week: "tutti",
  });
  const set = (k: keyof Filters) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const weeks = useMemo(() => [...new Set(posts.map((p) => p.week))].sort(), [posts]);
  const usedFormats = useMemo(() => FORMATS.filter((fm) => posts.some((p) => p.format === fm.id)), [posts]);

  const statusOf: Record<string, PostStatus> = { bozza: "draft", approvato: "approved", pubblicato: "published" };
  const shown = posts.filter(
    (p) =>
      (f.platform === "tutti" || p.platform === f.platform) &&
      (f.status === "tutti" || p.status === statusOf[f.status]) &&
      (f.kind === "tutti" || (f.kind === "reel") === isReel(p.format)) &&
      (f.format === "tutti" || p.format === f.format) &&
      (f.week === "tutti" || p.week === f.week),
  );
  const filtered = Object.entries(f).some(([, v]) => v !== "tutti");

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3 rounded-[22px] border border-line bg-card p-4 sm:p-5 lg:grid-cols-5">
        <Choice label="Piattaforma" value={f.platform} onChange={set("platform")} options={[{ id: "tutti", label: "Tutte" }, { id: "instagram", label: "Instagram" }, { id: "linkedin", label: "LinkedIn" }]} />
        <Choice label="Stato" value={f.status} onChange={set("status")} options={[{ id: "tutti", label: "Tutti" }, { id: "bozza", label: "Da rivedere (bozza)" }, { id: "approvato", label: "Approvati" }, { id: "pubblicato", label: "Pubblicati" }]} />
        <Choice label="Tipo" value={f.kind} onChange={set("kind")} options={[{ id: "tutti", label: "Tutti" }, { id: "carosello", label: "Caroselli e post" }, { id: "reel", label: "Reel" }]} />
        <Choice label="Rubrica" value={f.format} onChange={set("format")} options={[{ id: "tutti", label: "Tutte" }, ...usedFormats.map((fm) => ({ id: fm.id, label: fm.name }))]} />
        <Choice label="Settimana" value={f.week} onChange={set("week")} options={[{ id: "tutti", label: "Tutte" }, ...weeks.map((w) => ({ id: w, label: `Settimana ${w.split("-W")[1]} · ${weekRangeLabel(w)}` }))]} />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 text-[14px]">
        <p><strong>{shown.length}</strong> di {posts.length} post</p>
        {filtered && <button className="text-[13px] font-semibold underline underline-offset-4" onClick={() => setF({ platform: "tutti", status: "tutti", kind: "tutti", format: "tutti", week: "tutti" })}>Togli i filtri</button>}
      </div>

      {shown.length === 0 ? (
        <p className="text-muted">{posts.length ? "Nessun post con questi filtri." : "Ancora nessun post scritto."}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => {
            const fm = formatById(p.format);
            const reel = isReel(p.format);
            return (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-card">
                <div className="h-2" style={{ background: TINT_HEX[fm.tint] }} aria-hidden />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {PLATFORM_LABEL[p.platform]} · {reel ? "Reel" : "Post"} · {fm.name}
                  </p>
                  <p className="mt-1 text-[12.5px] text-ink-2">Sett. {p.week.split("-W")[1]} · {dayLabel(p.week, p.day)}</p>
                  <p className="display mt-3 text-[20px] leading-snug"><Accent text={p.hook} /></p>
                  <p className="mt-2 line-clamp-3 text-[13.5px] text-ink-2">{p.caption}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${STATUS_CLASS[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                    {reel && <span className="rounded-full bg-paper-2 px-2.5 py-0.5 text-[11px] font-bold">{p.voice ? "Voce pronta" : "Voce da generare"}</span>}
                    {p.qc && p.qc.length > 0 && <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-bold text-warn">{p.qc.length} avvisi</span>}
                    <Link href={`/studio/social?w=${p.week}#post-${p.id}`} className="ml-auto text-[13px] font-bold underline-offset-4 hover:underline">Apri →</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
