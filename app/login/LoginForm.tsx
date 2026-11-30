"use client";
import { useState } from "react";

export function LoginForm({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    if (res?.ok) {
      window.location.href = next;
      return;
    }
    setError((await res?.json().catch(() => null))?.error ?? "Accesso non riuscito.");
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-bold">Password</span>
        <input name="password" type="password" required autoComplete="current-password" autoFocus className="field" />
      </label>
      {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
      <button className="btn btn-primary w-full justify-center !py-3" disabled={busy}>{busy ? "Entro…" : "Entra"}</button>
    </form>
  );
}
