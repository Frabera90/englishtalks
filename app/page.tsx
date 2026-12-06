import Image from "next/image";
import { BOOKABLES, openTalkBookable, SUBSCRIPTION_EUR, type Tint } from "@/data/sessions";
import { bookingCounts, upcomingOpenTalks } from "@/lib/openTalks";
import { SEASONS, LAUNCH_SEASON, TERRITORIES } from "@/data/curriculum";
import { SAMPLE_WEEK } from "@/data/weekSample";
import { BookButton, NewsletterForm } from "@/components/site/forms";
import { Photo } from "@/components/site/Photo";

export const metadata = {
  title: "English Talks — In italiano sai cosa dire. Qui lo dici anche in inglese.",
  description:
    "Non un corso, un club: ogni settimana parli inglese online con il tuo piccolo gruppo fisso di professionisti del tuo livello e un tutor. Di lavoro, idee e tutto ciò che ci gira intorno. Livello B1–B2. Open Talk gratuita per provare.",
};

const TINT: Record<Tint, { card: string; tag: string; comma: string }> = {
  lime: { card: "bg-[#eefadd]", tag: "bg-lime", comma: "/brand/comma-lime.png" },
  lilac: { card: "bg-[#efecff]", tag: "bg-lilac-deep", comma: "/brand/comma-green.png" },
  coral: { card: "bg-[#ffe9e4]", tag: "bg-coral", comma: "/brand/comma-coral.png" },
};

// Brand photo frame: the same organic corner rhythm as the hero shapes.
const FRAME = "rounded-[18px_56px_18px_56px]";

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

/** Around the hero photo: a few lines from a session and the faces of the group. */
const HERO_PEOPLE = [
  { src: "/photos/avatar-riunioni.webp", pos: "left-[1%] top-[16%]", size: "h-12 w-12 md:h-[72px] md:w-[72px]", anim: "animate-float" },
  { src: "/photos/avatar-present.webp", pos: "right-[2%] top-[6%]", size: "h-11 w-11 md:h-[64px] md:w-[64px]", anim: "animate-float-late" },
  { src: "/photos/avatar-networking.webp", pos: "right-[0%] top-[50%]", size: "h-11 w-11 md:h-[66px] md:w-[66px]", anim: "animate-float" },
  { src: "/photos/avatar-culture_m.webp", pos: "left-[0%] top-[66%]", size: "h-11 w-11 md:h-[60px] md:w-[60px]", anim: "animate-float-late" },
];

function Bubble({ children, who, className, tone = "white", tail = "bl" }: {
  children: React.ReactNode; who: string; className: string; tone?: "white" | "lime" | "lilac"; tail?: "bl" | "br" | "tl" | "tr";
}) {
  const bg = tone === "lime" ? "bg-lime" : tone === "lilac" ? "bg-lilac" : "bg-white";
  const radius = { bl: "rounded-[18px_18px_18px_4px]", br: "rounded-[18px_18px_4px_18px]", tl: "rounded-[4px_18px_18px_18px]", tr: "rounded-[18px_4px_18px_18px]" }[tail];
  return (
    <div className={`absolute z-10 max-w-[170px] px-3.5 py-2.5 shadow-[0_16px_34px_-16px_rgba(24,60,54,0.5)] md:max-w-[230px] ${bg} ${radius} ${className}`}>
      <p className="mb-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-ink/60 md:text-[10px]">{who}</p>
      <p className="text-[12.5px] font-semibold leading-snug text-ink md:text-[14px]">{children}</p>
    </div>
  );
}

function HeroPhoto() {
  return (
    <div className="relative mx-auto aspect-[1300/1060] w-full max-w-[640px] lg:max-w-[680px]">
      <div className="absolute bottom-0 left-[7%] right-[7%] top-[10%]">
        <Image src="/brand/hero-shapes.webp" alt="" fill aria-hidden className="object-contain" sizes="(min-width: 1024px) 50vw, 100vw" priority />
        <Image src="/brand/hero.webp" alt="Una ragazza con le cuffie sorride e parla davanti al portatile durante una sessione del club" fill priority className="object-contain object-bottom" sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {HERO_PEOPLE.map((p) => (
          <div key={p.src} className={`absolute z-10 ${p.pos} ${p.anim}`}>
            <Image src={p.src} alt="" width={400} height={400} className={`rounded-full ring-4 ring-paper shadow-[0_10px_24px_-10px_rgba(24,60,54,0.5)] ${p.size}`} />
          </div>
        ))}
        <div className="animate-float-late absolute inset-0"><Bubble who="Marco" tail="bl" className="left-[13%] top-[0%]">Honestly? Three days in the office is enough.</Bubble></div>
        <div className="animate-float absolute inset-0 hidden sm:block"><Bubble who="Tutor" tone="lilac" tail="tr" className="right-[9%] top-[24%] max-w-[180px]">Nice. Now say it again, shorter.</Bubble></div>
        <div className="animate-float absolute inset-0"><Bubble who="Sara" tone="lime" tail="tr" className="bottom-[15%] right-[3%]">Let me play devil&apos;s advocate…</Bubble></div>
        <div className="absolute bottom-[3%] left-[12%] z-10 flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-bold text-paper md:text-[12px]">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70 motion-reduce:hidden" /><span className="relative inline-flex h-2 w-2 rounded-full bg-coral" /></span>
          Live · il tuo gruppo · 60 min
        </div>
      </div>
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-paper/80 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-2.5 md:px-8">
        <a href="#top" aria-label="English Talks, torna su">
          <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} priority className="h-10 w-auto md:h-12" />
        </a>
        <nav aria-label="Principale" className="hidden gap-7 text-[14px] font-semibold lg:flex">
          <a href="#club" className="hover:link-lime">Il club</a>
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#temi" className="hover:link-lime">Di cosa si parla</a>
          <a href="#open-talks" className="hover:link-lime">Open Talks</a>
          <a href="#prezzi" className="hover:link-lime">Prezzi</a>
        </nav>
        <div className="flex items-center gap-4">
          <a href="/area" className="hidden text-[14px] font-semibold hover:link-lime sm:inline">Area iscritti</a>
          <a href="#open-talks" className="btn btn-primary">Prova gratis</a>
        </div>
      </div>
    </header>
  );
}

