import Image from "next/image";
import Link from "next/link";
import { PlacementTest } from "@/components/site/PlacementTest";
import { PLACEMENT, clipFile } from "@/data/placement";
import { mediaPublicUrl } from "@/lib/engine/tts";

export const metadata = {
  title: "Trova il tuo gruppo: il test · English Talks",
  description: "Tre minuti, con un ascolto: scopri in quale gruppo del club ti trovi meglio, intermedio o avanzato, e ricevi l'invito alla prima sessione gratuita.",
};

export default function LevelPage() {
  const clipUrls: Record<string, string> = {};
  for (const i of PLACEMENT) {
    const url = i.clip ? mediaPublicUrl(clipFile(i.id)) : null;
    if (url) clipUrls[i.id] = url;
  }
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" aria-label="English Talks">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        </Link>
        <Link href="/#faq" className="text-[14px] font-bold text-ink-2 hover:text-ink">Prezzi e domande</Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 md:px-8">
        <PlacementTest clipUrls={clipUrls} />
      </main>
    </div>
  );
}
