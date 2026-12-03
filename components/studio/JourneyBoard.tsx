"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { DECISIONS, JOURNEY, MESSAGES, STATUS_LABEL, type MessageId, type StepStatus } from "@/lib/journey";

type Talk = { id: string; title: string; when: string; callUrl: string; paymentUrl: string };
type Person = { id: string; name: string; sessionId: string; sessionTitle: string };

const STATUS_CLASS: Record<StepStatus, string> = { auto: "bg-lime", manual: "bg-lilac", missing: "bg-paper-2 text-muted" };

export function JourneyBoard({ origin, talks, people, initialLead, initialTalk, nextTalkId }: {
  origin: string; talks: Talk[]; people: Person[]; initialLead?: string; initialTalk?: string; nextTalkId?: string;
}) {
  const startPerson = people.find((p) => p.id === initialLead);
  const [personId, setPersonId] = useState(startPerson?.id ?? "");
  const [name, setName] = useState(startPerson && !startPerson.name.includes("@") ? startPerson.name.split(" ")[0] : "");
  const [talkId, setTalkId] = useState(
    talks.find((t) => t.id === (initialTalk ?? startPerson?.sessionId))?.id ?? nextTalkId ?? talks[0]?.id ?? "",
  );
  const [firma, setFirma] = useState("");
  const [shown, setShown] = useState<MessageId | null>(null);
  const [copied, setCopied] = useState<MessageId | null>(null);

  const talk = talks.find((t) => t.id === talkId);
  const ctx = useMemo(() => ({
    name, firma,
    talkTitle: talk?.title,
    // "Giovedì 17 dicembre…" sits mid-sentence in the messages: lower-case the weekday.
    talkWhen: talk ? talk.when.charAt(0).toLowerCase() + talk.when.slice(1) : undefined,
    prepUrl: talk ? `${origin}/open-talk/${talk.id}` : undefined,
    callUrl: talk?.callUrl, paymentUrl: talk?.paymentUrl,
  }), [name, firma, talk, origin]);

  function pickPerson(id: string) {
    setPersonId(id);
    const p = people.find((x) => x.id === id);
    if (p) {
      setName(p.name.includes("@") ? "" : p.name.split(" ")[0]);
      if (talks.some((t) => t.id === p.sessionId)) setTalkId(p.sessionId);
    }
  }

  async function copy(id: MessageId, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 2000);
    } catch {
      setCopied(null);
    }
  }

  const input = "mt-1 block w-full rounded-xl border border-line-2 bg-paper px-3 py-2 text-[14px] font-normal normal-case tracking-normal text-ink";
  const label = "block text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted";

  return (
    <div>
      <details className="mb-8 rounded-2xl border border-line bg-card p-5">
        <summary className="cursor-pointer font-bold">Decisioni ancora aperte ({DECISIONS.length})</summary>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] text-ink-2">
          {DECISIONS.map((d) => <li key={d}>{d}</li>)}
        </ul>
        <p className="mt-3 text-[13px] text-muted">Il dettaglio è nel documento &laquo;Percorso del cliente&raquo; del progetto.</p>
      </details>

      <section className="z-10 mb-10 grid gap-3 rounded-2xl border-2 border-ink bg-paper/95 p-4 backdrop-blur sm:grid-cols-2 lg:grid-cols-4 md:sticky md:top-0">
        <label className={label}>Persona (dalle richieste)
          <select className={input} value={personId} onChange={(e) => pickPerson(e.target.value)}>
            <option value="">— nessuna —</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}{p.sessionTitle ? ` · ${p.sessionTitle}` : ""}</option>)}
          </select>
        </label>
        <label className={label}>Nome nel messaggio
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Giulia" />
        </label>
        <label className={label}>Open Talk
          <select className={input} value={talkId} onChange={(e) => setTalkId(e.target.value)}>
            {talks.map((t) => <option key={t.id} value={t.id}>{t.when} · {t.title}</option>)}
          </select>
        </label>
        <label className={label}>Firma
          <input className={input} value={firma} onChange={(e) => setFirma(e.target.value)} placeholder="Francesco" />
        </label>
        {talk && (!talk.callUrl || !talk.paymentUrl) && (
          <p className="text-[12.5px] text-warn sm:col-span-2 lg:col-span-4">
            Per questa serata mancano {[!talk.callUrl && "il link della call", !talk.paymentUrl && "il link di pagamento"].filter(Boolean).join(" e ")}: nei messaggi restano tra [parentesi].{" "}
            <Link href="/studio/open-talk" className="font-bold underline">Aggiungili in Open Talk</Link>
          </p>
        )}
      </section>

      <div className="space-y-12">
        {JOURNEY.map((phase, pi) => (
          <section key={phase.id}>
            <h2 className="display mb-4 text-[26px]"><span className="text-muted">{pi + 1}.</span> {phase.title}</h2>
            <ol className="space-y-3">
              {phase.steps.map((s) => {
                const msg = s.message ? MESSAGES.find((m) => m.id === s.message) : undefined;
                const text = msg?.text(ctx) ?? "";
                return (
                  <li key={s.id} className="rounded-2xl border border-line bg-card p-4">
                    <div className="grid gap-3 md:grid-cols-[1.2fr_1.6fr_1fr_auto] md:items-center">
                      <div>
                        <p className="font-bold">{s.title}</p>
                        <p className="text-[12.5px] text-muted">{s.when}</p>
                      </div>
                      <p className="text-[13.5px] text-ink-2">{s.what}</p>
                      <p className="text-[13px] text-ink-2">{s.where}</p>
                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${STATUS_CLASS[s.status]}`}>{STATUS_LABEL[s.status]}</span>
                        {s.link && (s.link.href.startsWith("/studio")
                          ? <Link href={s.link.href} className="text-[13px] font-bold underline-offset-4 hover:underline">{s.link.label} →</Link>
                          : <a href={s.link.href} target="_blank" className="text-[13px] font-bold underline-offset-4 hover:underline">{s.link.label} ↗</a>)}
                        {msg && <button className="btn btn-ghost" onClick={() => setShown(shown === msg.id ? null : msg.id)}>{shown === msg.id ? "Chiudi" : "Messaggio"}</button>}
                      </div>
                    </div>
                    {msg && shown === msg.id && (
                      <div className="mt-4 rounded-xl bg-paper-2 p-4">
                        <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{msg.title}</p>
                        <pre className="whitespace-pre-wrap font-sans text-[14px] leading-relaxed">{text}</pre>
                        <button className="btn btn-primary mt-3" onClick={() => copy(msg.id, text)}>{copied === msg.id ? "Copiato" : "Copia il testo"}</button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
