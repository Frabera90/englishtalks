import Image from "next/image";
import { SESSIONS, type PublicSession } from "@/data/sessions";
import type { Area } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";
import { BookButton, NewsletterForm } from "@/components/site/forms";

export const metadata = {
  title: "English Talks — Good ideas deserve good conversations",
  description:
    "Conversazioni online in inglese di 60 minuti, in piccoli gruppi di massimo 5 persone con un tutor, su temi di lavoro, colloqui e cultura.",
};

// Card tints and comma per format (brand board: tinted card, big comma in the corner).
const FORMAT: Record<Area, { card: string; tag: string; comma: string; tile: string }> = {
  work: { card: "bg-[#efecff]", tag: "bg-lilac-deep", comma: "/brand/comma-lilac.png", tile: "bg-lilac" },
  interview: { card: "bg-[#eefadd]", tag: "bg-lime", comma: "/brand/comma-lime.png", tile: "bg-lime" },
  culture: { card: "bg-[#ffe9e4]", tag: "bg-coral", comma: "/brand/comma-coral.png", tile: "bg-coral" },
};

function Underlined({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <Image src="/brand/underline.png" alt="" width={1000} height={162} aria-hidden
        className="pointer-events-none absolute -bottom-[0.34em] left-[2%] h-[0.28em] w-[96%] object-fill" />
    </span>
  );
}

const Icon = {
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" />
    </svg>
  ),
  doc: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M9 8h6M9 12h6M9 16h4" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="8" r="3.2" /><circle cx="5.5" cy="9.5" r="2.4" /><circle cx="18.5" cy="9.5" r="2.4" />
      <path d="M6.5 19.5c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5zM1.5 19c0-2.4 1.7-4 4-4 .8 0 1.5.2 2.1.5-1.1 1-1.8 2.3-2 3.5zM22.5 19c0-2.4-1.7-4-4-4-.8 0-1.5.2-2.1.5 1.1 1 1.8 2.3 2 3.5z" />
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" />
    </svg>
  ),
  briefcase: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" />
    </svg>
  ),
  mic: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  ),
  globe: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.5 3.6 8.5S14.5 17.9 12 20.5M12 3.5C9.5 6.1 8.4 9 8.4 12s1.1 5.9 3.6 8.5" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
    </svg>
  ),
  bars: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M6 18v-4M12 18V9M18 18V5" />
    </svg>
  ),
};

function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3 md:px-8">
        <a href="#top" aria-label="English Talks, torna su">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} priority className="h-11 w-auto md:h-12" />
        </a>
        <nav aria-label="Principale" className="hidden gap-8 text-[14px] font-semibold md:flex">
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#conversazioni" className="hover:link-lime">Conversazioni</a>
          <a href="#format" className="hover:link-lime">Format</a>
          <a href="#faq" className="hover:link-lime">FAQ</a>
        </nav>
        <a href="#conversazioni" className="btn btn-primary">Prenota</a>
      </div>
    </header>
  );
}

function SessionCard({ s }: { s: PublicSession }) {
  const f = FORMAT[s.format];
  return (
    <article className={`relative flex flex-col overflow-hidden rounded-[22px] p-6 ${f.card}`}>
      <Image src={f.comma} alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-3 -top-4 h-auto w-24 opacity-90" />
      <span className={`relative mb-4 self-start rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink ${f.tag}`}>
        {AREA_LABEL[s.format]}
      </span>
      <h3 className="display relative mb-3 max-w-[85%] text-[30px] leading-[1.02]">{s.title}</h3>
      <p className="relative mb-6 text-[14px] leading-relaxed text-ink-2">{s.description}</p>
      <dl className="relative mt-auto grid grid-cols-2 gap-x-4 gap-y-2 text-[13px] font-semibold">
        <div className="flex items-center gap-2"><dt className="h-4 w-4">{Icon.calendar}<span className="sr-only">Data</span></dt><dd className="whitespace-nowrap">{s.when ?? "Da confermare"}</dd></div>
        <div className="flex items-center gap-2"><dt className="h-4 w-4">{Icon.bars}<span className="sr-only">Livello</span></dt><dd>{s.level}</dd></div>
        <div className="flex items-center gap-2"><dt className="h-4 w-4">{Icon.clock}<span className="sr-only">Durata</span></dt><dd>{s.minutes} min</dd></div>
        <div className="flex items-center gap-2"><dt className="h-4 w-4">{Icon.people}<span className="sr-only">Posti</span></dt><dd>Max {s.maxSeats} persone</dd></div>
      </dl>
      <div className="relative mt-6 flex items-center justify-between gap-3">
        <p><span className="display text-[26px]">€{s.priceEur}</span> <span className="text-[12px] text-muted">indicativi</span></p>
        <BookButton session={s} />
      </div>
    </article>
  );
}

