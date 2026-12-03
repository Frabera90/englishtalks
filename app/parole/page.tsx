import type { Metadata } from "next";
import { MyWords } from "@/components/week/MyWords";

export const metadata: Metadata = { title: "Le mie parole — English Talks", robots: { index: false } };

export default function WordsPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-10 md:px-8">
      <a href="/" className="text-[13px] font-bold text-muted hover:text-ink">← English Talks</a>
      <h1 className="display mt-4 text-[42px] leading-none md:text-[56px]">Le mie parole</h1>
      <p className="mt-3 max-w-xl text-[15.5px] text-ink-2">
        Le parole che hai salvato toccando i testi della settimana, ognuna con la frase in cui l&apos;hai trovata. Ripassale prima di giovedì e prova a usarne due nella sessione.
      </p>
      <MyWords />
    </main>
  );
}
