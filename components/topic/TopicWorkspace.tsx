"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { CalendarItem, StepStatus, Topic } from "@/lib/types";
import { CHANNEL_LABEL } from "@/lib/types";
import { AreaTag, formatRome, PublishPill, SampleNotice } from "@/components/ui";
import { BriefView } from "./BriefView";
import { LearningView } from "./LearningView";
import { SocialView } from "./SocialView";
import { QcView } from "./QcView";

type Step = "research" | "learning" | "social" | "qc";
const STEPS: { key: Step; label: string; hint: string }[] = [
  { key: "research", label: "Ricerca", hint: "Cerca fonti recenti e verificabili" },
  { key: "learning", label: "Percorso", hint: "Articolo, podcast, vocabolario, esercizi" },
  { key: "social", label: "Social", hint: "LinkedIn, carosello, reel, newsletter" },
  { key: "qc", label: "Controllo", hint: "Verifica fatti, citazioni, lingua" },
];
const TABS = [
  { key: "brief", label: "Ricerca & fonti" },
  { key: "learning", label: "Percorso" },
  { key: "social", label: "Social" },
  { key: "qc", label: "Controllo qualità" },
] as const;
type Tab = (typeof TABS)[number]["key"];

export function TopicWorkspace(props: { topic: Topic; calendar: CalendarItem[]; engineReady: boolean; ttsReady: boolean }) {
  const { topic, calendar, engineReady, ttsReady } = props;
  const router = useRouter();
  const [running, setRunning] = useState<Step | null>(null);
  const [error, setError] = useState<string | null>(topic.lastError ?? null);
  const [tab, setTab] = useState<Tab>(topic.brief ? "learning" : "brief");
  const [slot, setSlot] = useState(0);
  const [scheduling, setScheduling] = useState(false);

  const canRun = (s: Step) => {
    if (!engineReady || running) return false;
    if (s === "research") return true;
    if (!topic.brief) return false;
    if (s === "qc") return Boolean(topic.social || Object.keys(topic.learning).length);
    return true;
  };

  async function run(step: Step): Promise<boolean> {
    setRunning(step);
    setError(null);
    const res = await fetch(`/api/topics/${topic.id}/run`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ step }),
    });
    const data = await res.json().catch(() => ({}));
    setRunning(null);
    router.refresh();
    if (!res.ok) {
      setError(data.error ?? "Errore");
      return false;
    }
    if (step === "research") setTab("brief");
    if (step === "learning") setTab("learning");
    if (step === "social") setTab("social");
    if (step === "qc") setTab("qc");
    return true;
  }

  async function runAll() {
    for (const s of STEPS) {
      if (topic.steps[s.key] === "done" && s.key !== "qc") continue;
      if (!(await run(s.key))) break;
    }
  }

  async function schedule() {
    setScheduling(true);
    setError(null);
    const res = await fetch(`/api/topics/${topic.id}/schedule`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slot }),
    });
    const data = await res.json().catch(() => ({}));
    setScheduling(false);
    if (!res.ok) return setError(data.error ?? "Errore");
    router.refresh();
  }

  async function remove() {
    if (!confirm("Eliminare il tema e le sue uscite in calendario? L'operazione non si può annullare.")) return;
    await fetch(`/api/topics/${topic.id}`, { method: "DELETE" });
    router.push("/studio/temi");
    router.refresh();
  }

  const ready = topic.steps.qc === "done" && topic.qc?.passed;
  const statusOf = (s: Step): StepStatus => (running === s ? "running" : topic.steps[s]);

  return (
    <div className="animate-rise">
      <Link href="/studio/temi" className="mb-6 inline-block text-[13px] text-muted hover:text-ink">← Temi</Link>

      <header className="mb-10 border-b border-line pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <AreaTag area={topic.area} />
          <span className="text-[12px] font-semibold text-muted">Livelli {topic.levels.join(" · ")}</span>
          <span className="text-[12px] text-muted">Settimana {topic.week.split("-W")[1]}</span>
        </div>
        <h1 className="display max-w-4xl text-4xl md:text-[56px]">{topic.title}</h1>
        {(topic.brief?.angle || topic.angle) && (
          <p className="mt-4 max-w-2xl font-serif text-[20px] italic text-ink-2">{topic.brief?.angle ?? topic.angle}</p>
        )}
        {topic.isSample && <div className="mt-5 max-w-xl"><SampleNotice /></div>}
      </header>

      {/* Pipeline */}
      <section aria-label="Pipeline" className="mb-10">
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {STEPS.map((s, i) => {
            const st = statusOf(s.key);
            return (
              <li key={s.key} className="flex flex-col gap-3 bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">{String(i + 1).padStart(2, "0")} · {s.label}</span>
                  <StatusWord status={st} />
                </div>
                <p className="text-[12px] text-muted">{s.hint}</p>
                <button className="btn btn-ghost mt-auto self-start" disabled={!canRun(s.key)} onClick={() => run(s.key)}>
                  {st === "running" ? "In corso…" : st === "done" ? "Rigenera" : "Avvia"}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={runAll} disabled={!engineReady || running !== null}>
            {running ? `Lavoro su: ${STEPS.find((s) => s.key === running)?.label}…` : "Esegui tutta la pipeline"}
          </button>
          {!engineReady && (
            <p className="text-[13px] text-muted">
              Generazione disattivata: manca la Claude API. <Link href="/studio/impostazioni" className="underline">Configura</Link>
            </p>
          )}
          {running && <p className="text-[13px] text-muted">Può richiedere fino a qualche minuto: il motore cerca, scrive e verifica.</p>}
        </div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-4 py-3 text-[13px] text-bad">{error}</p>}
      </section>

      {/* Publishing */}
      <section className="mb-12 rounded-2xl bg-paper-2 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="eyebrow mb-2">Pubblicazione</h2>
            {calendar.length > 0 ? (
              <ul className="space-y-1.5 text-[13px]">
                {calendar.map((c) => (
                  <li key={c.id} className="flex items-center gap-3">
                    <span className="w-44 text-muted">{CHANNEL_LABEL[c.channel]}</span>
                    <span className="w-36 tabular-nums">{formatRome(c.publishAt)}</span>
                    <PublishPill status={c.status} />
                  </li>
                ))}
              </ul>
            ) : ready ? (
              <p className="text-[14px] text-ink-2">Controllo superato. Scegli lo slot della settimana e programma LinkedIn, carosello e reel.</p>
            ) : (
              <p className="text-[14px] text-muted">Si può programmare dopo che il controllo qualità è stato superato.</p>
            )}
          </div>
          {calendar.length === 0 && ready && (
            <div className="flex items-center gap-2">
              <select className="field w-auto" value={slot} onChange={(e) => setSlot(Number(e.target.value))} aria-label="Slot settimanale">
                <option value={0}>Slot 1 · mer/gio</option>
                <option value={1}>Slot 2 · gio/sab</option>
                <option value={2}>Slot 3 · lun/mar</option>
              </select>
              <button className="btn btn-primary" onClick={schedule} disabled={scheduling}>
                {scheduling ? "Programmo…" : "Programma"}
              </button>
            </div>
          )}
          {calendar.length > 0 && <Link href="/studio/calendario" className="btn btn-ghost">Gestisci nel calendario</Link>}
        </div>
      </section>

      {/* Tabs */}
      <div role="tablist" aria-label="Contenuti del tema" className="mb-8 flex gap-6 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-[14px] font-semibold transition-colors ${
              tab === t.key ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" key={tab} className="animate-rise">
        {tab === "brief" && <BriefView brief={topic.brief} />}
        {tab === "learning" && <LearningView topic={topic} ttsReady={ttsReady} />}
        {tab === "social" && <SocialView topic={topic} ttsReady={ttsReady} />}
        {tab === "qc" && <QcView qc={topic.qc} stale={topic.steps.qc !== "done"} />}
      </div>

      <footer className="mt-20 border-t border-line pt-6">
        <button onClick={remove} className="text-[13px] text-muted hover:text-bad">Elimina tema</button>
      </footer>
    </div>
  );
}

function StatusWord({ status }: { status: StepStatus }) {
  const map: Record<StepStatus, [string, string]> = {
    todo: ["Da fare", "text-faint"],
    running: ["In corso", "text-warn"],
    done: ["Fatto", "text-ok"],
    error: ["Errore", "text-bad"],
  };
  const [label, cls] = map[status];
  return <span className={`text-[11px] font-semibold ${cls}`}>{label}</span>;
}