const STEPS = [
  { icon: Icon.calendar, tile: "bg-lime", title: "Scegli un tema", body: "Ogni conversazione ha un argomento chiaro e attuale." },
  { icon: Icon.doc, tile: "bg-lilac", title: "Ricevi il prep pack", body: "Un breve materiale con spunti, vocabolario e domande." },
  { icon: Icon.people, tile: "bg-lime", title: "Parla per 60 minuti", body: "Una conversazione dal vivo in un gruppo di massimo 5 persone, con un tutor." },
  { icon: Icon.spark, tile: "bg-lilac", title: "Ricevi il recap", body: "Un riepilogo personale con feedback, espressioni chiave e spunti per migliorare." },
];

const FORMATS: { key: Area; icon: React.ReactNode; body: string; chips: [string, string] }[] = [
  { key: "work", icon: Icon.briefcase, body: "Riunioni, feedback, leadership, AI e lavoro: le conversazioni che fai già, in inglese.", chips: ["Feedback e riunioni", "AI e lavoro"] },
  { key: "interview", icon: Icon.mic, body: "Preparati ai colloqui in inglese con domande vere e simulazioni dal vivo.", chips: ["Tell me about yourself", "Domande difficili"] },
  { key: "culture", icon: Icon.globe, body: "Cinema, libri, arte e tendenze: parlare di ciò che ami è il modo migliore per sbloccarsi.", chips: ["Film e serie", "Storytelling"] },
];

const FAQ = [
  { q: "Qual è il numero minimo di partecipanti?", a: "Da confermare: puntiamo a gruppi di 4–5 persone. Se una sessione non si riempie, ti proponiamo un'altra data o non paghi nulla." },
  { q: "Posso cancellare una prenotazione?", a: "La politica di cancellazione sarà indicata nella mail di conferma, prima di qualsiasi pagamento." },
  { q: "Che livello è richiesto?", a: "B1–B2: capisci l'inglese ma vuoi sbloccarti quando lo parli. Quando prenoti ci indichi il tuo livello." },
  { q: "Cosa mi serve per partecipare?", a: "Un computer con webcam e microfono funzionanti e una connessione stabile." },
  { q: "Quanto costa?", a: "Il prezzo indicativo è 10 € a sessione. Il prezzo definitivo e gli eventuali pacchetti saranno confermati prima del pagamento." },
];

