"use client";
import { useEffect, useState } from "react";
import { readWords, WORDS_KEY, type SavedWord } from "./TapText";

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

/** The saved words, newest first, with their example sentence. Stored in this browser only. */
export function MyWords() {
  const [list, setList] = useState<SavedWord[] | null>(null);
  useEffect(() => setList(readWords()), []);

  function remove(w: string) {
    const next = readWords().filter((s) => s.w !== w);
    try { localStorage.setItem(WORDS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setList(next);
  }

  if (list === null) return null;
  if (!list.length)
    return (
      <div className="mt-8 rounded-[22px] border border-dashed border-line-2 bg-card p-6 text-[15px] text-ink-2">
        Ancora nessuna parola. Nella pagina della settimana tocca una parola del dialogo, delle domande o della lettura: compare la traduzione, e con <strong>+ Salva</strong> finisce qui.
      </div>
    );

  return (
    <>
      <p className="mb-4 mt-8 text-[13px] font-bold text-muted">{list.length} {list.length === 1 ? "parola" : "parole"} · salvate solo su questo dispositivo</p>
      <ul className="space-y-3">
        {list.map((s) => {
          const parts = s.ex.split(new RegExp(`(\\b${s.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b)`, "i"));
          return (
            <li key={s.w} className="rounded-[22px] bg-card p-5 shadow-[0_1px_0_rgba(24,60,54,0.06)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="display text-[24px] leading-none">{s.w}</p>
                  <p className="mt-1 text-[15px] font-bold text-ink-2">{s.it}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => speak(`${s.w}. ${s.ex}`)} className="rounded-full bg-lilac px-3 py-1.5 text-[12.5px] font-extrabold">Ascolta</button>
                  <button type="button" onClick={() => remove(s.w)} className="rounded-full border border-line-2 px-3 py-1.5 text-[12.5px] font-bold text-muted hover:text-ink">Togli</button>
                </div>
              </div>
              {s.ex && (
                <p className="mt-3 border-l-[3px] border-lime pl-3 font-serif text-[16.5px] leading-snug">
                  {parts.map((p, i) => (p.toLowerCase() === s.w ? <mark key={i} className="rounded bg-lime/50 px-0.5 text-ink">{p}</mark> : p))}
                </p>
              )}
              <a href={s.source} className="mt-2 inline-block text-[12px] font-semibold text-muted hover:text-ink">{s.sourceLabel}</a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
