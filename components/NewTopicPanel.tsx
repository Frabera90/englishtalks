"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AREA_LABEL, AREAS, LEVELS, type Area, type Level } from "@/lib/types";

interface Idea {
  title: string;
  angle: string;
  sourceUrl: string;
}

export function NewTopicPanel({ defaultOpen, engineReady }: { defaultOpen: boolean; engineReady: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [title, setTitle] = useState("");
  const [angle, setAngle] = useState("");
  const [area, setArea] = useState<Area>("work");
  const [levels, setLevels] = useState<Level[]>(["B2"]);
  const [busy, setBusy] = useState<"create" | "suggest" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ideas, setIdeas] = useState<Idea[] | null>(null);

  const toggleLevel = (l: Level) =>
    setLevels((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l].sort()));

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy("create");
    setError(null);
    const res = await fetch("/api/topics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title, area, levels, angle }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) return setError(data.error);
    router.push(`/studio/temi/${data.id}`);
  }

  async function suggest() {
    setBusy("suggest");
    setError(null);
    setIdeas(null);
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ area }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) return setError(data.error);
    setIdeas(data.ideas);
  }

  if (!open) {
    return (
      <button className="btn btn-primary" onClick={() => setOpen(true)}>
        Nuovo tema
      </button>
    );
  }

  return (
    <section className="animate-rise rounded-2xl border border-line bg-card p-6 md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Nuovo tema</p>
          <p className="max-w-xl text-[14px] text-muted">
            Scrivi un tema o fatti proporre idee fresche. Da un tema il motore produce ricerca, percorso per livello e contenuti social.
          </p>
        </div>
        <button className="text-[13px] text-muted hover:text-ink" onClick={() => setOpen(false)}>
          Chiudi
        </button>
      </div>

      <form onSubmit={create} className="grid gap-5 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold">Tema</span>
            <input className="field font-serif text-[18px]" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Es. Is the open-plan office finally dead?" required minLength={5} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold">Angolo (facoltativo)</span>
            <input className="field" value={angle} onChange={(e) => setAngle(e.target.value)} placeholder="Cosa rende il tema interessante da discutere" />
          </label>
        </div>
        <div className="space-y-4 md:w-64">
          <fieldset>
            <legend className="mb-1.5 text-[12px] font-semibold">Area</legend>
            <div className="flex flex-wrap gap-1.5">
              {AREAS.map((a) => (
                <button type="button" key={a} onClick={() => setArea(a)} aria-pressed={area === a}
                  className={`rounded-full border px-3 py-1 text-[12px] ${area === a ? "border-ink bg-ink text-paper" : "border-line-2 hover:border-ink"}`}>
                  {AREA_LABEL[a]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-[12px] font-semibold">Livelli del percorso</legend>
            <div className="flex gap-1.5">
              {LEVELS.map((l) => (
                <button type="button" key={l} onClick={() => toggleLevel(l)} aria-pressed={levels.includes(l)}
                  className={`rounded-full border px-3 py-1 text-[12px] font-semibold ${levels.includes(l) ? "border-ink bg-ink text-paper" : "border-line-2 hover:border-ink"}`}>
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button className="btn btn-primary" disabled={busy !== null || levels.length === 0}>
            {busy === "create" ? "Creo…" : "Crea tema"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={suggest} disabled={busy !== null || !engineReady}>
            {busy === "suggest" ? "Cerco idee sul web…" : `Proponi idee per ${AREA_LABEL[area]}`}
          </button>
          {!engineReady && <span className="text-[12px] text-muted">Le proposte richiedono la Claude API (Impostazioni).</span>}
          {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
        </div>
      </form>

      {ideas && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="eyebrow mb-3">Idee trovate</p>
          {ideas.length === 0 ? (
            <p className="text-[14px] text-muted">Nessuna idea con una fonte verificabile. Riprova.</p>
          ) : (
            <ul className="divide-y divide-line">
              {ideas.map((i) => (
                <li key={i.title} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div className="max-w-2xl">
                    <p className="font-serif text-[17px]">{i.title}</p>
                    <p className="text-[13px] text-muted">{i.angle}</p>
                    <a href={i.sourceUrl} target="_blank" rel="noreferrer" className="text-[12px] text-accent underline-offset-2 hover:underline">
                      Fonte ↗
                    </a>
                  </div>
                  <button className="btn btn-ghost" onClick={() => { setTitle(i.title); setAngle(i.angle); }}>
                    Usa questa
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
