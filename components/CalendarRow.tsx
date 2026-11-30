"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CalendarItem } from "@/lib/types";
import { CHANNEL_LABEL } from "@/lib/types";
import { PublishPill, formatRome } from "@/components/ui";

export function CalendarRow({ item, topicLink }: { item: CalendarItem; topicLink: React.ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = item.status === "published";

  async function patch(body: object) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/calendar/${item.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "Errore");
    router.refresh();
  }
  async function remove() {
    if (!confirm("Togliere questa uscita dal calendario?")) return;
    setBusy(true);
    await fetch(`/api/calendar/${item.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
      <time className="w-14 text-[13px] font-semibold tabular-nums">{formatRome(item.publishAt, { hour: "2-digit", minute: "2-digit" })}</time>
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-[17px]">{topicLink}</p>
        <p className="text-[12px] text-muted">{CHANNEL_LABEL[item.channel]}{item.note && ` · ${item.note}`}</p>
        {error && <p role="alert" className="text-[12px] text-bad">{error}</p>}
      </div>
      <PublishPill status={item.status} />
      {!locked && (
        <div className="flex gap-1">
          {item.status === "blocked" ? (
            <button className="btn btn-ghost !px-3 !py-1" disabled={busy} onClick={() => patch({ status: "scheduled" })}>Sblocca</button>
          ) : (
            <button className="btn btn-ghost !px-3 !py-1" disabled={busy} onClick={() => patch({ status: "blocked" })}>Blocca</button>
          )}
          <button className="rounded-full px-2 text-[12px] text-muted hover:text-bad" disabled={busy} onClick={remove} aria-label="Rimuovi dal calendario">✕</button>
        </div>
      )}
    </li>
  );
}
