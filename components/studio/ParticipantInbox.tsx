"use client";
import { useEffect, useState } from "react";
import type { WeekPack } from "@/lib/types";
import { mailto, recapEmail, weekEmails, type Email, type EmailContext } from "@/lib/participantEmails";

// "Cosa riceve il partecipante": the week's emails exactly as they arrive, with "Apri in Mail"
// (mailto: works on iPhone and computer) and "Copia". The details (day, time, call link, signature)
// are remembered in this browser, so they are typed once.

type Info = { week: number; topic: string; move: string };
const KEY = "et-inbox-details";

export function ParticipantInbox({ id, pack, info }: { id: string; pack: WeekPack; info: Info }) {
  const [d, setD] = useState<Omit<EmailContext, "weekUrl"> & { to?: string }>({});
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    try { setD(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* storage unavailable */ }
  }, []);
  function set(k: keyof typeof d, v: string) {
    const next = { ...d, [k]: v };
    setD(next);
    try { localStorage.setItem(KEY, JSON.stringify({ ...next, to: undefined, name: undefined })); } catch { /* storage unavailable */ }
  }

  const weekUrl = `${origin}/settimana/${id}`;
  const emails: Email[] = [...weekEmails(pack, info, { ...d, weekUrl })];
  const recaps = pack.recaps.map((r) => ({ r, e: recapEmail(r, info, { weekUrl, firma: d.firma }) })).filter((x) => x.e);

  const field = (k: keyof typeof d, label: string, placeholder: string, type = "text") => (
    <label className="block">
      <span className="mb-1 block text-[12px] font-bold text-muted">{label}</span>
      <input type={type} value={d[k] ?? ""} placeholder={placeholder} onChange={(e) => set(k, e.target.value)}
        autoCapitalize="off" autoCorrect="off"
        className="w-full rounded-xl border border-line-2 bg-card px-3 py-2.5 text-[16px] outline-none focus:border-ink" />
    </label>
  );

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <a href={`/settimana/${id}`} target="_blank" className="btn btn-primary">Apri la pagina come la vede il partecipante ↗</a>
        {pack.status !== "reviewed" && <span className="text-[13px] text-muted">In bozza: la vedi solo tu, da qui. Il partecipante la vedrà dopo &quot;Segna come rivista&quot;.</span>}
      </div>

      <div className="grid gap-3 rounded-[22px] bg-paper-2 p-4 sm:grid-cols-2 md:p-5">
        {field("to", "Email del partecipante", "nome@esempio.it", "email")}
        {field("name", "Nome", "Giulia")}
        {field("day", "Giorno della sessione", "giovedì")}
        {field("time", "Ora", "19:00")}
        {field("callUrl", "Link della call", "https://meet.google.com/…", "url")}
        {field("firma", "Firma", "Francesco")}
      </div>

      <div className="mt-5 space-y-5">
        {[...emails, ...recaps.map((x) => x.e!)].map((e, i) => {
          const key = `${e.id}-${i}`;
          const recap = e.id === "venerdi" ? recaps[i - emails.length]?.r : null;
          return (
            <article key={key} className="min-w-0 overflow-hidden rounded-[22px] border border-line bg-card">
              <header className="border-b border-line px-5 py-3">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{e.when}{recap ? ` · ${recap.participant}${recap.status === "approved" ? "" : " · bozza da approvare"}` : ""}</p>
                <p className="mt-1 break-words text-[16px] font-bold">{e.subject}</p>
              </header>
              <pre className="max-h-[360px] overflow-y-auto whitespace-pre-wrap break-words px-5 py-4 font-sans text-[15px] leading-relaxed">{e.body}</pre>
              <footer className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
                <a href={mailto(d.to ?? "", e)} className="btn btn-lime">Apri in Mail</a>
                <button type="button" className="btn btn-ghost" onClick={async () => { await navigator.clipboard.writeText(`${e.subject}\n\n${e.body}`); setCopied(key); }}>
                  {copied === key ? "Copiato" : "Copia"}
                </button>
              </footer>
            </article>
          );
        })}
        {recaps.length === 0 && (
          <p className="rounded-[22px] border border-dashed border-line-2 bg-card p-5 text-[14px] text-ink-2">
            <strong>Venerdì: il riepilogo personale.</strong> Compare qui dopo che hai scritto il riepilogo di un partecipante nella sezione &quot;Riepiloghi&quot;, pronto da mandare con &quot;Apri in Mail&quot;.
          </p>
        )}
      </div>
      <p className="mt-4 text-[12.5px] text-muted">&quot;Apri in Mail&quot; apre l&apos;app Mail (su iPhone) o il programma di posta del computer con oggetto e testo già scritti: controlli e premi Invia. Partono dal tuo indirizzo, non dal sito.</p>
    </div>
  );
}
