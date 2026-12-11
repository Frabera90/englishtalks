"use client";
import { useEffect } from "react";

/** Remembers where a visitor came from (first touch): ?da=meetup, ?da=facebook… or the ads' utm_source.
 *  The level test sends it with the request, so Studio → Richieste shows which channel works (11 Dec 2026). */
export function SourceTracker() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search);
      const src = (q.get("da") || q.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
      if (src && !localStorage.getItem("et-src")) localStorage.setItem("et-src", src);
    } catch {}
  }, []);
  return null;
}

export function readSource(): string | undefined {
  try { return localStorage.getItem("et-src") || undefined; } catch { return undefined; }
}
