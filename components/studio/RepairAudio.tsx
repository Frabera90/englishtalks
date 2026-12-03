"use client";
import { useState } from "react";

// One-off fix for episodes joined before 3 Dec 2026: re-saves each MP3 without the per-line
// header frames, so iPhones read the full length. Free: no voice is regenerated.
export function RepairAudio() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function run() {
    setState("busy"); setMsg("");
    try {
      const res = await fetch("/api/studio/repair-audio", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `Errore ${res.status}`);
      setState("done");
      setMsg(`Controllati ${data.checked} audio, sistemati ${data.repaired.length}.`);
    } catch (e) {
      setState("error"); setMsg(e instanceof Error ? e.message : String(e));
    }
  }
  return (
    <section className="mb-8 rounded-2xl border border-line bg-card p-6">
      <p className="display text-2xl">Audio delle lezioni su iPhone</p>
      <p className="mt-1 max-w-2xl text-[13px] text-muted">
        Gli episodi creati prima del 3 dicembre su iPhone risultano lunghi 2 secondi: il testo si ferma e la barra non avanza. Questo pulsante li sistema tutti, gratis, senza rifare le voci. Si può premere più volte.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={state === "busy"} onClick={run}>{state === "busy" ? "Sistemo… (1–2 minuti)" : "Sistema gli audio"}</button>
        {msg && <span className={`text-[13px] ${state === "error" ? "text-bad" : "text-ok"}`}>{msg}</span>}
      </div>
    </section>
  );
}
