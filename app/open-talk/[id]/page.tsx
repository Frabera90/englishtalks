import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OPEN_TALK_SEATS, openTalkBookable } from "@/data/sessions";
import { bookingCounts, getOpenTalks } from "@/lib/openTalks";
import { BookButton } from "@/components/site/forms";
import { TalkCard } from "@/components/site/TalkCard";

// Edited in the Studio, so always read fresh.
export const dynamic = "force-dynamic";

async function findTalk(id: string) {
  const { talks } = await getOpenTalks();
  return talks.find((x) => x.id === id);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await findTalk(id);
  return { title: t ? `${t.title} · Open Talk · English Talks` : "Open Talk · English Talks", description: t?.it };
}

// What an Open Talk is, when it is, and how to prepare in ten minutes.
export default async function OpenTalkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await findTalk(id);
  if (!t) notFound();
  const booking = openTalkBookable(t, (await bookingCounts())[t.id] ?? 0);
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" aria-label="English Talks">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        </Link>
        <Link href="/#open-talks" className="text-[14px] font-bold text-ink-2 hover:text-ink">Tutte le Open Talks</Link>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-20 md:px-8">
        <section className="rounded-[30px] bg-[#ffe9e4] p-7 md:p-10">
          <p className="eyebrow mb-3">Open Talk gratuita · {t.stream} · {t.seats ?? OPEN_TALK_SEATS} posti</p>
          <h1 className="display text-[38px] leading-[1.02] md:text-[56px]">{t.title}</h1>
          <p className="mt-3 text-[17px] text-ink-2">{t.it}</p>
          <p className="display mt-6 text-[24px]">{t.when}</p>
          <p className="text-[14px] text-ink-2">Online · 60 minuti · con un tutor · aperta a tutti dal B1</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <BookButton session={booking} label={booking.status === "full" ? "Completo: lista d'attesa" : "Prenota il tuo posto"} className="btn btn-primary" />
            <Link href="/livello" className="text-[14px] font-bold underline underline-offset-4">Non sai il tuo livello? Fai il test</Link>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="display mb-2 text-[30px]">Come funziona</h2>
          <ol className="grid gap-3 md:grid-cols-4">
            {[
              ["Ci presentiamo", "Una domanda facile, trenta secondi a testa. Così tutti hanno già parlato."],
              ["In coppia", "Dieci minuti a due o tre, sulla prima domanda. È il momento più tranquillo per sbagliare."],
              ["Tutti insieme", "Le domande più aperte. Il tutor dà la parola a tutti, non solo a chi parla di più."],
              ["Le correzioni", "Alla fine, gli errori più comuni della serata con la versione giusta. Senza nomi."],
            ].map(([title, body], i) => (
              <li key={title} className="rounded-[22px] border border-line bg-card p-5">
                <p className="display text-[15px] text-ink-2">0{i + 1}</p>
                <p className="mt-1 font-bold">{title}</p>
                <p className="mt-1 text-[14px] leading-snug text-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <TalkCard id={t.id} title={t.title} warmUp={t.warmUp} phrases={t.phrases} questions={t.questions} />
      </main>
    </div>
  );
}
