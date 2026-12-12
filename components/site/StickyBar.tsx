"use client";
import { useEffect, useState } from "react";
import { loadTest } from "@/lib/testMemory";

/** Mobile booking bar whose line answers the section on screen (12 Dec 2026): the button stays, the reason changes. */
const LINES: [string, string][] = [
  ["regole", "Nessuno ti giudica. La prima è gratis"],
  ["serata", "Un'ora così, la prima è gratis"],
  ["prossimi", "Scegli il tema che ti va"],
  ["faq", "Ancora un dubbio? La prima è gratis"], // inside #prezzi: checked first
  ["prezzi", "Prima gratis, poi meno di €10 a sera"],
];

export function StickyBar({ href }: { href: string }) {
  const [line, setLine] = useState("La prima sessione è gratis");
  const [cta, setCta] = useState("Prenota");
  useEffect(() => {
    const saved = loadTest();
    if (saved && !saved.sent) { setLine(`Il tuo livello: ${saved.big}. Manca l'invito`); setCta("Riprendi"); return; }
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting);
      const hit = LINES.find(([id]) => seen.get(id));
      setLine(hit ? hit[1] : "La prima sessione è gratis");
    }, { rootMargin: "-35% 0px -45% 0px" });
    LINES.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <div style={{ "--d": "1100ms" } as React.CSSProperties} className="enter fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-paper shadow-[0_20px_40px_-16px_rgba(24,60,54,0.7)] md:hidden">
      <span key={line} className="pop min-w-0 truncate text-[13px] font-bold">{line}</span>
      <a href={href} className="btn btn-lime shrink-0 !px-5 !py-2.5">{cta}</a>
    </div>
  );
}
