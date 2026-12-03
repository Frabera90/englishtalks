"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Main sections first; the older editorial tools (topics, calendar) live under "Archivio".
const MAIN = [
  { href: "/studio", label: "Oggi" },
  { href: "/studio/percorsi", label: "Lezioni" },
  { href: "/studio/social", label: "Social" },
  { href: "/studio/open-talk", label: "Open Talk" },
  { href: "/studio/richieste", label: "Richieste" },
  { href: "/studio/iscritti", label: "Iscritti" },
  { href: "/studio/percorso", label: "Percorso cliente" },
  { href: "/studio/impostazioni", label: "Impostazioni" },
];

const ARCHIVE = [
  { href: "/studio/temi", label: "Temi" },
  { href: "/studio/calendario", label: "Calendario" },
];

function NavLink({ href, label, path, small }: { href: string; label: string; path: string; small?: boolean }) {
  const active = href === "/studio" ? path === "/studio" : path.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap rounded-lg px-3 py-2 transition-colors ${small ? "text-[13px]" : "text-[14px]"} ${
        active ? "bg-ink text-paper" : small ? "text-muted hover:bg-paper-2" : "text-ink-2 hover:bg-paper-2"
      }`}
    >
      {label}
    </Link>
  );
}

export function StudioNav() {
  const path = usePathname();
  return (
    <nav aria-label="Studio" className="flex gap-1 md:flex-col">
      {MAIN.map((l) => <NavLink key={l.href} {...l} path={path} />)}
      <p className="hidden px-3 pt-6 pb-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted md:block">Archivio</p>
      {ARCHIVE.map((l) => <NavLink key={l.href} {...l} path={path} small />)}
      <a href="/" className="whitespace-nowrap rounded-lg px-3 py-2 text-[14px] text-muted hover:bg-paper-2 md:mt-6">Vedi il sito ↗</a>
      <form action="/api/auth/logout" method="post" className="contents">
        <button className="rounded-lg px-3 py-2 text-left text-[14px] text-muted hover:bg-paper-2">Esci</button>
      </form>
    </nav>
  );
}
