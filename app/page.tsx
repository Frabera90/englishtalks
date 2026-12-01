import Image from "next/image";
import {
  MODULES, OPEN_TOPICS, STREAMS, BOOKABLES, MODULE_SESSIONS, MODULE_PRICE_EUR, SESSION_PRICE_EUR,
  type WorkModule, type Tint,
} from "@/data/sessions";
import { BookButton, NewsletterForm } from "@/components/site/forms";
import { Photo } from "@/components/site/Photo";

export const metadata = {
  title: "English Talks — Hai buone idee. Impara a dirle in inglese.",
  description:
    "Ti alleni per i momenti di lavoro che contano (colloqui, riunioni, presentazioni) in un piccolo gruppo online dove puoi sbagliare senza vergognarti. Massimo 5 persone, sempre le stesse, con un tutor. Livello B1–B2.",
};

const TINT: Record<Tint, { card: string; tag: string; comma: string }> = {
  lime: { card: "bg-[#eefadd]", tag: "bg-lime", comma: "/brand/comma-lime.png" },
  lilac: { card: "bg-[#efecff]", tag: "bg-lilac-deep", comma: "/brand/comma-green.png" },
  coral: { card: "bg-[#ffe9e4]", tag: "bg-coral", comma: "/brand/comma-coral.png" },
};

const bookable = (id: string) => BOOKABLES.find((b) => b.id === id)!;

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

/** Around the hero: the other people in the session and a few lines from it, so the hero shows what happens. */
const HERO_PEOPLE = [
  { src: "/photos/avatar-riunioni.webp", pos: "left-[0%] top-[5%]", size: "h-14 w-14 md:h-[76px] md:w-[76px]" },
  { src: "/photos/avatar-present.webp", pos: "right-[0%] top-[0%]", size: "h-12 w-12 md:h-[66px] md:w-[66px]" },
  { src: "/photos/avatar-networking.webp", pos: "right-[-1%] top-[44%]", size: "h-12 w-12 md:h-[68px] md:w-[68px]" },
  { src: "/photos/avatar-culture_m.webp", pos: "left-[-1%] top-[68%]", size: "h-12 w-12 md:h-[62px] md:w-[62px]" },
];

function Bubble({ children, who, className, tone = "white", tail = "bl" }: {
  children: React.ReactNode; who: string; className: string; tone?: "white" | "lime" | "lilac"; tail?: "bl" | "br" | "tl" | "tr";
}) {
  const bg = tone === "lime" ? "bg-lime" : tone === "lilac" ? "bg-lilac" : "bg-white";
  const radius = { bl: "rounded-[18px_18px_18px_4px]", br: "rounded-[18px_18px_4px_18px]", tl: "rounded-[4px_18px_18px_18px]", tr: "rounded-[18px_4px_18px_18px]" }[tail];
  return (
    <div className={`absolute z-10 max-w-[190px] px-3.5 py-2.5 shadow-[0_14px_30px_-14px_rgba(24,60,54,0.45)] md:max-w-[230px] ${bg} ${radius} ${className}`}>
      <p className="mb-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-ink/60 md:text-[10px]">{who}</p>
      <p className="text-[12px] font-semibold leading-snug text-ink md:text-[14px]">{children}</p>
    </div>
  );
}

