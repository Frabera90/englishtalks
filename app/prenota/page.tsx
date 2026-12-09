import Image from "next/image";
import Link from "next/link";
import { bookingContext } from "@/lib/booking";
import { BookSessions } from "@/components/site/BookSessions";
import { WEEKLY_TOPICS } from "@/data/weeklyTopics";

// The personal booking page, opened from the level-test email or the test result (signed link).
export const dynamic = "force-dynamic";
export const metadata = { title: "Prenota la tua sessione · English Talks", robots: { index: false, follow: false } };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const ctx = await bookingContext(t);
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" aria-label="English Talks">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        </Link>
        <Link href="/#faq" className="text-[14px] font-bold text-ink-2 hover:text-ink">Domande</Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 md:px-8">
        {"error" in ctx ? (
          <div className="rounded-[30px] bg-lilac p-7 md:p-10">
            <h1 className="display text-[34px] leading-tight md:text-[44px]">Ops, questo link non funziona</h1>
            <p className="mt-4 text-[16px] text-ink-2">{ctx.error}</p>
            <Link href="/livello" className="btn btn-primary mt-6">Rifai il test <span aria-hidden>→</span></Link>
          </div>
        ) : (
          <BookSessions
            token={t!}
            name={ctx.lead.name ?? ""}
            group={ctx.group}
            first={ctx.bookedBefore === 0}
            booked={[...ctx.booked]}
            sessions={ctx.sessions.map((s) => ({
              id: s.id, title: s.title, it: s.it, when: s.when, level: s.level ?? "tutti",
              tint: WEEKLY_TOPICS.find((w) => w.id === s.topicId)?.tint ?? "lime",
            }))}
          />
        )}
      </main>
    </div>
  );
}