export default function Landing() {
  return (
    <div id="top" className="overflow-x-clip">
      <Nav />
      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-8 md:grid-cols-[1.05fr_1fr] md:px-8 md:pb-16 md:pt-10">
          <div className="relative z-10">
            <h1 className="display text-[48px] leading-[0.98] md:text-[74px]">
              Good ideas deserve good <Underlined><em>conversations.</em></Underlined>
            </h1>
            <p className="mt-6 max-w-md text-[18px] leading-snug text-ink-2">
              Conversazioni online di 60 minuti, in piccoli gruppi di massimo 5 persone con un tutor.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#conversazioni" className="btn btn-lime !px-6 !py-3.5 text-[15px]">Prenota la tua prima conversazione <span aria-hidden>→</span></a>
              <a href="#format" className="text-[14px] font-bold link-lime">Scopri i format</a>
            </div>
          </div>
          <div className="relative mx-auto aspect-[1300/909] w-full max-w-[640px]">
            <Image src="/brand/hero-shapes.webp" alt="" fill aria-hidden className="object-contain" sizes="(min-width: 768px) 50vw, 100vw" />
            <Image src="/brand/hero.webp" alt="Una ragazza con le cuffie sorride e parla davanti al portatile durante una conversazione" fill priority className="object-contain object-bottom" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
        </section>

        {/* Problem */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-[1fr_1.15fr] md:px-8">
          <div>
            <h2 className="display text-[36px] md:text-[52px]">I know what to say.<br />Just not in English.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              Capisci bene l&apos;inglese, ma quando devi parlare ti blocchi, cerchi le parole giuste e perdi fluidità. Succede anche nelle riunioni,
              dove segui la discussione ma fatichi a intervenire con sicurezza.
            </p>
            <p className="mt-4 max-w-md text-[14px] text-muted">
              Non sei il solo: secondo l&apos;EF English Proficiency Index 2025, il parlato è la competenza più debole degli italiani.
            </p>
          </div>
          <div className="relative">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-10 top-6 h-auto w-36 md:-left-16 md:w-44" />
            <div className="relative overflow-hidden rounded-[48px_120px_48px_120px]">
              <Image src="/brand/videocall.webp" alt="Tre persone sorridono in una videochiamata su un portatile" width={1400} height={933} className="h-auto w-full" sizes="(min-width: 768px) 55vw, 100vw" />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="come-funziona" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <h2 className="display mb-10 text-[40px] md:text-[52px]">From curious to <Underlined>confident.</Underlined></h2>
          <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 md:block">
                <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-ink ${s.tile} [&_svg]:h-7 [&_svg]:w-7 md:mb-4`}>{s.icon}</span>
                <div>
                  <p className="mb-1 text-[16px] font-extrabold">{s.title}</p>
                  <p className="text-[14px] leading-relaxed text-ink-2">{s.body}</p>
                </div>
                {i < STEPS.length - 1 && <span aria-hidden className="absolute -right-5 top-6 hidden text-[20px] text-muted md:block">→</span>}
              </li>
            ))}
          </ol>
        </section>

        {/* Upcoming sessions */}
        <section id="conversazioni" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-[40px] md:text-[52px]">Upcoming conversations</h2>
            <span className="rounded-full bg-lime-soft px-4 py-1.5 text-[12px] font-bold">Sessioni esempio · date da confermare</span>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {SESSIONS.map((s) => <SessionCard key={s.id} s={s} />)}
          </div>
        </section>

        {/* Formats */}
        <section id="format" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <h2 className="display text-[40px] md:text-[52px]">Three ways to get talking.</h2>
            <p className="max-w-md text-[16px] text-ink-2">Scegli il format che ti serve oggi. I temi cambiano ogni settimana, la sicurezza resta.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {FORMATS.map((f) => (
              <div key={f.key} className={`rounded-[22px] p-6 ${FORMAT[f.key].card}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-8 w-8 text-ink [&_svg]:h-8 [&_svg]:w-8">{f.icon}</span>
                  <h3 className="display text-[26px]">{AREA_LABEL[f.key]}</h3>
                </div>
                <p className="mb-5 text-[14px] leading-relaxed text-ink-2">{f.body}</p>
                <ul className="flex flex-wrap gap-2">
                  {f.chips.map((c) => <li key={c} className="rounded-full bg-white px-3 py-1 text-[12px] font-bold">{c}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Before and after */}
        <section className="mx-auto grid max-w-6xl gap-6 px-5 py-14 md:grid-cols-[0.8fr_1.2fr_1.2fr] md:px-8">
          <div>
            <h2 className="display text-[40px] md:text-[48px]">Before and after.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
              Entra in conversazione preparato e continua a migliorare dopo la sessione, con materiali pratici e feedback mirato.
            </p>
            <Image src="/brand/underline.png" alt="" width={1000} height={162} aria-hidden className="mt-6 h-auto w-40" />
          </div>
          <article className="rounded-[22px] border border-line bg-card p-6">
            <p className="mb-2"><span className="rounded-full bg-lilac px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Prep pack — esempio</span></p>
            <h3 className="display mb-4 text-[24px]">Feedback conversation</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[13px] font-extrabold">Vocabulary &amp; phrases</p>
                <ul className="space-y-1 text-[13px] text-ink-2">
                  {["constructive feedback", "to highlight a strength", "an area for improvement", "to be open to feedback"].map((v) => <li key={v} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime ring-1 ring-ink/20" />{v}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[13px] font-extrabold">Discussion questions</p>
                <ul className="space-y-1 text-[13px] text-ink-2">
                  {["What makes feedback useful?", "How do you usually give feedback?", "What's a challenging feedback situation you've experienced?"].map((v) => <li key={v} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac-deep" />{v}</li>)}
                </ul>
              </div>
            </div>
          </article>
          <article className="rounded-[22px] border border-line bg-card p-6">
            <p className="mb-2"><span className="rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Personal recap — esempio</span></p>
            <h3 className="display mb-4 text-[24px]">Your feedback</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[13px] font-extrabold">Key takeaways</p>
                <ul className="space-y-1 text-[13px] text-ink-2">
                  {["Great clarity and relevant ideas.", "Use more linking phrases (“in addition”, “however”).", "Keep building confidence in longer turns."].map((v) => <li key={v} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime ring-1 ring-ink/20" />{v}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[13px] font-extrabold">Vocabulary to keep</p>
                <ul className="space-y-1 text-[13px] text-ink-2">
                  {["constructive", "to address", "balanced", "follow-up"].map((v) => <li key={v} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac-deep" />{v}</li>)}
                </ul>
              </div>
            </div>
          </article>
        </section>

        {/* Tutors */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-[#efecff] px-6 py-4 md:rounded-full">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-ink [&_svg]:h-6 [&_svg]:w-6">{Icon.people}</span>
            <h2 className="display text-[26px]">Meet your tutors.</h2>
            <span aria-hidden className="hidden h-6 w-px bg-line-2 sm:block" />
            <p className="text-[14px] text-ink-2">I tutor saranno presentati prima delle sessioni.</p>
          </div>
        </section>

        {/* Price + FAQ */}
        <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-24 items-start gap-8 px-5 py-14 md:grid-cols-[1fr_0.8fr_1.4fr] md:px-8">
          <h2 className="display text-[40px] md:text-[48px]">Make time for a good <Underlined>conversation.</Underlined></h2>
          <div className="relative overflow-hidden rounded-[22px] bg-[#eefadd] p-6">
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -bottom-10 -right-5 h-auto w-16" />
            <span className="relative rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Prezzo</span>
            <p className="relative mt-4"><span className="display text-[64px] leading-none">€10</span> <span className="text-[16px] font-bold">/sessione</span></p>
            <p className="relative mt-2 max-w-[80%] text-[13px] text-muted">Prezzo indicativo, confermato prima del pagamento.</p>
          </div>
          <div className="rounded-[22px] border border-line bg-card p-2">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line px-4 py-3 last:border-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-bold">
                  {f.q}
                  <span aria-hidden className="text-[18px] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[14px] text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-[28px] bg-ink px-8 py-10 text-paper md:flex-row md:items-center md:justify-between md:px-12">
            <h2 className="display text-[34px] text-paper md:text-[40px]">Have something interesting to say?<br /><em className="text-lime">Join the conversation.</em></h2>
            <a href="#conversazioni" className="btn btn-lime relative z-10 !px-6 !py-3.5 text-[15px] md:mr-20">Prenota una conversazione <span aria-hidden>→</span></a>
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -right-3 -top-8 hidden h-auto w-24 md:block" />
          </div>
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-6xl px-5 py-8 md:px-8">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] bg-[#efecff] px-8 py-8 md:flex-row md:items-center md:justify-between md:px-12">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-6 -top-8 hidden h-auto w-20 opacity-90 md:block" />
            <div className="relative md:pl-10">
              <h2 className="display text-[30px]">The English Brief</h2>
              <p className="text-[14px] text-ink-2">Spunti, nuovi temi e prossime conversazioni, ogni settimana nella tua email.</p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10 md:px-8">
        <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        <nav aria-label="Footer" className="flex gap-6 text-[13px] font-semibold">
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#conversazioni" className="hover:link-lime">Conversazioni</a>
          <a href="#faq" className="hover:link-lime">FAQ</a>
        </nav>
        <p className="text-[12px] text-muted">© {new Date().getFullYear()} English Talks</p>
      </footer>
    </div>
  );
}
