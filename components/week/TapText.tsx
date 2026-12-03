"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

// Tap (or press) a word to see its Italian meaning; let go and it fades after a moment.
// Meanings come from the week's glossary, prepared once in the Studio: nothing is called at runtime.
// "Salva" keeps the word, its meaning and the sentence it came from in "Le mie parole" (this browser).

type Ctx = { glossary: Record<string, string>; source: string; sourceLabel: string };
const GlossaryContext = createContext<Ctx | null>(null);

export function GlossaryProvider({ glossary, source, sourceLabel, children }: { glossary?: Record<string, string>; source: string; sourceLabel: string; children: ReactNode }) {
  return <GlossaryContext.Provider value={glossary ? { glossary, source, sourceLabel } : null}>{children}</GlossaryContext.Provider>;
}

export type SavedWord = { w: string; it: string; ex: string; source: string; sourceLabel: string; at: string };
export const WORDS_KEY = "et-words";
export function readWords(): SavedWord[] { try { return JSON.parse(localStorage.getItem(WORDS_KEY) || "[]"); } catch { return []; } }
function writeWords(list: SavedWord[]) {
  try { localStorage.setItem(WORDS_KEY, JSON.stringify(list)); window.dispatchEvent(new Event("et-words")); } catch { /* storage unavailable */ }
}

const norm = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/^-+|-+$/g, "");

/** The sentence of `text` that contains the word at `index`. */
function sentenceAround(text: string, index: number) {
  const start = Math.max(text.lastIndexOf(". ", index), text.lastIndexOf("? ", index), text.lastIndexOf("! ", index), text.lastIndexOf("\n", index));
  const ends = [". ", "? ", "! ", "\n"].map((p) => text.indexOf(p, index)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) + 1 : text.length;
  return text.slice(start < 0 ? 0 : start + 1, end).trim();
}

type Tip = { w: string; it: string; ex: string; x: number; y: number };

export function TapText({ text }: { text: string }) {
  const ctx = useContext(GlossaryContext);
  const [tip, setTip] = useState<Tip | null>(null);
  const [saved, setSaved] = useState(false);
  const hide = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (hide.current) clearTimeout(hide.current); }, []);
  if (!ctx) return <>{text}</>;

  const parts: ReactNode[] = [];
  const re = /[A-Za-z][A-Za-z'’-]*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    const word = m[0];
    const it = ctx.glossary[norm(word)];
    if (!it) parts.push(word);
    else parts.push(
      <span key={at} role="button" tabIndex={0}
        className="cursor-pointer rounded-[4px] decoration-dotted decoration-1 underline-offset-[5px] hover:underline active:bg-lime/60"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (hide.current) clearTimeout(hide.current);
          const r = e.currentTarget.getBoundingClientRect();
          setSaved(readWords().some((s) => s.w === norm(word)));
          setTip({ w: norm(word), it, ex: sentenceAround(text, at), x: r.left + r.width / 2, y: r.top });
        }}
        onPointerUp={() => { hide.current = setTimeout(() => setTip(null), 1600); }}
        onPointerLeave={() => { if (hide.current) clearTimeout(hide.current); hide.current = setTimeout(() => setTip(null), 1600); }}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setTip({ w: norm(word), it, ex: sentenceAround(text, at), x: r.left + r.width / 2, y: r.top }); } }}
      >{word}</span>,
    );
    last = at + word.length;
  }
  if (last < text.length) parts.push(text.slice(last));

  function save() {
    if (!tip || !ctx) return;
    const list = readWords().filter((s) => s.w !== tip.w);
    writeWords([{ w: tip.w, it: tip.it, ex: tip.ex, source: ctx.source, sourceLabel: ctx.sourceLabel, at: new Date().toISOString() }, ...list]);
    setSaved(true);
    if (hide.current) clearTimeout(hide.current);
    hide.current = setTimeout(() => setTip(null), 900);
  }

  return (
    <>
      {parts}
      {tip && (
        <span role="tooltip" style={{ left: Math.min(Math.max(tip.x, 110), (typeof window !== "undefined" ? window.innerWidth : 400) - 110), top: tip.y - 10 }}
          className="pointer-events-auto fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-3 whitespace-nowrap rounded-2xl border-2 border-lime bg-white px-4 py-2.5 font-sans text-ink shadow-[0_12px_28px_-8px_rgba(24,60,54,0.55)]"
          onPointerEnter={() => { if (hide.current) clearTimeout(hide.current); }}
          onPointerLeave={() => { hide.current = setTimeout(() => setTip(null), 600); }}
          onClick={(e) => e.stopPropagation()}>
          <span className="flex flex-col leading-tight">
            <span className="text-[12px] font-semibold text-muted">{tip.w}</span>
            <span className="text-[16px] font-bold">{tip.it}</span>
          </span>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); e.preventDefault(); save(); }}
            className={`rounded-full px-3 py-1 text-[12.5px] font-extrabold ${saved ? "bg-paper-2 text-ink-2" : "bg-lime text-ink"}`}>
            {saved ? "✓ Salvata" : "+ Salva"}
          </button>
        </span>
      )}
    </>
  );
}

/** Small link to "Le mie parole" with the count of saved words. */
export function MyWordsLink() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setN(readWords().length);
    update();
    window.addEventListener("et-words", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("et-words", update); window.removeEventListener("storage", update); };
  }, []);
  return (
    <a href="/parole" className="inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-4 py-2 text-[13.5px] font-bold hover:bg-paper-2">
      Le mie parole{n ? <span className="rounded-full bg-lime px-2 py-0.5 text-[11.5px]">{n}</span> : null}
    </a>
  );
}
