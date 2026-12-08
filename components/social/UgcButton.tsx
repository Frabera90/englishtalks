"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Studio: adds the "Ti suona familiare?" posts (data/ugcPosts.ts) to their slots, as drafts. */
export function UgcButton({ total }: { total: number }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function run() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/social/ugc", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Errore");
      setMsg(d.added.length ? `Aggiunti ${d.added.length} post in bozza.` : "Erano già tutti nel calendario.");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Errore");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3 rounded-[22px] border border-line bg-[#efecff] p-5">
      <div className="mr-auto max-w-xl">
        <p className="text-[15px] font-extrabold">Ti suona familiare? · {total} post con selfie</p>
        <p className="text-[13px] text-ink-2">Una foto e una frase in cui chi guarda si riconosce. Non sono testimonianze: niente nomi. Vanno nel secondo post Instagram (18:30) delle settimane 51–53, in bozza.</p>
      </div>
      <button className="btn btn-primary" disabled={busy} onClick={run}>{busy ? "Aggiungo…" : "Aggiungi al calendario"}</button>
      {msg && <p className="w-full text-[13px] font-semibold">{msg}</p>}
    </div>
  );
}
