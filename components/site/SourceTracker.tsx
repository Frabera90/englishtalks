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
      if (location.pathname === "/" && !sessionStorage.getItem("et-visit")) { sessionStorage.setItem("et-visit", "1"); track("visit"); }
    } catch {}
  }, []);
  return null;
}

/** Anonymous id for this browser tab session, so a visitor counts once per funnel step. */
export function sessionId(): string | undefined {
  try {
    let id = sessionStorage.getItem("et-sid");
    if (!id) { id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem("et-sid", id); }
    return id;
  } catch { return undefined; }
}

/** Records an anonymous funnel step (visit, test_start, test_done). Never throws, never blocks. */
export function track(step: "visit" | "test_start" | "test_done") {
  try {
    const body = JSON.stringify({ step, source: readSource(), session: sessionId() });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
  } catch {}
}

export function readSource(): string | undefined {
  try { return localStorage.getItem("et-src") || undefined; } catch { return undefined; }
}
