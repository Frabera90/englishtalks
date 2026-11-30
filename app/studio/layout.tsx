import Link from "next/link";
import { StudioNav } from "@/components/StudioNav";
import { Logo } from "@/components/Logo";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:h-screen md:border-b-0 md:border-r md:px-5 md:py-8">
        <div className="flex items-center justify-between gap-4 md:block">
          <Link href="/studio" className="flex shrink-0 items-end gap-3 md:mb-12 md:block">
            <span className="md:hidden"><Logo size={22} /></span>
            <span className="hidden md:block"><Logo size={34} /></span>
            <span className="hidden rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink md:mt-4 md:inline-block">Studio</span>
          </Link>
          <div className="overflow-x-auto">
            <StudioNav />
          </div>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-6xl px-5 py-10 md:px-12 md:py-14">{children}</main>
    </div>
  );
}
