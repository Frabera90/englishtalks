"use client";
import { useState } from "react";
import type { Tint } from "@/data/sessions";
import { PACK_EUR, PACK_WEEKS, SESSION_EUR } from "@/data/weeklyTopics";
import { inviteFriendUrl } from "@/lib/share";

// One click per date: the personal link already knows name, email and level.

type S = { id: string; title: string; it: string; when: string; level: string; tint: Tint };
const BG: Record<Tint, string> = { lime: "bg-lime", lilac: "bg-lilac", coral: "bg-coral" };

export function BookSessions({ token, name, group, first, booked, sessions }: {
  token: string; name: string; group: "B1" | "B2"; first: boolean; booked: string[]; sessions: S[];
}) {
  const [mine, setMine] = useState<string[]>(booked);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);

  async function book(s: S) {
    setBusy(s.id); setMsg(null);
    const res = await fetch("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: token, sessionId: s.id }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(null);
    if (res?.ok) {
      setMine((m) => [...m, s.id]);
      setMsg({ text: `Evviva, ti aspettiamo ${s.when.charAt(0).toLowerCase()}${s.when.slice(1)}! Ti abbiamo mandato la conferma con l'invito per il calendario (se non la vedi, guarda nello spam).` });
    } else setMsg({ text: data?.error ?? "Qualcosa non ha funzionato. Riprova tra poco.", bad: true });
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-[30px] bg-ink p-7 text-paper md:p-10">
        <p className="eyebrow mb-3 !text-lime">Gruppo {group === "B1" ? "intermedio" : "avanzato"}</p>
        <h1 className="display text-[36px] leading-[1.05] text-paper md:text-[48px]">{name ? `${name}, scegli` : "Scegli"} la tua <em className="text-lime">sessione.</em></h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-paper/85">
          Un&apos;ora online su Zoom, con poche persone del tuo livello e un tutor che tiene viva la conversazione. Ogni settimana un tema nuovo, e nessuno ti giudica.
          {first ? " La prima sessione è gratis." : ` Per continuare: ${PACK_WEEKS} settimane di fila a €${PACK_EUR} (offerta fondatori) o una sessione singola a €${SESSION_EUR}. Ti scriviamo noi come pagare.`}
        </p>
      </div>

      {msg && <p role="status" className={`rounded-[22px] p-5 text-[15px] ${msg.bad ? "bg-bad-soft" : "bg-[#eefadd]"}`}>{msg.text}</p>}
      {msg && !msg.bad && (
        <div className="flex flex-wrap items-center gap-3 rounded-[22px] bg-[#efecff] p-5 text-[14.5px]">
          <p className="grow"><strong>Porta un amico:</strong> se viene anche lui, la vostra prossima sessione è gratis, per tutti e due.</p>
          <a href={inviteFriendUrl()} target="_blank" rel="noopener" className="btn btn-primary">Invita un amico su WhatsApp</a>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="rounded-[26px] border border-line bg-card p-6 text-[15.5px] md:p-8">
          <p className="display text-[24px]">Le date arrivano a giorni.</p>
          <p className="mt-2 text-ink-2">Stiamo fissando le serate di gennaio. Tieni questo link: appena sono pronte le trovi qui, e comunque ti scriviamo noi.</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {sessions.map((s) => {
            const done = mine.includes(s.id);
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-line bg-card p-5 md:p-6">
                <div className="flex min-w-0 items-start gap-4">
                  <span className={`mt-1 h-10 w-10 shrink-0 rounded-full ${BG[s.tint]}`} aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{s.when}</p>
                    <p className="display mt-1 text-[22px] leading-snug">{s.title}</p>
                    {s.it && <p className="text-[14px] text-ink-2">{s.it}</p>}
                  </div>
                </div>
                {done ? (
                  <span className="rounded-full bg-[#eefadd] px-4 py-2 text-[14px] font-bold">Prenotato ✓</span>
                ) : (
                  <button className="btn btn-primary" disabled={busy !== null} onClick={() => book(s)}>{busy === s.id ? "Prenoto…" : "Prenota"}</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-[13px] text-muted">Dopo la prenotazione ti mandiamo il materiale del tema e, prima della serata, il link per entrare. Se poi hai un imprevisto, rispondi a una delle nostre email: nessun problema.</p>
    </div>
  );
}
