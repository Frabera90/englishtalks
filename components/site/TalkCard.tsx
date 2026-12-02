"use client";
import { useEffect, useState } from "react";

// "La mia carta": the participant picks the phrases and questions they want at hand during an Open Talk,
// adds a first line of their own, and opens it full screen (on the phone, next to the call).
// Saved in this browser only. "Ascolta" uses the browser's own voice: no AI, no credits.

type Phrase = { en: string; it: string };
type Card = { phrases: string[]; questions: string[]; notes: Record<string, string> };
const EMPTY: Card = { phrases: [], questions: [], notes: {} };

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ""));
  u.lang = "en-GB";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

function SpeakButton({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <button type="button" onClick={() => speak(text)} aria-label={`Ascolta: ${text}`}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${dark ? "bg-paper/15 text-lime hover:bg-paper/25" : "bg-white/80 text-ink hover:bg-white"}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" />
      </svg>
    </button>
  );
}

function AddToggle({ on, onClick, dark = false }: { on: boolean; onClick: () => void; dark?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-extrabold transition-colors ${on
        ? "bg-lime text-ink"
        : dark ? "border border-paper/40 text-paper hover:bg-paper/10" : "border border-ink/25 text-ink hover:bg-white/60"}`}>
      {on ? "✓ Nella carta" : "+ Carta"}
    </button>
  );
}

export function TalkCard({ id, title, warmUp, phrases, questions }: {
  id: string; title: string; warmUp: string; phrases: Phrase[]; questions: string[];
}) {
  const key = `et-card-${id}`;
  const [card, setCard] = useState<Card>(EMPTY);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setCard({ ...EMPTY, ...JSON.parse(raw) }); } catch { /* storage unavailable */ }
  }, [key]);

  function save(next: Card) {
    setCard(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage unavailable */ }
  }
  const toggle = (list: "phrases" | "questions", v: string) =>
    save({ ...card, [list]: card[list].includes(v) ? card[list].filter((x) => x !== v) : [...card[list], v] });

  const allQuestions = [warmUp, ...questions];
  const count = card.phrases.length + card.questions.length;
  const pickedPhrases = phrases.filter((p) => card.phrases.includes(p.en));
  const pickedQuestions = allQuestions.filter((q) => card.questions.includes(q));

  return (
    <>
      <section className="mt-12 grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="display mb-1 text-[30px]">Le frasi da rubare</h2>
          <p className="mb-4 text-[14px] text-muted">Ascoltale, ripetile ad alta voce e metti nella tua carta quelle che vuoi usare.</p>
          <ul className="space-y-3">
            {phrases.map((p) => (
              <li key={p.en} className="flex items-center gap-3 rounded-[18px] bg-lilac px-4 py-3.5">
                <SpeakButton text={p.en} />
                <div className="min-w-0 flex-1">
                  <p className="display text-[19px] leading-snug">{p.en}</p>
                  <p className="text-[14px] text-ink-2">{p.it}</p>
                </div>
                <AddToggle on={card.phrases.includes(p.en)} onClick={() => toggle("phrases", p.en)} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="display mb-1 text-[30px]">Pensaci prima</h2>
          <p className="mb-4 text-[14px] text-muted">Scegli le domande che vuoi tenere a portata di mano e scrivi la tua prima frase: durante l&apos;incontro puoi leggerla.</p>
          <ol className="space-y-3">
            {allQuestions.map((q, i) => {
              const on = card.questions.includes(q);
              return (
                <li key={q} className={`rounded-[18px] px-5 py-4 ${i === 0 ? "border border-dashed border-line-2 bg-card" : "bg-ink text-paper"}`}>
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className={`text-[12px] font-extrabold uppercase tracking-[0.08em] ${i === 0 ? "text-muted" : "text-lime"}`}>{i === 0 ? "Per rompere il ghiaccio" : `0${i}`}</p>
                      <p className={`display mt-1 text-[19px] leading-snug ${i === 0 ? "" : "text-paper"}`}>{q}</p>
                    </div>
                    <AddToggle on={on} dark={i > 0} onClick={() => toggle("questions", q)} />
                  </div>
                  {on && (
                    <label className="mt-3 block">
                      <span className="sr-only">La tua prima frase</span>
                      <textarea rows={2} value={card.notes[q] ?? ""} placeholder="La tua prima frase, in inglese (facoltativa)"
                        onChange={(e) => save({ ...card, notes: { ...card.notes, [q]: e.target.value } })}
                        className={`w-full resize-none rounded-xl px-3 py-2 text-[15px] leading-snug outline-none ${i === 0 ? "bg-paper-2 text-ink" : "bg-paper/10 text-paper placeholder:text-paper/50"}`} />
                    </label>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {count > 0 && (
        <div className="sticky bottom-4 z-20 mt-8 flex items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-paper shadow-[0_14px_30px_-14px_rgba(24,60,54,0.6)]">
          <p className="text-[14px] font-semibold">La tua carta: {count} {count === 1 ? "elemento" : "elementi"}</p>
          <button type="button" onClick={() => setOpen(true)} className="btn btn-lime !py-2.5">Apri la carta</button>
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="La tua carta" className="fixed inset-0 z-50 overflow-y-auto bg-ink text-paper">
          <div className="mx-auto max-w-2xl px-5 py-6 md:py-10">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-lime">La tua carta</p>
                <p className="display text-[22px] leading-tight text-paper">{title}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-paper/40 px-4 py-2 text-[14px] font-bold hover:bg-paper/10">Chiudi</button>
            </div>
            {pickedQuestions.length > 0 && (
              <ol className="space-y-4">
                {pickedQuestions.map((q) => (
                  <li key={q} className="rounded-[22px] bg-paper/10 p-5">
                    <div className="flex items-start gap-3">
                      <p className="display flex-1 text-[24px] leading-snug text-paper">{q}</p>
                      <SpeakButton text={q} dark />
                    </div>
                    {card.notes[q]?.trim() && (
                      <div className="mt-3 flex items-start gap-3 border-t border-paper/15 pt-3">
                        <p className="flex-1 font-serif text-[20px] leading-snug text-lime">{card.notes[q]}</p>
                        <SpeakButton text={card.notes[q]} dark />
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {pickedPhrases.length > 0 && (
              <>
                <p className="mb-3 mt-8 text-[12px] font-extrabold uppercase tracking-[0.1em] text-lime">Le mie frasi</p>
                <ul className="space-y-3">
                  {pickedPhrases.map((p) => (
                    <li key={p.en} className="flex items-center gap-3 rounded-[18px] bg-lilac px-4 py-3 text-ink">
                      <div className="min-w-0 flex-1">
                        <p className="display text-[21px] leading-snug">{p.en}</p>
                        <p className="text-[14px] text-ink-2">{p.it}</p>
                      </div>
                      <SpeakButton text={p.en} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-8 text-[13px] text-paper/60">Tienila aperta sul telefono durante l&apos;incontro. Va benissimo leggere: è così che si parte.</p>
          </div>
        </div>
      )}
    </>
  );
}
