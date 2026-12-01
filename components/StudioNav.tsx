"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/studio", label: "Oggi" },
  { href: "/studio/percorsi", label: "Percorsi" },
  { href: "/studio/social", label: "Social" },
  { href: "/studio/temi", label: "Temi" },
  { href: "/studio/calendario", label: "Calendario" },
  { href: "/studio/richieste", label: "Richieste" },
  { href: "/studio/impostazioni", label: "Impostazioni" },
];

export function StudioNav() {
  const path = usePathname();
  return (
    <nav aria-label="Studio" className="flex gap-1 md:flex-col">
      {LINKS.map((l) => {
        const active = l.href === "/studio" ? path === "/studio" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-[14px] transition-colors ${
              active ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
      <a href="/" className="rounded-lg px-3 py-2 text-[14px] text-muted hover:bg-paper-2 md:mt-6">Vedi il sito ↗</a>
      <form action="/api/auth/logout" method="post" className="contents">
        <button className="rounded-lg px-3 py-2 text-left text-[14px] text-muted hover:bg-paper-2">Esci</button>
      </form>
    </nav>
  );
}
