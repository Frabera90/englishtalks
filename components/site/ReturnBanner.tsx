"use client";
import { useEffect, useState } from "react";
import { loadTest, type SavedTest } from "@/lib/testMemory";

/** Recognises a returning visitor who already did the level test (12 Dec 2026): picks up where they left off. */
export function ReturnBanner() {
  const [t, setT] = useState<SavedTest | null>(null);
  useEffect(() => setT(loadTest()), []);
  if (!t) return null;
  return (
    <a href="/livello" className="pop mb-4 flex w-fit max-w-full items-center gap-2 rounded-2xl bg-ink px-4 py-2.5 text-[13.5px] font-bold text-paper shadow-[0_10px_24px_-14px_rgba(24,60,54,0.8)]">
      <span className="display grid h-8 min-w-8 place-items-center rounded-full bg-lime px-1.5 text-[14px] text-ink">{t.big}</span>
      <span>{t.sent ? "Bentornato! Il tuo invito è nella mail. Porta un amico" : "Bentornato! Il tuo livello è pronto: ti manca solo l'invito"}</span>
      <span aria-hidden className="nudge">→</span>
    </a>
  );
}
