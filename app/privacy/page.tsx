import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Privacy — English Talks" };

// Plain-language privacy notice (GDPR art. 13). To be checked by the founders' advisor before taking payments.
const UPDATED = "3 dicembre 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 pb-20 pt-10 md:px-8">
      <a href="/"><Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" /></a>
      <h1 className="display mt-8 text-[40px] leading-none">Privacy</h1>
      <p className="mt-2 text-[13px] text-muted">Aggiornata il {UPDATED}</p>

      <div className="mt-8 space-y-6 text-[15.5px] leading-relaxed [&_h2]:display [&_h2]:mb-2 [&_h2]:text-[22px]">
        <section>
          <h2>Chi tratta i tuoi dati</h2>
          <p>English Talks, il club di conversazione in inglese dei suoi fondatori. Per qualsiasi domanda sui tuoi dati scrivi a <a className="underline" href="mailto:englishtalksgroup@gmail.com">englishtalksgroup@gmail.com</a>.</p>
        </section>
        <section>
          <h2>Quali dati e perché</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Quando prenoti un&apos;Open Talk, una settimana di prova o chiedi un posto nel club:</strong> nome, email, livello di inglese e le note che scrivi. Servono per rispondere alla tua richiesta, mandarti conferma, promemoria e link della sessione (base: misure richieste da te prima di un eventuale contratto).</li>
            <li><strong>Se ti iscrivi al club:</strong> gli stessi dati, il tuo gruppo e orario, gli appunti che scrivi nella tua area, le parole che salvi e i riepiloghi del tutor. Servono per darti il servizio (base: contratto).</li>
            <li><strong>Test di livello:</strong> le risposte restano nel tuo browser; mandiamo solo il risultato, se prenoti.</li>
            <li><strong>&quot;Parla tu&quot; e le registrazioni:</strong> restano sul tuo dispositivo. Il riconoscimento della voce lo fa il tuo browser; non riceviamo l&apos;audio.</li>
          </ul>
        </section>
        <section>
          <h2>Con chi li condividiamo</h2>
          <p>Con nessuno a fini commerciali. Usiamo fornitori tecnici che li trattano per nostro conto: Vercel (il sito), Supabase (il database), Google (Gmail, per le email). Le sessioni dal vivo si fanno su piattaforme di videochiamata (es. Google Meet o Zoom), con le loro regole.</p>
        </section>
        <section>
          <h2>Per quanto tempo</h2>
          <p>Le richieste per 24 mesi, i dati degli iscritti finché resti nel club e poi per gli obblighi di legge. Puoi chiederci di cancellarli prima.</p>
        </section>
        <section>
          <h2>Cookie</h2>
          <p>Solo cookie tecnici, necessari per entrare nella tua area. Nessun cookie di profilazione o pubblicità. Alcune preferenze (parole salvate, risposte agli esercizi) restano nella memoria del tuo browser.</p>
        </section>
        <section>
          <h2>I tuoi diritti</h2>
          <p>Puoi chiedere di vedere, correggere, cancellare o portare via i tuoi dati, e opporti al loro uso, scrivendo a <a className="underline" href="mailto:englishtalksgroup@gmail.com">englishtalksgroup@gmail.com</a>. Puoi anche rivolgerti al Garante per la protezione dei dati personali (garanteprivacy.it).</p>
        </section>
      </div>
    </main>
  );
}