function Dot({ className = "bg-lime ring-1 ring-ink/20" }: { className?: string }) {
  return <span aria-hidden className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${className}`} />;
}

function Eyebrow({ children, className = "text-ink-2" }: { children: React.ReactNode; className?: string }) {
  return <p className={`mb-3 text-[12px] font-extrabold uppercase tracking-[0.14em] ${className}`}>{children}</p>;
}

/** What the club talks about, in the words of the people it is for: the band under the hero. */
const TOPICS = [
  "Smart working o ufficio?", "Chiedere un aumento", "L'AI ci ruba il lavoro?", "Cambiare lavoro a 35 anni",
  "Settimana corta: ci stai?", "Troppe riunioni", "Lavorare all'estero", "Il capo ideale", "Staccare davvero in vacanza", "Quanto basta per vivere bene?",
];

function TopicBand() {
  const row = [...TOPICS, ...TOPICS];
  return (
    <div className="relative overflow-hidden bg-ink py-4 text-paper md:py-5">
      <p className="sr-only">Alcuni temi del club: {TOPICS.join(", ")}.</p>
      <div aria-hidden className="animate-marquee flex w-max gap-8 whitespace-nowrap">
        {row.map((p, i) => (
          <span key={i} className="flex items-center gap-8">
            <span className={`display text-[22px] md:text-[28px] ${i % 2 ? "italic text-lime" : "text-paper"}`}>{p}</span>
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} className="h-6 w-auto opacity-90" />
          </span>
        ))}
      </div>
    </div>
  );
}

const FACTS = [
  { big: "3–5", small: "persone, sempre le stesse" },
  { big: "60′", small: "dal vivo, ogni settimana" },
  { big: "8", small: "settimane a stagione" },
  { big: "B1+", small: "dal B1 in su" },
];

const PILLARS: { n: string; title: string; body: string; tint: Tint }[] = [
  { n: "01", title: "Lo tieni allenato", body: "Un appuntamento fisso e un gruppo che ti aspetta. Esserci diventa un'abitudine, e l'inglese non si arrugginisce.", tint: "lime" },
  { n: "02", title: "Lo migliori", body: "Arrivi preparato, parli, il tutor ti corregge e riprovi subito. Partendo dagli errori tipici di noi italiani.", tint: "lilac" },
  { n: "03", title: "Lo condividi", body: "Le tue idee, le loro idee, in inglese. Con persone del tuo livello che, settimana dopo settimana, diventano il tuo gruppo.", tint: "coral" },
];

/** An illustrative Thursday: one question, the group's different points of view. Invented, and labelled as an example. */
const EVENING = [
  { name: "Giulia", who: "UX designer, Milano", avatar: "/photos/avatar-networking.webp", says: "Yes, tomorrow. I'd finally use Fridays for my side project." },
  { name: "Davide", who: "sales, Bari", avatar: "/photos/avatar-riunioni.webp", says: "No way. In sales, four days means the same targets in less time." },
  { name: "Elena", who: "ingegnera, 3 anni a Monaco", avatar: "/photos/avatar-present.webp", says: "My team in Germany tried it. People were happier, but meetings were crazy." },
  { name: "Luca", who: "project manager, Torino", avatar: "/photos/avatar-culture_m.webp", says: "Can I play devil's advocate? Maybe the problem is the meetings, not the days." },
  { name: "Kate", who: "tutor, Dublino", avatar: "/photos/avatar-tutor.webp", host: true, says: "At home we're having the same debate. So: who changed their mind tonight?" },
];

const TAKEAWAYS = [
  { title: "Un'idea che non avevi", body: "Perché ognuno, intorno al tavolo, vede la stessa cosa a modo suo." },
  { title: "Persone che conosci meglio", body: "Ogni giovedì un po' di più. Il gruppo è sempre quello." },
  { title: "Una frase per lunedì", body: "“Can I play devil's advocate?” Pronta per la prossima riunione." },
];

/** What usually happens in a season with the same group. */
const SEASON_STORY: { week: number; title: string; body: string; tint: Tint; photo?: string; alt: string; chat: { who: string; text: string }[] }[] = [
  { week: 1, title: "Le presentazioni", body: "Un po' rigidi, nessuno sa chi parla per primo. Normale: è la prima volta.", tint: "lilac", alt: "",
    chat: [{ who: "Giulia", text: "Hi, I'm Giulia. I work in… design?" }, { who: "Tutor", text: "Great start. Tell us more!" }] },
  { week: 3, title: "La prima risata", body: "Una battuta in inglese fa ridere tutti. Da lì si parla più volentieri.", tint: "lime", alt: "",
    chat: [{ who: "Davide", text: "My boss calls it a quick call. It's always 45 minutes." }, { who: "Elena", text: "Same in Germany. Exactly the same!" }] },
  { week: 5, title: "La chat si accende", body: "Un articolo, un vocale, un dubbio. Il gruppo vive anche tra un giovedì e l'altro.", tint: "coral", alt: "",
    chat: [{ who: "Elena", text: "Found the article about the 4-day week!" }, { who: "Luca", text: "Voice note 0:42 · My answer, finally." }] },
  { week: 8, title: "Il talk finale", body: "Tre minuti a testa, senza fogli. Senti quanto sei cambiato, poi un brindisi alla stagione.", tint: "lime", photo: "networking", alt: "Persone che ridono e chiacchierano con un caffè in mano", chat: [] },
];

const AUDIENCE: { tint: Tint; title: string; body: string }[] = [
  { tint: "lime", title: "La call del lunedì", body: "Capisci tutto. Poi tocca a te, e dici la metà di quello che pensi." },
  { tint: "lilac", title: "Il colloquio tra due settimane", body: "Un'azienda internazionale, il ruolo che vuoi. E la paura di bloccarti proprio lì." },
  { tint: "coral", title: "Il pranzo con i colleghi stranieri", body: "Si ride, si parla di viaggi e di serie. Tu segui, ma a metà battuta ti perdi." },
  { tint: "lime", title: "L'inglese che si arrugginisce", body: "Erasmus, anni all'estero, un vecchio lavoro. Ora lo usi poco e senti che scappa." },
];

const TERRITORY_TILES: { name: (typeof TERRITORIES)[number]; tint: Tint; ask: string; topics: string[] }[] = [
  { name: "Lavoro", tint: "lime", ask: "Great boss or great salary: which would you choose?", topics: ["Too many meetings?", "Office, hybrid or remote?"] },
  { name: "Carriera e crescita", tint: "lilac", ask: "If you could change job tomorrow, what would you do?", topics: ["Changing jobs at 35", "Freelance or employee?"] },
  { name: "Soldi e costo della vita", tint: "coral", ask: "What will you never spend less on?", topics: ["Let's talk about salaries", "Side projects: passion or pressure?"] },
  { name: "Tech e AI", tint: "lime", ask: "What did you ask AI this week?", topics: ["Is AI making us lazy at work?", "Always on Slack?"] },
  { name: "Benessere ed equilibrio", tint: "lilac", ask: "Would you take a four-day week for less money?", topics: ["Emails at night?", "What does success mean to you?"] },
  { name: "Mondo e cultura", tint: "coral", ask: "Which city would you move to tomorrow, and why?", topics: ["Working abroad: would you go?", "A place that changed me"] },
];

const WEEK = [
  { when: "Lunedì", title: "Ascolti", tint: "lilac" as Tint, photo: "prima", alt: "Una persona sul divano ascolta un audio con le cuffiette e prende appunti",
    body: "Un audio di 7–8 minuti al tuo livello, con il testo: due persone discutono il tema della settimana." },
  { when: "Prima della sessione", title: "Ti prepari", tint: "lime" as Tint, photo: "", alt: "",
    body: "Il kit: le frasi da usare, gli errori da italiani, qualche esercizio e le domande di giovedì." },
  { when: "Giovedì · 60 minuti", title: "Parli", tint: "lime" as Tint, photo: "videocall", alt: "Una sessione in videochiamata con tre partecipanti",
    body: "Con il tuo gruppo e il tutor. Arrivi sapendo cosa dire, quindi parli davvero." },
  { when: "Venerdì", title: "Rivedi", tint: "coral" as Tint, photo: "dopo", alt: "Una persona registra sorridendo un messaggio vocale al telefono",
    body: "Il tuo riepilogo: cosa hai detto bene, le tue 3 correzioni, un piccolo compito." },
];

const SESSION_FLOW = [
  { t: "00′", title: "Riscaldamento", body: "Una frase a testa, senza correzioni." },
  { t: "10′", title: "A coppie", body: "Posizioni assegnate, poi ci si scambia." },
  { t: "25′", title: "Tutti insieme", body: "Ognuno dissente almeno una volta, con le frasi del kit." },
  { t: "45′", title: "Al lavoro", body: "Una scena vera: 90 secondi a testa, e si riprova." },
  { t: "55′", title: "Correzioni", body: "Gli errori di oggi, detti come un madrelingua." },
];

const FAQ = [
  { q: "Ho paura di fare brutta figura.", a: "È normale. Il gruppo è piccolo, tutti hanno il tuo livello e dopo un paio di settimane vi conoscete. Arrivi preparato e si parte da cose semplici." },
  { q: "Come vengono formati i gruppi?", a: "Per livello e orario: 3–5 persone dello stesso livello, che restano insieme per tutta la stagione. Così prendete confidenza e il gruppo diventa il vostro club." },
  { q: "Conoscerò anche altre persone?", a: "Sì. Oltre al tuo gruppo ci sono gli Open Talks ogni mese, aperti a tutta la community, e la chat del club." },
  { q: "Quanto tempo serve?", a: "Circa 30 minuti di preparazione, quando vuoi, più l'ora dal vivo. Se hai tempo, una lettura breve e un esercizio a voce." },
  { q: "E se salto una settimana?", a: "Hai comunque audio, kit e domande. Se c'è posto recuperi con un altro gruppo, poi torni nel tuo." },
  { q: "Lo parlavo bene, ma l'ho perso. Fa per me?", a: "Sì: con un'ora a settimana e un gruppo che ti aspetta torna fluido in fretta, e non si arrugginisce più." },
  { q: "Si parla solo di lavoro?", a: "Il lavoro è il punto di partenza: si parla anche di carriera, soldi, tecnologia, benessere e cultura. Mai di politica." },
  { q: "Che livello serve?", a: "Dal B1 in su. Per ora i gruppi sono B1 e B2; il gruppo avanzato (C1–C2) arriva presto. Non è adatto a chi parte da zero. Non sai il tuo livello? Fai il test: 5 minuti, gratis." },
  { q: "Quando pago?", a: "Ora riservi solo il posto. Ti scriviamo con orario e prezzo definitivo: paghi solo dopo la conferma." },
];

// Open Talks are edited in the Studio; saving there refreshes this page right away.
export const revalidate = 300;

export default async function Landing() {
  const openTalks = await upcomingOpenTalks();
  const counts = await bookingCounts();
  const talkOptions = openTalks.map((t) => openTalkBookable(t, counts[t.id] ?? 0));
  const heroTalk = talkOptions[0];
  const s1 = LAUNCH_SEASON;
  return (
    <div id="top" className="overflow-x-clip pb-24 md:pb-0">
      <Nav />
      <main>
        {/* Hero: title, line, big photo, then the two actions */}
        <section className="relative">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_55%_at_80%_30%,#eefadd_0%,transparent_70%),radial-gradient(45%_40%_at_10%_10%,#efecff_0%,transparent_70%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-4 px-5 pb-10 pt-5 md:px-8 md:pb-16 md:pt-10 lg:grid-cols-[1fr_1.05fr] lg:gap-8">
            <div className="relative z-10">
              {heroTalk && (
                <a href="#open-talks" className="mb-4 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3.5 py-1.5 text-[12.5px] font-bold shadow-[0_6px_18px_-12px_rgba(24,60,54,0.5)]">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-80 motion-reduce:hidden" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#7cc21f]" /></span>
                  Open Talk gratuita · {heroTalk.when?.split(",")[0].toLowerCase()}
                  <span aria-hidden>→</span>
                </a>
              )}
              <h1 className="display text-balance text-[40px] leading-[1] tracking-[-0.025em] sm:text-[56px] md:text-[62px]">
                In italiano sai cosa dire. <span className="whitespace-nowrap">Qui lo dici</span> <Underlined><em>anche in inglese.</em></Underlined>
              </h1>
              <p className="mt-5 max-w-lg text-[16.5px] font-semibold leading-snug md:mt-6 md:text-[21px]">
                Un club, non un corso: qui non vieni solo a praticare l&apos;inglese, ma a parlare in inglese di argomenti interessanti. Ogni settimana, con lo stesso piccolo gruppo del tuo livello.
              </p>
              <div className="mt-8 hidden flex-wrap items-center gap-3 lg:flex">
                <HeroActions talk={heroTalk} />
              </div>
              <div className="mt-6 hidden lg:block"><ComfortLine /></div>
            </div>
            <HeroPhoto />
            <div className="lg:hidden">
              <div className="flex flex-col gap-3 sm:flex-row"><HeroActions talk={heroTalk} /></div>
              <div className="mt-5"><ComfortLine /></div>
            </div>
          </div>
        </section>

        <TopicBand />

        {/* The pain, and who it's for */}
        <section id="per-chi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 md:px-8">
          <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.14em] text-ink-2">Per chi è</p>
          <h2 className="reveal display max-w-3xl text-[44px] leading-[0.98] md:text-[60px]">Sound <Underlined>familiar?</Underlined></h2>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-2">In italiano hai idee, opinioni, battute. In inglese, nei momenti che contano, ne esce la metà.</p>
          <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {AUDIENCE.map((a) => (
              <div key={a.title} className={`reveal relative w-[78%] shrink-0 snap-start overflow-hidden rounded-[26px] p-6 sm:w-auto ${TINT[a.tint].card}`}>
                <Image src={TINT[a.tint].comma} alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-3 -top-4 h-auto w-14 opacity-90" />
                <h3 className="display mb-3 max-w-[85%] text-[26px] leading-[1.02]">{a.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-ink-2">{a.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13.5px] text-muted">Persone tra i 25 e i 45 anni, dal B1 in su. Non è adatto a chi parte da zero: si parla dal primo minuto.</p>
        </section>

        {/* Facts */}
        <section className="mx-auto max-w-6xl px-5 pb-6 md:px-8">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {FACTS.map((f) => (
              <li key={f.big} className="reveal rounded-[22px] border border-line bg-card px-5 py-4">
                <p className="display text-[36px] leading-none md:text-[44px]">{f.big}</p>
                <p className="mt-1.5 text-[13px] font-semibold text-ink-2">{f.small}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-ink-2">Non sai il tuo livello? <a href="/livello" className="font-bold link-lime">Fai il test</a> · 5 minuti, gratis.</p>
        </section>

        {/* The club: bento */}
        <section id="club" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-8 md:px-8">
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="reveal relative overflow-hidden rounded-[30px] bg-ink px-7 py-9 text-paper lg:col-span-3 lg:px-12 lg:py-12">
              <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-3 -top-6 h-auto w-20 md:w-28" />
              <Eyebrow className="text-lime">Il club</Eyebrow>
              <h2 className="display max-w-3xl pr-14 text-[44px] leading-[0.98] text-paper md:text-[68px]">Not a class. <em className="text-lime">A club.</em></h2>
              <p className="mt-5 max-w-xl text-[18px] font-semibold leading-snug text-paper/90 md:text-[20px]">Il posto dove il tuo inglese resta vivo. E cresce, insieme a persone come te. <em className="font-normal text-lime">Mistakes welcome here.</em></p>
            </div>
            {PILLARS.map((p) => (
              <div key={p.n} className={`reveal flex flex-col rounded-[30px] p-7 ${TINT[p.tint].card}`}>
                <p className="display text-[56px] leading-none text-ink/15">{p.n}</p>
                <h3 className="display mt-4 text-[30px] leading-[1.02]">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* A Thursday evening: one question, many points of view (illustrative) */}
        <section id="serata" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="reveal rounded-[30px] bg-[#efecff] p-6 md:p-10">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
              <div>
                <Eyebrow>Un giovedì sera, per esempio</Eyebrow>
                <h2 className="display text-[40px] leading-[0.98] md:text-[54px]">One question. <em>Five ways to see it.</em></h2>
                <div className="mt-6 rounded-[22px] bg-ink p-5 text-paper">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-lime">La domanda della serata</p>
                  <p className="display mt-2 text-[26px] leading-[1.1] text-paper">&ldquo;Would you take a four-day week for less money?&rdquo;</p>
                </div>
                <p className="mt-5 text-[12.5px] text-muted">Serata di esempio: nomi e risposte sono inventati per mostrarti com&apos;è.</p>
              </div>
              <ul className="grid gap-2.5">
                {EVENING.map((v) => (
                  <li key={v.name} className={`flex gap-3 rounded-[20px] p-4 ${v.host ? "bg-lime" : "bg-white/85"}`}>
                    <Image src={v.avatar} alt="" width={400} height={400} className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-paper" />
                    <div>
                      <p className="text-[12px] font-extrabold text-ink-2">{v.name} <span className="font-semibold text-muted">· {v.who}</span></p>
                      <p className="mt-0.5 text-[15.5px] font-semibold leading-snug">{v.says}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 border-t border-ink/10 pt-6">
              <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-2">A fine serata ti porti a casa</p>
              <ul className="grid gap-2.5 sm:grid-cols-3">
                {TAKEAWAYS.map((t) => (
                  <li key={t.title} className="rounded-[18px] bg-white/70 px-4 py-3.5">
                    <p className="display text-[20px] leading-tight">{t.title}</p>
                    <p className="mt-1 text-[13px] text-ink-2">{t.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* The community: a season with your group */}
        <section id="community" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-10 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-2 md:items-end">
            <div>
              <Eyebrow>La community</Eyebrow>
              <h2 className="display text-[44px] leading-[0.98] md:text-[60px]">Find your <Underlined>people.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">Il tuo gruppo resta lo stesso per tutta la stagione. Ecco cosa succede, di solito, in otto settimane.</p>
          </div>
          <ol className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {SEASON_STORY.map((m) => (
              <li key={m.week} className={`reveal flex w-[80%] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] sm:w-auto ${TINT[m.tint].card}`}>
                {m.photo ? (
                  <Photo slug={m.photo} alt={m.alt} tint={m.tint} position="50% 30%" className="aspect-[5/4] w-full" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw" />
                ) : (
                  <div className="flex aspect-[5/4] w-full flex-col justify-center gap-2 p-5" aria-hidden>
                    {m.chat.map((c, i) => (
                      <span key={i} className={`max-w-[88%] rounded-[16px] px-3.5 py-2 text-[13.5px] font-semibold leading-snug shadow-[0_6px_14px_-10px_rgba(24,60,54,0.5)] ${i % 2 ? "self-end rounded-br-[4px] bg-ink text-paper" : "self-start rounded-bl-[4px] bg-white"}`}>
                        <span className="block text-[10px] font-extrabold uppercase tracking-[0.08em] opacity-60">{c.who}</span>{c.text}
                      </span>
                    ))}
                  </div>
                )}
                <div className="p-5 pt-4">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-2">Settimana {m.week}</p>
                  <h3 className="display mt-1 text-[24px] leading-[1.05]">{m.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{m.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[14.5px] text-ink-2">E quando vuoi facce nuove: <a href="#open-talks" className="font-bold link-lime">gli Open Talks</a>, ogni mese, aperti a tutta la community.</p>
        </section>

        {/* How it works */}
        <section id="come-funziona" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-2 md:items-end">
            <div>
              <Eyebrow>Come funziona</Eyebrow>
              <h2 className="display text-[44px] leading-[0.98] md:text-[60px]">One week, <Underlined>four steps.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">Ogni settimana un tema e una mossa di conversazione da allenare, come dare un&apos;opinione o non essere d&apos;accordo con garbo.</p>
          </div>
          <ol className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {WEEK.map((w, i) => (
              <li key={w.title} className="reveal flex w-[80%] shrink-0 snap-start flex-col rounded-[28px] border border-line bg-card p-3 sm:w-auto">
                {w.photo === "videocall" ? (
                  <div className={`relative aspect-[5/4] w-full overflow-hidden ${FRAME}`}>
                    <Image src="/brand/videocall.webp" alt={w.alt} fill className="object-cover" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw" />
                  </div>
                ) : w.photo ? (
                  <Photo slug={w.photo} alt={w.alt} tint={w.tint} className={`aspect-[5/4] w-full ${FRAME}`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw" />
                ) : (
                  <div className={`flex aspect-[5/4] w-full flex-col justify-center gap-2 bg-[#eefadd] p-5 ${FRAME}`} aria-label="Esempio di frasi del kit">
                    {SAMPLE_WEEK.kit.phrases.slice(0, 4).map((p, pi) => (
                      <span key={p.en} className={`display self-start rounded-full bg-white px-3 py-1.5 text-[14px] leading-none shadow-[0_6px_14px_-10px_rgba(24,60,54,0.5)] ${pi % 2 ? "ml-6" : ""}`}>{p.en}</span>
                    ))}
                  </div>
                )}
                <div className="px-3 pb-3 pt-5">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{i + 1} · {w.when}</p>
                  <h3 className="display mb-2 mt-1 text-[28px]">{w.title}</h3>
                  <p className="text-[14px] leading-relaxed text-ink-2">{w.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="reveal mt-4 flex flex-col gap-2 rounded-[22px] bg-[#efecff] px-6 py-5 md:flex-row md:items-center md:gap-8">
            <p className="display shrink-0 text-[30px] leading-none">≈ 30 min</p>
            <p className="text-[14.5px] leading-relaxed text-ink-2"><strong className="text-ink">di preparazione a settimana</strong>, quando vuoi, più l&apos;ora dal vivo.</p>
          </div>

          <div className="reveal mt-14 rounded-[30px] bg-ink p-7 text-paper md:p-10">
            <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-lime">L&apos;ora di giovedì</p>
            <h3 className="display mb-8 text-[32px] leading-[1.02] text-paper md:text-[44px]">Sixty minutes, <em className="text-lime">all talking.</em></h3>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SESSION_FLOW.map((f, i) => (
                <li key={f.t} className={`rounded-[20px] p-4 ${i === 3 ? "bg-lime text-ink" : "bg-paper/[0.07]"}`}>
                  <p className={`display text-[26px] leading-none ${i === 3 ? "" : "text-lime"}`}>{f.t}</p>
                  <p className="mt-3 text-[15px] font-extrabold">{f.title}</p>
                  <p className={`mt-1 text-[13.5px] leading-relaxed ${i === 3 ? "text-ink-2" : "text-paper/75"}`}>{f.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-5 text-[14.5px]"><a href="/prova?livello=B1" className="font-bold link-lime">Guarda la pagina di una settimana vera →</a></p>
        </section>

        {/* What we talk about */}
        <section id="temi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-2 md:items-end">
            <div>
              <Eyebrow>Di cosa si parla</Eyebrow>
              <h2 className="display text-[44px] leading-[0.98] md:text-[60px]">Work, and <Underlined>everything around it.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">Il lavoro è il punto di partenza, non il confine. Domande vere, che fanno venire voglia di dire la tua. Mai politica.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TERRITORY_TILES.map((t) => (
              <li key={t.name} className={`reveal group rounded-[26px] p-6 transition-transform duration-300 hover:-translate-y-1 ${TINT[t.tint].card}`}>
                <h3 className="mb-3 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-ink-2">{t.name}</h3>
                <p className="display mb-5 text-[25px] leading-[1.08]">&ldquo;{t.ask}&rdquo;</p>
                <ul className="flex flex-wrap gap-2">
                  {t.topics.map((x) => <li key={x} className="rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-semibold text-ink-2">{x}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* The path */}
        <section id="percorso" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-2 md:items-end">
            <div>
              <Eyebrow>Il percorso</Eyebrow>
              <h2 className="display text-[44px] leading-[0.98] md:text-[60px]">Three seasons. <Underlined>One you.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">Tre stagioni da 8 settimane, con il tuo gruppo. Nella prima e nell&apos;ultima settimana registri la stessa prova: senti quanto sei cambiato.</p>
          </div>

          <article className={`reveal grid gap-3 rounded-[30px] p-3 lg:grid-cols-[0.9fr_1.3fr] ${TINT[s1.tint].card}`}>
            <div className="relative">
              <Photo slug={s1.slug} alt="Una donna sorride mentre parla in videochiamata" tint={s1.tint} position="50% 25%" className="h-[300px] w-full rounded-[22px_90px_22px_90px] md:h-[380px] lg:h-full lg:min-h-[540px]" sizes="(min-width: 1024px) 40vw, 100vw" />
              <span className="absolute left-4 top-4 rounded-full bg-paper px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Si parte da qui</span>
            </div>
            <div className="p-4 md:p-7">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-2">Stagione 1 · 8 settimane</p>
              <h3 className="display mt-1 text-[38px] leading-[1.02] md:text-[46px]">{s1.title}</h3>
              <p className="mt-1 text-[16px] font-bold text-ink-2">{s1.it}</p>
              <p className="mt-4 border-l-[3px] border-ink pl-3 text-[15px]"><strong>Alla fine:</strong> {s1.promise}</p>
              <ol className="mt-6 grid gap-x-6 sm:grid-cols-2">
                {s1.weeks.map((w) => (
                  <li key={w.n} className="flex gap-3 border-b border-ink/10 py-2.5">
                    <span className="display w-6 shrink-0 text-[15px] text-ink/50">{w.n}</span>
                    <span>
                      <span className="block text-[14px] font-extrabold leading-snug">{w.move}</span>
                      <span className="block text-[13px] italic leading-snug text-ink-2">{w.topic}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <p><span className="display text-[34px]">€{SUBSCRIPTION_EUR}</span> <span className="text-[14px] font-bold">/ mese</span></p>
                <BookButton session={bookable("season-s1")} label="Entra nel club" />
              </div>
            </div>
          </article>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {SEASONS.slice(1).map((s, i) => (
              <article key={s.id} className={`reveal flex items-center gap-4 rounded-[26px] p-3 ${TINT[s.tint].card}`}>
                <Photo slug={s.slug} alt="" tint={s.tint} className={`aspect-square w-[34%] shrink-0 ${FRAME}`} sizes="(min-width: 768px) 15vw, 35vw" />
                <div className="flex flex-1 flex-col py-2 pr-2">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink-2">Stagione {i + 2} · in preparazione</p>
                  <h3 className="display mt-1 text-[24px] leading-[1.05]">{s.title}</h3>
                  <p className="text-[13.5px] font-bold text-ink-2">{s.it}</p>
                  <div className="mt-3"><BookButton session={bookable(`season-${s.id}`)} label="Avvisami" className="btn btn-ghost" /></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Open Talks */}
        <section id="open-talks" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="reveal relative grid gap-3 rounded-[30px] bg-[#ffe9e4] p-3 lg:grid-cols-[1fr_1.15fr]">
            <div className="relative">
              <Photo slug="culture" alt="Due persone parlano con entusiasmo davanti a un caffè, tra i libri" tint="coral" position="50% 35%" className="h-[320px] w-full rounded-[22px_90px_22px_90px] md:h-[440px] lg:h-full lg:min-h-[500px]" sizes="(min-width: 1024px) 45vw, 100vw" />
              <span className="absolute left-4 top-4 rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Gratis · aperta a tutti dal B1</span>
            </div>
            <div className="p-5 md:p-9">
              <Eyebrow>Open Talks</Eyebrow>
              <h2 className="display mb-3 text-[44px] leading-[0.98] md:text-[60px]">Try it <em>first.</em></h2>
              <p className="mb-6 text-[16px] leading-relaxed text-ink-2">
                Una serata gratuita della community: un tutor, un tema che fa discutere, persone nuove. Il modo più semplice per provare il club.
              </p>
              <ul className="space-y-2">
                {openTalks.map((t) => { const b = openTalkBookable(t, counts[t.id] ?? 0); return (
                  <li key={t.id} className="flex flex-col gap-3 rounded-[20px] bg-white/85 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/60">{t.when} · {t.stream}</p>
                      <p className="display text-[21px] leading-tight">{t.title}</p>
                      <p className="text-[13px] text-ink-2">{t.it}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <BookButton session={b} label="Prenota, è gratis" className="btn btn-primary" />
                      <a href={`/open-talk/${t.id}`} className="text-[12.5px] font-bold underline underline-offset-4">Come prepararti</a>
                    </div>
                  </li>
                ); })}
              </ul>
              <p className="mt-3 text-[12.5px] text-muted">Online · 60 minuti · ti mandiamo il link il giorno prima.</p>
            </div>
          </div>
        </section>

        {/* Tutors */}
        <section className="mx-auto max-w-6xl px-5 py-4 md:px-8">
          <div className="reveal flex flex-wrap items-center gap-4 rounded-[26px] bg-[#efecff] px-6 py-5 lg:flex-nowrap lg:rounded-full">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-ink [&_svg]:h-6 [&_svg]:w-6">{Icon.people}</span>
            <h2 className="display whitespace-nowrap text-[26px]">Meet your tutors.</h2>
            <span aria-hidden className="hidden h-6 w-px bg-line-2 sm:block" />
            <p className="text-[14px] text-ink-2">Madrelingua o bilingui. Non salgono in cattedra: fanno da padroni di casa, ti correggono quando serve e portano al tavolo il loro paese e il loro punto di vista. Li presentiamo prima dell&apos;avvio.</p>
          </div>
        </section>

        {/* Prices + FAQ */}
        <section id="prezzi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <Eyebrow>Prezzi e domande</Eyebrow>
          <h2 className="display mb-8 text-[44px] leading-[0.98] md:text-[60px]">Simple, <Underlined>honest.</Underlined></h2>
          <div className="grid items-start gap-3 lg:grid-cols-[0.9fr_1.4fr]">
            <div className="grid gap-3">
              <div className="reveal relative overflow-hidden rounded-[26px] bg-ink p-7 text-paper">
                <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -bottom-10 -right-5 h-auto w-20" />
                <span className="relative rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">Il club</span>
                <p className="relative mt-5"><span className="display text-[64px] leading-none text-paper">€{SUBSCRIPTION_EUR}</span> <span className="text-[15px] font-bold">/ mese</span></p>
                <ul className="relative mt-4 space-y-1.5 text-[14px] text-paper/85">
                  {["4 sessioni dal vivo con il tuo gruppo fisso", "Audio, kit ed esercizi ogni settimana", "Il tuo riepilogo dopo ogni sessione", "Open Talks e chat del club inclusi"].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                </ul>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="reveal rounded-[26px] bg-[#ffe9e4] p-6">
                  <span className="rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Open Talk</span>
                  <p className="mt-4"><span className="display text-[40px] leading-none">Gratis</span></p>
                  <p className="mt-2 text-[13px] text-ink-2">Aperta a tutti dal B1.</p>
                </div>
                <div className="reveal flex flex-col rounded-[26px] border border-line bg-card p-6">
                  <span className="self-start rounded-full bg-paper-2 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted">In arrivo</span>
                  <p className="display mt-4 text-[22px] leading-tight">Sprint di 2 settimane</p>
                  <p className="mb-4 mt-1 text-[13px] text-ink-2">Per un colloquio o una presentazione vicina.</p>
                  <div className="mt-auto"><BookButton session={bookable("sprint")} label="Avvisami" className="btn btn-ghost" /></div>
                </div>
              </div>
              <div className="reveal flex flex-col gap-3 rounded-[26px] bg-[#efecff] p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[14px]"><strong>Per aziende:</strong> il club per il tuo team.</p>
                <BookButton session={bookable("company")} label="Scrivici" className="btn btn-ghost shrink-0" />
              </div>
              <p className="px-1 text-[12.5px] text-muted">Prezzi del primo ciclo, confermati prima di qualsiasi pagamento.</p>
            </div>
            <div id="faq" className="scroll-mt-24 rounded-[26px] border border-line bg-card p-2">
              <h3 className="sr-only">Domande frequenti</h3>
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-line px-4 py-3.5 last:border-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold">
                    {f.q}
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[16px] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 pr-8 text-[14.5px] leading-relaxed text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="reveal relative flex flex-col items-start gap-6 overflow-hidden rounded-[30px] bg-ink px-8 py-12 text-paper md:flex-row md:items-center md:justify-between md:px-12">
            <h2 className="display text-[38px] leading-[1] text-paper md:text-[48px]">Good ideas deserve<br /><em className="text-lime">good conversations.</em></h2>
            <div className="relative z-10 flex flex-col gap-3 md:mr-16">
              {heroTalk && <BookButton session={heroTalk} label="Prenota un'Open Talk gratuita" className="btn btn-lime !px-6 !py-3.5 text-[15px]" />}
              <a href="#percorso" className="text-[14px] font-bold text-paper underline underline-offset-4">Oppure entra nel club →</a>
            </div>
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -right-3 -top-8 hidden h-auto w-24 md:block" />
          </div>
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-6xl px-5 py-8 md:px-8">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[30px] bg-[#efecff] px-8 py-8 md:flex-row md:items-center md:justify-between md:px-12">
            <div className="relative">
              <h2 className="display text-[30px]">The English Brief</h2>
              <p className="text-[14px] text-ink-2">Ogni settimana: frasi utili per il lavoro, un tema da discutere e le prossime date.</p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10 md:px-8">
        <Image src="/brand/logo.png" alt="English Talks" width={824} height={430} className="h-10 w-auto" />
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-[13px] font-semibold">
          <a href="#club" className="hover:link-lime">Il club</a>
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#temi" className="hover:link-lime">Di cosa si parla</a>
          <a href="#open-talks" className="hover:link-lime">Open Talks</a>
          <a href="#prezzi" className="hover:link-lime">Prezzi</a>
        </nav>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted">
          <a href="/area" className="hover:text-ink">Area iscritti</a>
          <a href="mailto:englishtalksgroup@gmail.com" className="hover:text-ink">englishtalksgroup@gmail.com</a>
          <a href="/privacy" className="hover:text-ink">Privacy</a>
          <span>© {new Date().getFullYear()} English Talks</span>
        </div>
      </footer>

      {/* Mobile: the free Open Talk always one tap away */}
      {heroTalk && (
        <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-paper shadow-[0_20px_40px_-16px_rgba(24,60,54,0.7)] md:hidden">
          <span className="min-w-0 truncate text-[13px] font-bold">Open Talk gratuita · {heroTalk.when?.split(",")[0].toLowerCase()}</span>
          <BookButton session={heroTalk} label="Prenota" className="btn btn-lime shrink-0 !px-5 !py-2.5" />
        </div>
      )}
    </div>
  );
}

function HeroActions({ talk }: { talk?: ReturnType<typeof openTalkBookable> }) {
  return (
    <>
      {talk
        ? <BookButton session={talk} label="Prenota un'Open Talk gratuita" className="btn btn-lime justify-center !px-6 !py-4 text-[15.5px] shadow-[0_14px_30px_-14px_rgba(124,194,31,0.9)]" />
        : <a href="#open-talks" className="btn btn-lime justify-center !px-6 !py-4 text-[15.5px]">Vieni a un&apos;Open Talk gratuita <span aria-hidden>→</span></a>}
      <BookButton session={bookable("trial-week")} label="Prova gratis una settimana" className="btn btn-ghost justify-center bg-white/70 !px-6 !py-4 text-[15.5px]" />
    </>
  );
}

/** Who you'll be with, and how it feels: right under the hero actions. */
function ComfortLine() {
  const faces = ["/photos/avatar-networking.webp", "/photos/avatar-riunioni.webp", "/photos/avatar-present.webp", "/photos/avatar-culture_m.webp"];
  return (
    <div className="flex items-center gap-3">
      <div className="flex shrink-0 -space-x-2.5" aria-hidden>
        {faces.map((f) => <Image key={f} src={f} alt="" width={400} height={400} className="h-9 w-9 rounded-full object-cover ring-2 ring-paper" />)}
      </div>
      <p className="text-[13.5px] leading-snug text-ink-2"><strong className="text-ink">Persone come te</strong>, tra i 25 e i 45 anni, tutte del tuo livello. Nessuno ti giudica.</p>
    </div>
  );
}
