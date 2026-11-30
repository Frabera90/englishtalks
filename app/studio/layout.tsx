import Link from "next/link";
import { StudioNav } from "@/components/StudioNav";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:h-screen md:border-b-0 md:border-r md:px-5 md:py-8">
        <div className="flex items-center justify-between gap-4 md:block">
          <Link href="/studio" className="block shrink-0 whitespace-nowrap md:mb-10">
            <span className="display text-[19px] italic md:text-[22px]">English Talks</span>
            <span className="eyebrow ml-2 hidden md:ml-0 md:mt-1 md:block">Studio</span>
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