function HeroConversation() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {HERO_PEOPLE.map((p) => (
        <Image key={p.src} src={p.src} alt="" width={400} height={400}
          className={`absolute z-10 rounded-full ring-4 ring-paper shadow-[0_10px_24px_-10px_rgba(24,60,54,0.5)] ${p.pos} ${p.size}`} />
      ))}
      <Bubble who="Marco · Meetings" tail="bl" className="left-[14%] top-[-2%] md:left-[13%] md:top-[0%] md:max-w-[200px]">Sorry, could I jump in for a second?</Bubble>
      <Bubble who="Tutor" tone="lilac" tail="tr" className="right-[0%] top-[17%] hidden max-w-[180px] sm:block md:max-w-[200px]">Nice. Now say it again, but shorter.</Bubble>
      <Bubble who="Giulia · Interviews" tone="lime" tail="br" className="left-[-2%] top-[40%] hidden md:block md:left-[-4%] md:top-[42%] lg:hidden xl:block">In my last role, I led a team of five…</Bubble>
      <Bubble who="Sara · Networking" tail="tr" className="bottom-[14%] right-[-1%] md:right-[2%]">So, what do you actually do?</Bubble>
      <div className="absolute bottom-[3%] left-[16%] z-10 flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-bold text-paper md:text-[12px]">
        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70 motion-reduce:hidden" /><span className="relative inline-flex h-2 w-2 rounded-full bg-coral" /></span>
        Live · 5 persone · 60 min
      </div>
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3 md:px-8">
        <a href="#top" aria-label="English Talks, torna su">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} priority className="h-11 w-auto md:h-12" />
        </a>
        <nav aria-label="Principale" className="hidden gap-7 text-[14px] font-semibold lg:flex">
          <a href="#per-chi" className="hover:link-lime">Per chi è</a>
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#moduli" className="hover:link-lime">Moduli</a>
          <a href="#open-talks" className="hover:link-lime">Open Talks</a>
          <a href="#faq" className="hover:link-lime">Domande</a>
        </nav>
        <a href="#moduli" className="btn btn-primary">Scegli il modulo</a>
      </div>
    </header>
  );
}

