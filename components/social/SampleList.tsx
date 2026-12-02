"use client";
import { useState } from "react";
import type { SocialPost } from "@/lib/social/types";
import { PostPreview } from "./PostPreview";

/** The hand-written examples, with the same voice button as the weekly posts. */
export function SampleList({ samples }: { samples: SocialPost[] }) {
  const [items, setItems] = useState(samples);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function voice(id: string) {
    setBusy(id); setError(null);
    try {
      const res = await fetch(`/api/social/posts/${id}/voice`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
      setItems((xs) => xs.map((x) => (x.id === id ? data : x)));
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    setBusy(null);
  }
  return (
    <div className="space-y-6">
      {error && <p className="text-[13px] text-bad">{error}</p>}
      {items.map((p) => <PostPreview key={p.id} post={p} onVoice={() => voice(p.id)} voiceBusy={busy === p.id} />)}
    </div>
  );
}
