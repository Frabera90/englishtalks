"use client";
import { useState } from "react";

type Item = { id: string; label: string; hasGlossary: boolean; simplified: boolean; hasAudio: boolean };

// Bulk jobs on the season's lessons, three at a time, each step its own request (Vercel's 5-minute limit).
export function BulkLessons({ items }: { items: Item[] }) {
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function post(url: string, body: object) {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
  }

  async function run(list: Item[], steps: ("simplify" | "glossary" | "audio")[]) {
    setBusy(true);
    setLog([`Inizio: ${list.length} lezioni.`]);
    let i = 0;
    const worker = async () => {
      while (i < list.length) {
        const it = list[i++];
        try {
          for (const step of steps) {
            if (step === "audio") await post(`/api/weeks/${it.id}/audio`, {});
            else await post(`/api/weeks/${it.id}/generate`, { part: step });
          }
          setLog((l) => [...l, `✓ ${it.label}`]);
        } catch (e) {
          setLog((l) => [...l, `✗ ${it.label}: ${e instanceof Error ? e.message : String(e)}`]);
        }
      }
    };
    // Voices: ElevenLabs allows 2 requests at a time and each lesson already uses both.
    await Promise.all(Array.from({ length: steps.includes("audio") ? 1 : 3 }, worker));
    setLog((l) => [...l, "Finito."]);
    setBusy(false);
  }

  const missing = items.filter((x) => !x.hasGlossary);
  const firstWeeks = items.filter((x) => /-w[12]-/.test(x.id) && !x.simplified);

  return (
    <section className="mb-8 rounded-2xl border border-line bg-card p-6">
      <p className="display text-2xl">Lezioni: semplificare e tradurre</p>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <p className="text-[14px] font-bold">Parole cliccabili con traduzione</p>
          <p className="mt-1 text-[13px] text-muted">Prepara le traduzioni delle lezioni che non le hanno: {missing.length} di {items.length}. Circa 0,05–0,10 $ a lezione, una volta sola.</p>
          <button className="btn btn-primary mt-3" disabled={busy || !missing.length} onClick={() => run(missing, ["glossary"])}>
            {missing.length ? `Prepara ${missing.length} traduzioni` : "Tutte pronte"}
          </button>
        </div>
        <div>
          <p className="text-[14px] font-bold">Dialoghi più semplici: settimane 1 e 2</p>
          <p className="mt-1 text-[13px] text-muted">
            Riscrive il dialogo in inglese più semplice (stessa storia), rifà le traduzioni e le voci. Da fare: {firstWeeks.length} lezioni. Circa 0,05 $ ciascuna di Claude e ~3.500 crediti ElevenLabs ciascuna: le altre settimane una alla volta, dalla loro pagina.
          </p>
          <button className="btn btn-primary mt-3" disabled={busy || !firstWeeks.length} onClick={() => confirm("Semplificare e rifare le voci delle settimane 1 e 2? Si consumano crediti ElevenLabs.") && run(firstWeeks, ["simplify", "glossary", "audio"])}>
            {firstWeeks.length ? `Semplifica ${firstWeeks.length} lezioni` : "Già fatte"}
          </button>
        </div>
      </div>
      {log.length > 0 && <pre className="mt-4 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl bg-paper-2 p-3 text-[12.5px]">{log.join("\n")}</pre>}
    </section>
  );
}