function Dot({ className = "bg-lime ring-1 ring-ink/20" }: { className?: string }) {
  return <span aria-hidden className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${className}`} />;
}

// Brand photo frame: the same organic corner rhythm as the hero shapes (small, large, small, large).
const FRAME = "rounded-[18px_56px_18px_56px]";

function ModuleCard({ m, index }: { m: WorkModule; index: number }) {
  const t = TINT[m.tint];
  return (
    <article id={m.slug} className={`group flex scroll-mt-24 flex-col rounded-[28px] p-3 ${t.card}`}>
      <div className="relative">
        <Photo slug={m.slug} alt={m.photoAlt} tint={m.tint} className={`aspect-[5/4] w-full ${FRAME}`} />
        <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">
          Modulo {String(index + 1).padStart(2, "0")}
        </span>
        <Image src={t.comma} alt="" width={500} height={670} aria-hidden
          className="pointer-events-none absolute -bottom-7 right-5 h-auto w-12 drop-shadow-[0_6px_10px_rgba(24,60,54,0.18)] transition-transform duration-300 group-hover:-rotate-6" />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
        <h3 className="display text-[30px] leading-[1.02]">{m.title}</h3>
        <p className="mb-3 text-[14px] font-bold text-ink-2">{m.it} · {MODULE_SESSIONS} sessioni</p>
        <p className="mb-4 text-[14px] leading-relaxed text-ink-2">{m.forWho}</p>
        <ol className="mb-5 space-y-1.5 text-[13.5px]">
          {m.sessions.map((s, i) => (
            <li key={s} className="flex gap-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[11px] font-extrabold">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <p className="mb-6 border-l-[3px] border-ink pl-3 text-[13.5px] leading-snug"><strong>Alla fine:</strong> {m.outcome}</p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <p><span className="display text-[26px]">€{MODULE_PRICE_EUR}</span> <span className="text-[12px] text-muted">indicativi</span></p>
          <BookButton session={bookable(m.id)} label="Riserva un posto" />
        </div>
      </div>
    </article>
  );
}

const AUDIENCE: { tint: Tint; icon: keyof typeof Icon; title: string; body: string; href: string; cta: string }[] = [
  { tint: "lime", icon: "mic", title: "Hai un colloquio in inglese", body: "Ti serve arrivarci preparato, con risposte già provate ad alta voce e non solo scritte.", href: "#colloqui", cta: "Modulo Job Interviews" },
  { tint: "lilac", icon: "briefcase", title: "Lavori in inglese, ma parli poco", body: "Capisci tutto in call e nelle email, ma quando devi intervenire, presentare o dire di no, ti blocchi.", href: "#moduli", cta: "Moduli English for Work" },
  { tint: "coral", icon: "globe", title: "Vuoi parlare di ciò che ti interessa", body: "AI, design, nuovi modi di lavorare, cultura: vuoi dire la tua in inglese su temi che ti appassionano, senza impegno.", href: "#open-talks", cta: "Open Talks" },
];

const WHY_GROUP = [
  { title: "Un pubblico che diventa tuo", body: "Le stesse 5 persone per 4 settimane, tutte del tuo livello. Prima ti incoraggiano, poi ti fanno le domande difficili: come nella situazione vera, ma senza rischi." },
  { title: "Provi, ascolti, riprovi", body: "Non si chiacchiera e basta. Rispondi, ricevi un commento preciso e ripeti subito, meglio. È così che una risposta diventa tua." },
  { title: "Errori da italiani, soluzioni su misura", body: "I tutor conoscono gli errori che facciamo noi, da “I work here since…” al tradurre parola per parola, e i modi in cui suoniamo troppo lunghi o troppo formali." },
];

const SESSION_FLOW = [
  { t: "00'", title: "Riscaldamento", body: "Ti presenti in 30 secondi. Nessuna pressione: serve solo a sciogliersi." },
  { t: "10'", title: "A coppie", body: "Uno fa il selezionatore, l'altro risponde a “Tell me about yourself”. Poi vi scambiate." },
  { t: "25'", title: "Hot seat", body: "A turno davanti al gruppo: 90 secondi, una domanda a sorpresa, un commento del tutor. E si riprova." },
  { t: "45'", title: "Correzioni", body: "Gli errori emersi oggi, e come li direbbe un madrelingua." },
  { t: "55'", title: "Registrazione", body: "Registri la tua risposta migliore. La riascolterai all'ultima settimana, per sentire la differenza." },
];

const JOURNEY = [
  { icon: Icon.briefcase, tile: "bg-lime", title: "Scegli la situazione", body: "Il modulo che ti serve adesso: colloqui, riunioni, feedback, presentazioni o networking." },
  { icon: Icon.people, tile: "bg-lilac", title: "Entri nel tuo gruppo", body: "Massimo 5 persone del tuo livello, sempre le stesse, con lo stesso tutor per tutto il modulo." },
  { icon: Icon.calendar, tile: "bg-lime", title: "Una sessione a settimana", body: "4 incontri online da 60 minuti. Ognuno con materiale prima e recap personale dopo." },
  { icon: Icon.spark, tile: "bg-lilac", title: "La prova finale", body: "Simulazione vera e feedback personale. E senti la differenza tra la tua prima e la tua ultima registrazione." },
];

const FAQ = [
  { q: "Ho paura di fare brutta figura davanti agli altri.", a: "È normalissimo, ed è proprio il punto. Il gruppo è piccolo, sempre lo stesso, e tutti hanno il tuo livello: nessuno è lì per giudicarti, tutti sono lì per lo stesso motivo. Si parte da esercizi semplici e si alza l'asticella un passo alla volta." },
  { q: "Che differenza c'è con un'app o con le lezioni di conversazione online?", a: "Un'app ti fa esercitare da solo; le lezioni di conversazione ti fanno chiacchierare su temi generici. Qui ti alleni per una situazione precisa, con persone vere che fanno da pubblico, e ripeti finché la risposta non è tua." },
  { q: "Devo fare tutti i moduli?", a: "No. Ogni modulo funziona da solo: scegli quello che ti serve adesso. Se poi vuoi continuare, i moduli in sequenza formano il percorso completo English for Work." },
  { q: "C'è un ordine da seguire?", a: "No. Ti consigliamo di partire dalla situazione che ti preoccupa di più o che hai più vicina, ad esempio un colloquio." },
  { q: "Come vengono formati i gruppi?", a: "Per livello e per disponibilità oraria. Massimo 5 persone, che restano le stesse per tutte le 4 sessioni del modulo." },
  { q: "Che livello serve?", a: "B1–B2: capisci l'inglese ma ti blocchi quando lo parli. Non è adatto a chi parte da zero, perché si parla dal primo minuto. Quando prenoti ci indichi il tuo livello." },
  { q: "E se salto una sessione?", a: "Ricevi comunque il materiale e le frasi chiave della sessione. Se c'è posto, puoi recuperarla con un altro gruppo dello stesso modulo." },
  { q: "Cosa mi serve per partecipare?", a: "Un computer con webcam e microfono e una connessione stabile. Le sessioni sono online." },
  { q: "Quando pago?", a: "Ora riservi solo il posto, senza pagare. Ti scriviamo con data, orario e prezzo definitivo: paghi solo dopo la conferma." },
];

export default function Landing() {
  return (
    <div id="top" className="overflow-x-clip">
      <Nav />
      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-8 md:px-8 md:pb-14 md:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <div className="relative z-10">
            <h1 className="display text-[46px] leading-[0.98] md:text-[70px]">
              Good ideas deserve good <Underlined><em>conversations.</em></Underlined>
            </h1>
            <p className="mt-7 max-w-lg text-[19px] font-semibold leading-snug md:text-[21px]">
              Hai buone idee. In inglese non devono perdersi.
            </p>
            <p className="mt-2 max-w-lg text-[16px] leading-snug text-ink-2 md:text-[17px]">
              Ti alleni per i momenti di lavoro che contano, come colloqui, riunioni e presentazioni, in un piccolo gruppo dove puoi sbagliare senza vergognarti.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#moduli" className="btn btn-lime !px-6 !py-3.5 text-[15px]">Scegli il tuo modulo <span aria-hidden>→</span></a>
              <a href="#open-talks" className="text-[14px] font-bold link-lime">Oppure prova una conversazione da €{SESSION_PRICE_EUR}</a>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] font-bold">
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.people}</span>Max 5 persone, sempre le stesse</li>
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.clock}</span>60 minuti online</li>
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.bars}</span>Livello B1–B2</li>
            </ul>
          </div>
          <div className="relative mx-auto aspect-[1300/1060] w-full max-w-[600px] lg:max-w-[660px]">
            <div className="absolute bottom-0 left-[9%] right-[5%] top-[13%]">
              <Image src="/brand/hero-shapes.webp" alt="" fill aria-hidden className="object-contain" sizes="(min-width: 768px) 50vw, 100vw" />
              <Image src="/brand/hero.webp" alt="Una ragazza con le cuffie sorride e parla davanti al portatile durante una conversazione" fill priority className="object-contain object-bottom" sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <HeroConversation />
          </div>
        </section>

        {/* Problem */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 className="display text-[31px] sm:text-[42px] md:text-[52px] lg:text-[42px] xl:text-[50px]">I know what to say.<br />Just not in English.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              Capisci l&apos;inglese, leggi le email, segui le call. Ma quando tocca a te parlare, cerchi le parole, semplifichi quello che pensi e alla fine dici meno di quello che sai.
            </p>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-ink-2">
              Così, proprio quando conta, sembri meno bravo di quello che sei. Non ti manca la grammatica: ti manca allenarti davanti a qualcuno, nelle situazioni vere, finché non ti viene naturale.
            </p>
            <p className="mt-4 max-w-md text-[13px] text-muted">
              Anche nell&apos;EF English Proficiency Index 2026 il parlato resta la competenza più debole degli italiani.
            </p>
          </div>
          <div className="relative">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-8 top-6 h-auto w-28 sm:w-36 lg:-left-16 lg:w-44" />
            <div className="relative overflow-hidden rounded-[48px_120px_48px_120px]">
              <Image src="/brand/videocall.webp" alt="Tre persone sorridono in una videochiamata su un portatile" width={1400} height={933} className="h-auto w-full" sizes="(min-width: 768px) 55vw, 100vw" />
            </div>
          </div>
        </section>

        {/* Why the group */}
        <section id="perche-il-gruppo" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-8 md:px-8">
          <div className="relative overflow-hidden rounded-[30px] bg-ink px-6 py-10 text-paper md:px-12 md:py-14">
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-4 -top-8 h-auto w-20 md:w-28" />
            <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-lime">Perché in gruppo</p>
            <h2 className="display max-w-2xl pr-16 text-[38px] leading-[1.02] text-paper md:text-[56px]">Mistakes welcome <em className="text-lime">here.</em></h2>
            <p className="mt-4 max-w-xl text-[17px] font-semibold text-paper md:text-[19px]">Sbagli qui, così non sbagli là.</p>
            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {WHY_GROUP.map((w, i) => (
                <div key={w.title} className="border-t border-paper/20 pt-5">
                  <p className="display mb-3 text-[15px] text-lime">0{i + 1}</p>
                  <h3 className="display mb-2 text-[24px] leading-[1.1] text-paper">{w.title}</h3>
                  <p className="text-[14.5px] leading-relaxed text-paper/80">{w.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 max-w-2xl border-l-[3px] border-lime pl-4 text-[14.5px] leading-relaxed text-paper/85">
              Esercitarti da solo con un&apos;app è utile, ma non ti allena a parlare davanti a persone vere. Ed è lì che ci si blocca.
            </p>
          </div>
        </section>

        {/* Who it's for */}
        <section id="per-chi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <h2 className="display mb-3 text-[40px] md:text-[52px]">È per te se…</h2>
          <p className="mb-8 max-w-xl text-[16px] text-ink-2">Professionisti tra i 25 e i 45 anni, con un inglese intermedio (B1–B2) e poca pratica nel parlarlo.</p>
          <div className="grid gap-5 lg:grid-cols-3">
            {AUDIENCE.map((a) => (
              <a key={a.title} href={a.href} className={`group relative flex flex-col overflow-hidden rounded-[22px] p-6 transition-transform hover:-translate-y-0.5 ${TINT[a.tint].card}`}>
                <Image src={TINT[a.tint].comma} alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-3 -top-4 h-auto w-20 opacity-90" />
                <p className="mb-8 pr-20 text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-2">{a.cta}</p>
                <h3 className="display mb-3 max-w-[85%] text-[30px] leading-[1.02]">{a.title}</h3>
                <p className="mb-6 text-[14px] leading-relaxed text-ink-2">{a.body}</p>
                <span className={`mt-auto grid h-11 w-11 place-items-center rounded-full text-[18px] font-bold transition-transform group-hover:translate-x-1 ${TINT[a.tint].tag}`} aria-hidden>→</span>
              </a>
            ))}
          </div>
          <p className="mt-5 text-[13.5px] text-muted">Non è adatto a chi parte da zero (A1–A2): nelle sessioni si parla dal primo minuto.</p>
        </section>

        {/* How a module works */}
        <section id="come-funziona" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <h2 className="display mb-3 text-[40px] md:text-[52px]">From curious to <Underlined>confident.</Underlined></h2>
          <p className="mb-10 mt-6 max-w-xl text-[16px] text-ink-2">Come funziona un modulo, dall&apos;iscrizione alla prova finale.</p>
          <ol className="grid border-t-2 border-ink md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((s, i) => (
              <li key={s.title} className="relative border-b border-line py-6 md:px-6 md:odd:pl-0 lg:border-b-0 lg:border-r lg:odd:pl-6 lg:first:pl-0 lg:last:border-r-0">
                <span className={`display mb-4 inline-grid h-14 min-w-14 place-items-center rounded-[14px_28px_14px_28px] px-3 text-[30px] leading-none ${s.tile}`}>{i + 1}</span>
                <p className="mb-1 text-[17px] font-extrabold">{s.title}</p>
                <p className="text-[14px] leading-relaxed text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Modules */}
        <section id="moduli" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <span className="mb-3 inline-block rounded-full bg-lime-soft px-4 py-1.5 text-[12px] font-bold">Date del primo ciclo in arrivo</span>
              <h2 className="display text-[40px] md:text-[56px]">English for Work.</h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">
              Cinque moduli, uno per ogni situazione. Fai solo quello che ti serve, oppure tutti in sequenza: è il percorso completo.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m, i) => <ModuleCard key={m.id} m={m} index={i} />)}
            <article className="relative flex flex-col overflow-hidden rounded-[26px] bg-ink p-7 text-paper">
              <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-4 -top-6 h-auto w-24" />
              <span className="mb-4 self-start rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">Percorso completo</span>
              <h3 className="display mb-3 max-w-[85%] text-[32px] leading-[1.02] text-paper">All five, one after the other.</h3>
              <p className="mb-5 text-[14px] leading-relaxed text-paper/80">
                Tutti i moduli in sequenza, con lo stesso gruppo: 20 sessioni in circa 5 mesi. Per chi vuole usare l&apos;inglese al lavoro con naturalezza, non solo superare un momento.
              </p>
              <ul className="mb-6 space-y-1.5 text-[13.5px] text-paper/90">
                {["Un gruppo stabile per tutto il percorso", "Un bilancio dei progressi a ogni modulo", "Prezzo dedicato rispetto ai moduli singoli"].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
              </ul>
              <ol className="mb-8 mt-2 space-y-0 border-t border-paper/15">
                {MODULES.map((m, i) => (
                  <li key={m.id} className="flex items-baseline gap-4 border-b border-paper/15 py-2.5">
                    <span className="w-6 text-[12px] font-extrabold text-lime">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-[19px] text-paper">{m.title}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-auto">
                <BookButton session={bookable("m-full")} label="Mi interessa" className="btn btn-lime" />
              </div>
            </article>
          </div>
        </section>

        {/* Before, during, after */}
        <section className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <h2 className="display text-[40px] md:text-[52px]">Before, during <Underlined>and after.</Underlined></h2>
            <p className="max-w-md text-[16px] text-ink-2">Ogni sessione è un&apos;ora dal vivo, ma il lavoro comincia prima e continua dopo.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { slug: "prima", tint: "lilac" as Tint, tag: "Prima · 48 ore prima", title: "Arrivi preparato", alt: "Una persona sul divano ascolta un audio con le cuffiette e prende appunti",
                items: ["Le 8–10 frasi chiave della situazione", "Un breve dialogo audio al tuo livello", "Le domande che ti faremo in sessione"] },
              { slug: "", tint: "lime" as Tint, tag: "Durante · 60 minuti", title: "Parli, tanto", alt: "",
                items: ["Riscaldamento senza pressione", "Role play a coppie", "Hot seat davanti al gruppo, e si riprova", "Correzioni e registrazione finale"] },
              { slug: "dopo", tint: "coral" as Tint, tag: "Dopo · entro 24 ore", title: "Sai cosa migliorare", alt: "Una persona registra sorridendo un messaggio vocale al telefono",
                items: ["Un recap personale: cosa hai detto bene", "Le tue 3 correzioni principali", "Un piccolo esercizio per la settimana, come un vocale di 60 secondi", "La tua registrazione, da confrontare con l'ultima settimana"] },
            ].map((c) => (
              <article key={c.tag} className="flex flex-col rounded-[28px] border border-line bg-card p-3">
                {c.slug ? (
                  <Photo slug={c.slug} alt={c.alt} tint={c.tint} className={`aspect-[5/4] w-full ${FRAME}`} />
                ) : (
                  <div className={`relative aspect-[5/4] w-full overflow-hidden ${FRAME}`}>
                    <Image src="/brand/videocall.webp" alt="Una sessione in videochiamata con tre partecipanti" fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />
                  </div>
                )}
                <div className="px-3 pb-3 pt-5">
                  <span className={`mb-3 inline-block rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] ${TINT[c.tint].tag}`}>{c.tag}</span>
                  <h3 className="display mb-3 text-[26px]">{c.title}</h3>
                  <ul className="space-y-1.5 text-[14px] text-ink-2">
                    {c.items.map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {/* One hour, minute by minute */}
          <div className="mt-14">
            <p className="mb-2 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">Job Interviews, sessione 1</p>
            <h3 className="display mb-8 text-[32px] leading-[1.05] md:text-[40px]">Un&apos;ora, minuto per minuto.</h3>
            <ol className="grid gap-0 border-t-2 border-ink lg:grid-cols-5">
              {SESSION_FLOW.map((f, i) => (
                <li key={f.t} className={`flex gap-5 border-b border-line py-5 lg:block lg:border-b-0 lg:px-5 lg:first:pl-0 ${i < SESSION_FLOW.length - 1 ? "lg:border-r" : ""}`}>
                  <span className={`display inline-grid h-12 min-w-[64px] shrink-0 place-items-center rounded-[12px_24px_12px_24px] text-[22px] leading-none lg:mb-4 ${i === 2 ? "bg-lime" : "bg-[#efecff]"}`}>{f.t}</span>
                  <div>
                    <p className="mb-1 text-[16px] font-extrabold">{f.title}</p>
                    <p className="text-[13.5px] leading-relaxed text-ink-2">{f.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Example from Job Interviews */}
          <p className="mb-4 mt-12 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">Un esempio dal modulo Job Interviews, sessione 1</p>
          <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-[22px] border border-line bg-card p-6">
              <p className="mb-2"><span className="rounded-full bg-lilac px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Materiale di preparazione</span></p>
              <h3 className="display mb-4 text-[24px]">“Tell me about yourself”</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Frasi chiave</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["I'm currently working as…", "Over the past few years, I've…", "What I enjoy most is…", "That's why I'm interested in this role."].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Ti chiederemo</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["Tell me about yourself in 90 seconds.", "Why did you choose your field?", "What are you looking for in your next role?"].map((v) => <li key={v} className="flex gap-2"><Dot className="bg-lilac-deep" />{v}</li>)}
                  </ul>
                </div>
              </div>
            </article>
            <article className="rounded-[22px] border border-line bg-card p-6">
              <p className="mb-2"><span className="rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Recap personale</span></p>
              <h3 className="display mb-4 text-[24px]">Your feedback, Giulia</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Cosa hai fatto bene</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["Risposta chiara e ben strutturata.", "Ottimo esempio concreto sul progetto.", "Ritmo sicuro, poche pause."].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Da correggere</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["“I work here since 2021” → I've worked here since 2021", "“I'm responsible of” → responsible for", "Chiudi con il perché del ruolo"].map((v) => <li key={v} className="flex gap-2"><Dot className="bg-coral" />{v}</li>)}
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Open Talks */}
        <section id="open-talks" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="relative grid gap-2 rounded-[30px] bg-[#ffe9e4] p-3 lg:grid-cols-[1fr_1.15fr]">
            <div className="relative">
              <Photo slug="culture" alt="Due persone parlano con entusiasmo davanti a un caffè, tra i libri" tint="coral" position="50% 35%" className="h-[340px] w-full rounded-[22px_90px_22px_90px] md:h-[460px] lg:h-full lg:min-h-[520px]" sizes="(min-width: 1024px) 45vw, 100vw" />
              <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 hidden h-auto w-20 drop-shadow-[0_8px_14px_rgba(24,60,54,0.2)] lg:block" />
            </div>
            <div className="p-7 md:p-10">
              <span className="mb-4 inline-block rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Sessione singola · €{SESSION_PRICE_EUR}</span>
              <h2 className="display mb-3 text-[40px] md:text-[52px]">Open Talks.</h2>
              <p className="mb-4 text-[16px] leading-relaxed text-ink-2">
                Conversazioni aperte sui temi di cui parla un professionista curioso. Nessun modulo, nessun impegno: ti iscrivi alla singola sessione.
              </p>
              <ul className="mb-5 flex flex-wrap gap-2">
                {STREAMS.map((st) => <li key={st} className="rounded-full border-[1.5px] border-ink/80 px-3 py-1 text-[12px] font-extrabold">{st}</li>)}
              </ul>
              <p className="mb-6 text-[14px] text-ink-2">
                Allenano le stesse cose dei moduli (dare un&apos;opinione, non essere d&apos;accordo, fare domande) su temi più liberi. Il modo più semplice per <strong>provare il metodo</strong>, o per <strong>continuare a parlare</strong> dopo un modulo.
              </p>
              <ul className="divide-y divide-ink/10 rounded-[20px] bg-white/80">
                {OPEN_TOPICS.map((t) => (
                  <li key={t.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="mb-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink/60">{t.stream}</p>
                      <p className="display text-[20px] leading-tight">{t.title}</p>
                      <p className="text-[13px] text-ink-2">{t.it}</p>
                    </div>
                    <BookButton session={bookable(t.id)} label="Prenota" className="btn btn-primary shrink-0 self-start sm:self-auto" />
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] text-muted">Temi di esempio, date da confermare.</p>
            </div>
          </div>
        </section>

        {/* Tutors */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-[#efecff] px-6 py-4 lg:flex-nowrap lg:rounded-full">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-ink [&_svg]:h-6 [&_svg]:w-6">{Icon.people}</span>
            <h2 className="display whitespace-nowrap text-[26px]">Meet your tutors.</h2>
            <span aria-hidden className="hidden h-6 w-px bg-line-2 sm:block" />
            <p className="text-[14px] text-ink-2">Tutor madrelingua o bilingui, abituati a lavorare con professionisti. Li presenteremo prima dell&apos;avvio del primo ciclo.</p>
          </div>
        </section>

        {/* Prices + FAQ */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <h2 className="display mb-8 text-[40px] md:text-[52px]">Prezzi e <Underlined>domande.</Underlined></h2>
          <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.4fr]">
            <div className="grid gap-4">
              <div className="relative overflow-hidden rounded-[22px] bg-[#eefadd] p-6">
                <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -bottom-10 -right-5 h-auto w-16" />
                <span className="relative rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Modulo English for Work</span>
                <p className="relative mt-4"><span className="display text-[56px] leading-none">€{MODULE_PRICE_EUR}</span> <span className="text-[15px] font-bold">/ {MODULE_SESSIONS} sessioni</span></p>
                <p className="relative mt-1 text-[13px] text-ink-2">Materiale, recap personale e prova finale inclusi.</p>
              </div>
              <div className="relative overflow-hidden rounded-[22px] bg-[#ffe9e4] p-6">
                <span className="rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Open Talks</span>
                <p className="mt-4"><span className="display text-[44px] leading-none">€{SESSION_PRICE_EUR}</span> <span className="text-[15px] font-bold">/ sessione</span></p>
              </div>
              <p className="px-1 text-[12.5px] text-muted">Prezzi indicativi per il primo ciclo, confermati prima di qualsiasi pagamento.</p>
            </div>
            <div className="rounded-[22px] border border-line bg-card p-2">
              <h3 className="sr-only">Domande frequenti</h3>
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-line px-4 py-3 last:border-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14.5px] font-bold">
                    {f.q}
                    <span aria-hidden className="text-[18px] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-[28px] bg-ink px-8 py-10 text-paper md:flex-row md:items-center md:justify-between md:px-12">
            <h2 className="display text-[34px] text-paper md:text-[40px]">Have something interesting to say?<br /><em className="text-lime">Say it in English.</em></h2>
            <a href="#moduli" className="btn btn-lime relative z-10 !px-6 !py-3.5 text-[15px] md:mr-20">Scegli il tuo modulo <span aria-hidden>→</span></a>
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -right-3 -top-8 hidden h-auto w-24 md:block" />
          </div>
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-6xl px-5 py-8 md:px-8">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] bg-[#efecff] px-8 py-8 md:flex-row md:items-center md:justify-between md:px-12">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-6 -top-8 hidden h-auto w-20 opacity-90 md:block" />
            <div className="relative md:pl-10">
              <h2 className="display text-[30px]">The English Brief</h2>
              <p className="text-[14px] text-ink-2">Ogni settimana: le frasi utili per una situazione di lavoro, un tema da Open Talks e le date delle prossime sessioni.</p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10 md:px-8">
        <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-[13px] font-semibold">
          <a href="#per-chi" className="hover:link-lime">Per chi è</a>
          <a href="#moduli" className="hover:link-lime">Moduli</a>
          <a href="#open-talks" className="hover:link-lime">Open Talks</a>
          <a href="#faq" className="hover:link-lime">Domande</a>
        </nav>
        <p className="text-[12px] text-muted">© {new Date().getFullYear()} English Talks</p>
      </footer>
    </div>
  );
}
