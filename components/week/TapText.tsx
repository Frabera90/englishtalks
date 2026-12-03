"use client";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { readJSON, writeJSON } from "@/lib/clientStore";

// Tap a word to see its Italian meaning. Words that have a meaning are underlined with dots, so people
// see what they can tap; the tapped word stays highlighted while its bubble is open. The bubble opens on a
// tap (not when a finger starts a scroll), stays attached to the word while the text scrolls, and closes
// when you tap elsewhere, tap the word again, or press Esc. Only one bubble is open on the page.
// Meanings come from the week's glossary, prepared once in the Studio: nothing is called at runtime.
// "Salva" keeps the word, its meaning and its sentence in "Le mie parole" (this device only).

export type SavedWord = { w: string; it: string; ex: string; source: string; sourceLabel: string; at: string };
export const WORDS_KEY = "et-words";
export function readWords(): SavedWord[] { return readJSON<SavedWord[]>(WORDS_KEY, []); }
function writeWords(list: SavedWord[]) {
  writeJSON(WORDS_KEY, list);
  try { window.dispatchEvent(new Event("et-words")); } catch { /* ignore */ }
}

type Active = { el: HTMLElement; w: string; it: string; ex: string };
type Ctx = {
  glossary: Record<string, string>;
  active: Active | null;
  open: (a: Active) => void;
  close: () => void;
};
const GlossaryContext = createContext<Ctx | null>(null);

const norm = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/^-+|-+$/g, "");

/** The sentence of `text` that contains the word at `index`. */
function sentenceAround(text: string, index: number) {
  const start = Math.max(text.lastIndexOf(". ", index), text.lastIndexOf("? ", index), text.lastIndexOf("! ", index), text.lastIndexOf("\n", index));
  const ends = [". ", "? ", "! ", "\n"].map((p) => text.indexOf(p, index)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) + 1 : text.length;
  return text.slice(start < 0 ? 0 : start + 1, end).trim();
}

export function GlossaryProvider({ glossary, source, sourceLabel, children }: { glossary?: Record<string, string>; source: string; sourceLabel: string; children: ReactNode }) {
  const [active, setActive] = useState<Active | null>(null);
  const open = useCallback((a: Active) => setActive((cur) => (cur && cur.el === a.el ? null : a)), []);
  const close = useCallback(() => setActive(null), []);
  if (!glossary) return <>{children}</>;
  return (
    <GlossaryContext.Provider value={{ glossary, active, open, close }}>
      {children}
      {active && <Bubble active={active} source={source} sourceLabel={sourceLabel} onClose={close} />}
    </GlossaryContext.Provider>
  );
}

const BUBBLE_HALF = 120; // keep the bubble inside the screen

function Bubble({ active, source, sourceLabel, onClose }: { active: Active; source: string; sourceLabel: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null);
  const [saved, setSaved] = useState(() => readWords().some((s) => s.w === active.w));

  useEffect(() => setSaved(readWords().some((s) => s.w === active.w)), [active]);

  // Follow the word: on every scroll (page or transcript box) and resize, place the bubble again.
  useLayoutEffect(() => {
    let frame = 0;
    const place = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = active.el.getBoundingClientRect();
        // The word scrolled out of sight (or its line was unmounted): close.
        if (!active.el.isConnected || r.bottom < 0 || r.top > window.innerHeight || isClipped(active.el, r)) { onClose(); return; }
        const h = ref.current?.offsetHeight ?? 56;
        const below = r.top - h - 12 < 8;
        const left = Math.min(Math.max(r.left + r.width / 2, BUBBLE_HALF), window.innerWidth - BUBBLE_HALF);
        setPos({ left, top: below ? r.bottom + 10 : r.top - 10, below });
      });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [active, onClose]);

  // Close on a tap outside the bubble and outside any tappable word, or on Esc.
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (ref.current?.contains(t as Node) || t?.closest?.("[data-tapword]")) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); };
  }, [onClose]);

  function save() {
    const list = readWords().filter((s) => s.w !== active.w);
    writeWords([{ w: active.w, it: active.it, ex: active.ex, source, sourceLabel, at: new Date().toISOString() }, ...list]);
    setSaved(true);
  }

  if (typeof document === "undefined") return null;
  return createPortal(
    <div ref={ref} role="dialog" aria-label={`Traduzione di ${active.w}`}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, visibility: pos ? "visible" : "hidden" }}
      className={`fixed z-50 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-2xl border-2 border-lime bg-white px-4 py-2.5 font-sans text-ink shadow-[0_12px_28px_-8px_rgba(24,60,54,0.55)] ${pos?.below ? "" : "-translate-y-full"}`}>
      <span className="flex flex-col leading-tight">
        <span className="text-[12px] font-semibold text-muted">{active.w}</span>
        <span className="text-[16px] font-bold">{active.it}</span>
      </span>
      <button type="button" onClick={save} disabled={saved}
        className={`rounded-full px-3 py-1.5 text-[12.5px] font-extrabold ${saved ? "bg-paper-2 text-ink-2" : "bg-lime text-ink"}`}>
        {saved ? "✓ Salvata" : "+ Salva"}
      </button>
      <button type="button" onClick={onClose} aria-label="Chiudi" className="-mr-1 grid h-7 w-7 place-items-center rounded-full text-[16px] text-muted hover:bg-paper-2">×</button>
    </div>,
    document.body,
  );
}

/** True when the word is hidden by a scrolling ancestor (e.g. the transcript box). */
function isClipped(el: HTMLElement, r: DOMRect) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll" || o === "hidden") {
      const b = p.getBoundingClientRect();
      if (r.bottom < b.top || r.top > b.bottom) return true;
    }
  }
  return false;
}

export function TapText({ text }: { text: string }) {
  const ctx = useContext(GlossaryContext);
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
    else parts.push(<Word key={at} word={word} it={it} ex={sentenceAround(text, at)} ctx={ctx} />);
    last = at + word.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Word({ word, it, ex, ctx }: { word: string; it: string; ex: string; ctx: Ctx }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isActive = ctx.active?.el === ref.current && ref.current !== null;
  // The dotted line takes the text colour at 45%, so it shows on light and dark blocks alike.
  const openHere = () => { if (ref.current) ctx.open({ el: ref.current, w: norm(word), it, ex }); };
  return (
    <span ref={ref} data-tapword="" role="button" tabIndex={0} aria-expanded={isActive}
      style={{ textDecorationColor: isActive ? "transparent" : "color-mix(in srgb, currentColor 45%, transparent)" }}
      className={`cursor-pointer select-none rounded-[4px] underline decoration-dotted decoration-[1.5px] underline-offset-[5px] [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent] ${isActive ? "bg-lime text-ink" : "hover:bg-lime/40"}`}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); openHere(); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openHere(); } }}
    >{word}</span>
  );
}

/** One line telling people what the dotted words are. Shown only where words can be tapped. */
export function TapHint({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const ctx = useContext(GlossaryContext);
  if (!ctx) return null;
  return (
    <p className={`flex items-center gap-2 text-[13px] ${dark ? "text-paper/75" : "text-ink-2"} ${className}`}>
      <span aria-hidden className={`rounded px-1 font-semibold underline decoration-dotted decoration-[1.5px] underline-offset-[4px] ${dark ? "decoration-paper/60" : "decoration-ink/40"}`}>word</span>
      Tocca una parola sottolineata: vedi la traduzione e puoi salvarla.
    </p>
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
