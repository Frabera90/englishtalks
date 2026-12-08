"use client";
import { useState } from "react";

// Studio → Sessioni: who did the level test and is waiting for the dates, and the button that emails them.
export function InviteWaiting({ waiting, toInvite, noDates }: { waiting: number; toInvite: number; noDates: number }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  async function send() {
    if (!confirm(`Mandare le date a ${toInvite} ${toInvite === 1 ? "persona" : "persone"}? Ognuno riceve solo le sessioni del suo gruppo, e mai due volte.`)) return;
    setBusy(true);
    const res = await fetch("/api/sessions/invite", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    setMsg(res.ok ? { text: `Mandate a ${data.sent} ${data.sent === 1 ? "persona" : "persone"}.${data.noDates ? ` ${data.noDates} senza date per il loro gruppo.` : ""}` } : { text: data.error ?? "Non riuscito", bad: true });
  }
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ink bg-card p-5">
      <div>
        <p className="font-bold">{waiting === 0 ? "Nessuno in attesa delle date." : `${waiting} ${waiting === 1 ? "persona ha" : "persone hanno"} fatto il test e ${waiting === 1 ? "aspetta" : "aspettano"} giorno e ora.`}</p>
        <p className="text-[13px] text-ink-2">
          {toInvite > 0 ? `${toInvite} ${toInvite === 1 ? "può ricevere" : "possono ricevere"} subito le date del proprio gruppo, con il link per prenotare con un clic.` : "Quando inserite le sessioni del loro gruppo, da qui mandate le date."}
          {noDates > 0 ? ` ${noDates} ${noDates === 1 ? "è" : "sono"} in un gruppo senza sessioni.` : ""}
        </p>
        {msg && <p className={`mt-1 text-[13px] font-semibold ${msg.bad ? "text-bad" : "text-ok"}`}>{msg.text}</p>}
      </div>
      {toInvite > 0 && <button className="btn btn-lime" disabled={busy} onClick={send}>{busy ? "Invio…" : "Manda le date a chi aspetta"}</button>}
    </div>
  );
}
