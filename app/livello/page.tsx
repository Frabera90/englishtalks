import Image from "next/image";
import Link from "next/link";
import { PlacementTest } from "@/components/site/PlacementTest";
import { openTalkBookable } from "@/data/sessions";
import { getNextOpenTalk } from "@/lib/openTalks";

export const metadata = {
  title: "Test di livello · English Talks",
  description: "Cinque minuti per scoprire il tuo gruppo nel club: B1 o B2. Domande sull'inglese del lavoro, gratis.",
};

export const revalidate = 300;

export default async function LevelPage() {
  const next = await getNextOpenTalk();
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" aria-label="English Talks">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        </Link>
        <Link href="/#faq" className="text-[14px] font-bold text-ink-2 hover:text-ink">Prezzi e domande</Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 md:px-8">
        <PlacementTest openTalk={next ? openTalkBookable(next) : undefined} />
      </main>
    </div>
  );
}
