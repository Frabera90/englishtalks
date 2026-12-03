import Image from "next/image";
import { BOOKABLES, OPEN_TALK_SEATS, openTalkBookable, SUBSCRIPTION_EUR, type Tint } from "@/data/sessions";
import { bookingCounts, upcomingOpenTalks } from "@/lib/openTalks";
import { SEASONS, LAUNCH_SEASON, TERRITORIES } from "@/data/curriculum";
import { SAMPLE_WEEK } from "@/data/weekSample";
import { BookButton, NewsletterForm } from "@/components/site/forms";
import { Photo } from "@/components/site/Photo";

export const metadata = {
  title: "English Talks — Il club dove il tuo inglese resta vivo, con persone come te.",
  description:
    "Non un corso, un club: ogni settimana parli inglese online in piccoli gruppi di professionisti del tuo livello, con un tutor, di lavoro, idee e di tutto ciò che ci gira intorno. Lo tieni allenato, lo migliori e lo condividi con persone sempre nuove. Livello B1–B2.",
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
      <Bubble who="Marco" tail="bl" className="left-[14%] top-[-2%] md:left-[13%] md:top-[0%] md:max-w-[200px]">I see your point, but I'm not sure I agree.</Bubble>
      <Bubble who="Tutor" tone="lilac" tail="tr" className="right-[0%] top-[17%] hidden max-w-[180px] sm:block md:max-w-[200px]">Nice. Now say it again, but shorter.</Bubble>
      <Bubble who="Giulia" tone="lime" tail="br" className="left-[-2%] top-[40%] hidden md:block md:left-[-4%] md:top-[42%] lg:hidden xl:block">I use AI for the first draft. Then I rewrite it.</Bubble>
      <Bubble who="Sara" tail="tr" className="bottom-[14%] right-[-1%] md:right-[2%]">Let me play devil's advocate…</Bubble>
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
          <a href="#club" className="hover:link-lime">Il club</a>
          <a href="#community" className="hover:link-lime">La community</a>
          <a href="#come-funziona" className="hover:link-lime">Come funziona</a>
          <a href="#temi" className="hover:link-lime">Di cosa si parla</a>
          <a href="#faq" className="hover:link-lime">Prezzi</a>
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

const AUDIENCE: { tint: Tint; title: string; body: string }[] = [
  { tint: "lime", title: "Lavori in inglese, ma parli poco", body: "Capisci call ed email, ma in riunione intervieni poco e dici meno di quello che pensi." },
  { tint: "lilac", title: "Stai per cambiare lavoro", body: "Colloqui, aziende internazionali, magari l'estero: ti serve sentirti sicuro quando parli di te." },
  { tint: "coral", title: "Lo parlavi, e si sta arrugginendo", body: "Erasmus, un periodo all'estero, un vecchio lavoro: l'inglese c'era. Ora lo usi poco e vuoi tenerlo vivo, senza tornare sui libri." },
  { tint: "lime", title: "Ti piace confrontarti", body: "Lavoro, soldi, tecnologia, equilibrio: hai le tue idee e vuoi discuterle anche in inglese, con persone curiose come te." },
];

const TERRITORY_TILES: { name: (typeof TERRITORIES)[number]; tint: Tint; ask: string; topics: string[] }[] = [
  { name: "Lavoro", tint: "lime", ask: "Great boss or great salary: which would you choose?", topics: ["Too many meetings?", "What makes a good boss?", "Office, hybrid or remote?"] },
  { name: "Carriera e crescita", tint: "lilac", ask: "If you could change job tomorrow, what would you do?", topics: ["Changing jobs at 35", "Freelance or employee?", "Tell me about yourself"] },
  { name: "Soldi e costo della vita", tint: "coral", ask: "What will you never spend less on?", topics: ["Let's talk about your salary", "What does it cost to live in your city?", "Side projects: passion or pressure?"] },
  { name: "Tech e AI", tint: "lime", ask: "What did you ask AI this week?", topics: ["Is AI making us lazy at work?", "Should AI be part of job interviews?", "Always on Slack?"] },
  { name: "Benessere ed equilibrio", tint: "lilac", ask: "Would you take a four-day week for less money?", topics: ["Should we answer emails at night?", "The four-day week", "What does success mean to you?"] },
  { name: "Mondo e cultura", tint: "coral", ask: "Which city would you move to tomorrow, and why?", topics: ["Working abroad: would you go?", "A place that changed me", "Why do we love nostalgia?"] },
];

const WEEK = [
  { when: "Lunedì", title: "Ascolti", tint: "lilac" as Tint, photo: "prima", alt: "Una persona sul divano ascolta un audio con le cuffiette e prende appunti",
    body: "Un audio di circa 8 minuti: due persone discutono il tema della settimana e usano la mossa che alleni. Al tuo livello, con trascrizione." },
  { when: "Prima della sessione", title: "Ti prepari", tint: "lime" as Tint, photo: "",  alt: "",
    body: "Il kit: le frasi per la mossa, le parole del tema, gli errori tipici degli italiani, qualche esercizio, le 3 domande che ti faremo e una prova a voce da fare da solo." },
  { when: "Giovedì · 60 minuti", title: "Parli", tint: "lime" as Tint, photo: "videocall", alt: "Una sessione in videochiamata con tre partecipanti",
    body: "In un gruppo di massimo 5 persone del tuo livello, con il tutor. Arrivi sapendo cosa dire, quindi parli davvero." },
  { when: "Venerdì", title: "Rivedi", tint: "coral" as Tint, photo: "dopo", alt: "Una persona registra sorridendo un messaggio vocale al telefono",
    body: "Il tuo riepilogo personale: cosa hai detto bene, le tue 3 correzioni e un piccolo compito. Lunedì esce il nuovo audio." },
];

const SESSION_FLOW = [
  { t: "00'", title: "Riscaldamento", body: "Ognuno dice la sua in una frase. Nessuna correzione: serve solo a sciogliersi." },
  { t: "10'", title: "A coppie", body: "Dibattito con posizioni assegnate: uno a favore dell'AI, uno contro. Poi ci si scambia." },
  { t: "25'", title: "Tutti insieme", body: "Discussione guidata. Regola: ognuno deve dissentire almeno una volta, con le frasi del kit." },
  { t: "45'", title: "Al lavoro", body: "Un collega vuole far scrivere all'AI il report per il cliente. Tu non sei d'accordo: 90 secondi a testa, e si riprova." },
  { t: "55'", title: "Correzioni", body: "Gli errori emersi oggi, e come li direbbe un madrelingua." },
];

const WHY_GROUP = [
  { title: "Lo tieni allenato", body: "L'inglese che non usi si arrugginisce. Qui hai un appuntamento fisso ogni settimana, un tema da preparare e un gruppo che ti aspetta: è più facile esserci che saltare." },
  { title: "Lo migliori", body: "Non si chiacchiera e basta. Arrivi preparato, provi, il tutor ti dà un commento preciso e riprovi subito. Con gli errori tipici di noi italiani, da “I'm agree” al tradurre parola per parola." },
  { title: "Lo condividi", body: "Ogni settimana persone diverse del tuo livello: professionisti curiosi come te, con lavori e idee diversi. Esci dalla zona di comfort, ascolti punti di vista nuovi e ti abitui a parlare con chiunque." },
];

const COMMUNITY = [
  { icon: "people" as const, title: "Gruppi che cambiano", body: "Ogni settimana compagni diversi, sempre del tuo livello: voci, accenti e idee nuove. E se un giorno non puoi, ti unisci a un altro orario." },
  { icon: "doc" as const, title: "La chat della community", body: "Per ritrovarsi tra una sessione e l'altra: un link, un dubbio, un vocale. In inglese, se vi va." },
  { icon: "globe" as const, title: "Open Talks, ogni mese", body: "Un incontro aperto con i membri di tutti i gruppi e chi vuole provare: facce nuove, temi nuovi." },
  { icon: "spark" as const, title: "Presto, anche dal vivo", body: "Aperitivi in inglese nelle città dove siamo in tanti." },
];

const FAQ = [
  { q: "Ho paura di fare brutta figura davanti agli altri.", a: "È normalissimo, ed è proprio il punto. Il gruppo è piccolo e tutti hanno il tuo livello: nessuno è lì per giudicarti. Arrivi preparato, si parte da esercizi semplici e si alza l'asticella un passo alla volta." },
  { q: "Che differenza c'è con un'app o con le lezioni di conversazione online?", a: "Un'app ti fa esercitare da solo; le lezioni di conversazione ti fanno chiacchierare su temi generici, con persone diverse ogni volta. Qui ogni settimana prepari un tema e lo alleni in un piccolo gruppo del tuo livello, con un tutor che ti corregge. Alla fine senti la differenza tra la tua prima e la tua ultima registrazione, e hai conosciuto tante persone nuove." },
  { q: "Conoscerò davvero le altre persone?", a: "Sì, tante, ed è il punto. I gruppi cambiano di settimana in settimana, quindi parli ogni volta con persone diverse; poi c'è la chat della community e gli Open Talks, dove ci si ritrova tutti. E presto aperitivi in inglese dal vivo." },
  { q: "Lo parlavo bene, ma ora l'ho perso un po'. Fa per me?", a: "Sì: tenere vivo l'inglese è uno dei motivi migliori per entrare. Con un'ora a settimana e un gruppo che ti aspetta, torna fluido in fretta e non si arrugginisce più." },
  { q: "Quanto tempo serve a settimana?", a: "Circa 30 minuti di preparazione, quando vuoi (audio, frasi, qualche esercizio, le domande), più l'ora dal vivo. Se hai tempo, una lettura breve e un esercizio di speaking: rispondi a voce a una domanda, riascoltati e confrontati con una risposta modello." },
  { q: "Si parla solo di lavoro?", a: "Il lavoro è il centro, ma si parla di tutta la vita professionale: carriera, soldi e costo della vita, tecnologia e AI, equilibrio, il mondo fuori dall'Italia. Temi che fanno discutere con curiosità, senza politica." },
  { q: "Da quale stagione parto?", a: "Dalla Stagione 1, l'unica già aperta. Poi prosegui con la 2 e la 3, che sono in preparazione." },
  { q: "E se salto una settimana?", a: "Hai comunque l'audio, il kit e le domande, e la settimana dopo entri in un gruppo come sempre. Se c'è posto, puoi recuperare la sessione con un altro gruppo." },
  { q: "Come vengono formati i gruppi?", a: "Per livello e per orario: da 3 a 5 persone dello stesso livello. I compagni cambiano di settimana in settimana, così ti abitui a voci, accenti e punti di vista sempre nuovi. Il percorso e i materiali restano gli stessi per tutti." },
  { q: "Che livello serve?", a: "Dal B1 in su: capisci l'inglese ma vuoi parlarlo di più, o tenerlo vivo. Per ora i gruppi sono B1 e B2; chi è C1–C2 entra in un gruppo B2 forte, e il gruppo avanzato arriva presto (con il test ti mettiamo in lista). Non è adatto a chi parte da zero, perché si parla dal primo minuto. Se non sai il tuo livello, fai il test sul sito (pagina /livello): 5 minuti, gratis." },
  { q: "Quando pago?", a: "Ora riservi solo il posto, senza pagare. Ti scriviamo con data, orario e prezzo definitivo: paghi solo dopo la conferma." },
];

// Open Talks are edited in the Studio; saving there refreshes this page right away.
export const revalidate = 300;

export default async function Landing() {
  const openTalks = await upcomingOpenTalks();
  const counts = await bookingCounts();
  // The hero books the first Open Talk with seats left (or the first one, for its waitlist).
  const talkOptions = openTalks.map((t) => openTalkBookable(t, counts[t.id] ?? 0));
  const heroTalk = talkOptions.find((b) => b.status !== "full") ?? talkOptions[0];
  const s1 = LAUNCH_SEASON;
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
            <p className="mt-7 max-w-lg text-[20px] font-semibold leading-snug md:text-[23px]">
              Il posto dove il tuo inglese resta vivo. E cresce, insieme a persone come te.
            </p>
            <p className="mt-3 max-w-lg text-[16px] leading-snug text-ink-2 md:text-[17px]">
              Non è un corso: è un club. Ogni settimana ti ritrovi online in un piccolo gruppo del tuo livello, con un tutor, e si parla di tutto: lavoro e carriera, ma anche soldi, tecnologia, benessere, viaggi e cultura. I gruppi cambiano: conosci persone nuove, ascolti punti di vista diversi e il tuo inglese si abitua a tutto.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {heroTalk
                ? <BookButton session={heroTalk} label={heroTalk.status === "full" ? "Open Talk: lista d'attesa" : "Prenota un'Open Talk gratuita"} className="btn btn-lime !px-6 !py-3.5 text-[15px]" />
                : <a href="#open-talks" className="btn btn-lime !px-6 !py-3.5 text-[15px]">Vieni a un&apos;Open Talk gratuita <span aria-hidden>→</span></a>}
              <BookButton session={bookable("trial-week")} label="Prova gratis una settimana" className="btn btn-ghost !px-6 !py-3.5 text-[15px]" />
            </div>
            <p className="mt-4 text-[14px] text-ink-2">{heroTalk ? <>Prossima Open Talk: <strong>{heroTalk.when}</strong>, online, {OPEN_TALK_SEATS} posti. </> : null}Vuoi già entrare nel club? <a href="#percorso" className="font-bold underline underline-offset-4">Ecco come funziona</a>.</p>
            <p className="mt-2 text-[14px] text-ink-2">Non sai il tuo livello? <a href="/livello" className="font-bold underline underline-offset-4">Fai il test di livello</a> · 5 minuti, gratis.</p>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] font-bold">
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.people}</span>Piccoli gruppi, max 5 persone</li>
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.clock}</span>Un&apos;ora a settimana, online</li>
              <li className="flex items-center gap-2"><span className="h-5 w-5 [&_svg]:h-5 [&_svg]:w-5">{Icon.bars}</span>Dal B1 in su</li>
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
              Oppure lo parlavi bene, all&apos;università, in Erasmus, in un lavoro all&apos;estero, e senza usarlo si sta arrugginendo. Non ti manca la grammatica: ti mancano un posto dove usarlo con costanza e delle persone con cui farlo.
            </p>
            <p className="mt-4 max-w-md text-[13px] text-muted">
              Anche nell&apos;EF English Proficiency Index 2026 il parlato resta la competenza più debole degli italiani.
            </p>
          </div>
          <div className="relative">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-8 top-6 h-auto w-28 sm:w-36 lg:-left-16 lg:w-44" />
            <div className="relative overflow-hidden rounded-[48px_120px_48px_120px]">
              <Image src="/brand/videocall.webp" alt="Tre persone sorridono in una videochiamata su un portatile" width={1400} height={933} className="h-auto w-full" sizes="(min-width: 1024px) 55vw, 100vw" />
            </div>
          </div>
        </section>

        {/* Why the group */}
        <section id="club" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-8 md:px-8">
          <div className="relative overflow-hidden rounded-[30px] bg-ink px-6 py-10 text-paper md:px-12 md:py-14">
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-4 -top-8 h-auto w-20 md:w-28" />
            <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-lime">Un club, non un corso</p>
            <h2 className="display max-w-2xl pr-16 text-[38px] leading-[1.02] text-paper md:text-[56px]">Not a class. <em className="text-lime">A club.</em></h2>
            <p className="mt-4 max-w-xl text-[17px] font-semibold text-paper md:text-[19px]">Non ti insegniamo l&apos;inglese da zero. Ti diamo un posto e delle persone con cui usarlo, ogni settimana.</p>
            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {WHY_GROUP.map((w, i) => (
                <div key={w.title} className="border-t border-paper/20 pt-5">
                  <p className="display mb-3 text-[15px] text-lime">0{i + 1}</p>
                  <h3 className="display mb-2 text-[24px] leading-[1.1] text-paper">{w.title}</h3>
                  <p className="text-[14.5px] leading-relaxed text-paper/80">{w.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-col gap-4 border-t border-paper/20 pt-8 md:flex-row md:items-center md:justify-between">
              <p className="max-w-xl border-l-[3px] border-lime pl-4 text-[14.5px] leading-relaxed text-paper/85">
                L&apos;AI può spiegarti la grammatica e farti esercitare da solo. Un gruppo di persone vere con cui confrontarti, sentirti a tuo agio e crescere insieme, no.
              </p>
              <p className="display shrink-0 text-[22px] text-lime">Mistakes welcome here.</p>
            </div>
          </div>
        </section>

        {/* The community */}
        <section id="community" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 md:px-8">
          <div className="grid gap-2 rounded-[30px] bg-[#eefadd] p-3 lg:grid-cols-[0.9fr_1.2fr]">
            <div className="relative">
              <Photo slug="networking" alt="Tre persone ridono e chiacchierano con un caffè in mano" tint="lime" position="50% 30%" className="h-[320px] w-full rounded-[22px_90px_22px_90px] md:h-[420px] lg:h-full lg:min-h-[480px]" sizes="(min-width: 1024px) 40vw, 100vw" />
              <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 hidden h-auto w-20 drop-shadow-[0_8px_14px_rgba(24,60,54,0.2)] lg:block" />
            </div>
            <div className="p-5 md:p-9">
              <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-2">La community</p>
              <h2 className="display text-[40px] leading-[1.02] md:text-[54px]">Find your <Underlined>people.</Underlined></h2>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-2">
                Il bello del club sono le persone. Professionisti tra i 25 e i 45 anni, con il tuo livello e la tua voglia di confrontarti: lavori diversi, idee diverse, la stessa voglia di parlarne in inglese. Ogni settimana incontri qualcuno di nuovo e ritrovi qualche volto conosciuto: così parlare inglese con chiunque diventa normale.
              </p>
              <ul className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {COMMUNITY.map((c) => (
                  <li key={c.title} className="flex gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink [&_svg]:h-5 [&_svg]:w-5">{Icon[c.icon]}</span>
                    <span>
                      <span className="block text-[15px] font-extrabold leading-snug">{c.title}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-relaxed text-ink-2">{c.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Who it's for */}
        <section id="per-chi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 md:px-8">
          <h2 className="display mb-3 text-[40px] md:text-[52px]">È per te se…</h2>
          <p className="mb-8 max-w-xl text-[16px] text-ink-2">Professionisti tra i 25 e i 45 anni, con un inglese intermedio (B1–B2) che vogliono parlarlo di più, o tenerlo vivo.</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map((a) => (
              <div key={a.title} className={`relative overflow-hidden rounded-[22px] p-6 ${TINT[a.tint].card}`}>
                <Image src={TINT[a.tint].comma} alt="" width={500} height={670} aria-hidden className="pointer-events-none absolute -right-3 -top-4 h-auto w-16 opacity-90" />
                <h3 className="display mb-3 max-w-[85%] text-[25px] leading-[1.05]">{a.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-ink-2">{a.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13.5px] text-muted">Non è adatto a chi parte da zero (A1–A2): nelle sessioni si parla dal primo minuto.</p>
        </section>

        {/* How it works: the week */}
        <section id="come-funziona" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">Come funziona</p>
              <h2 className="display text-[40px] md:text-[56px]">One week, <Underlined>four steps.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">
              Ogni settimana ha un tema di lavoro e una mossa di conversazione da allenare, come dare un&apos;opinione o non essere d&apos;accordo con garbo. Si arriva preparati, quindi si parla.
            </p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WEEK.map((w, i) => (
              <li key={w.title} className="flex flex-col rounded-[28px] border border-line bg-card p-3">
                {w.photo === "videocall" ? (
                  <div className={`relative aspect-[5/4] w-full overflow-hidden ${FRAME}`}>
                    <Image src="/brand/videocall.webp" alt={w.alt} fill className="object-cover" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                ) : w.photo ? (
                  <Photo slug={w.photo} alt={w.alt} tint={w.tint} className={`aspect-[5/4] w-full ${FRAME}`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                ) : (
                  <div className={`flex aspect-[5/4] w-full flex-col justify-center gap-2 bg-[#eefadd] p-5 ${FRAME}`} aria-label="Esempio di frasi del kit">
                    {SAMPLE_WEEK.kit.phrases.slice(0, 4).map((p, pi) => (
                      <span key={p.en} className={`display self-start rounded-full bg-white px-3 py-1.5 text-[14px] leading-none shadow-[0_6px_14px_-10px_rgba(24,60,54,0.5)] ${pi % 2 ? "ml-6" : ""}`}>{p.en}</span>
                    ))}
                  </div>
                )}
                <div className="px-3 pb-3 pt-5">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">{i + 1} · {w.when}</p>
                  <h3 className="display mb-2 mt-1 text-[26px]">{w.title}</h3>
                  <p className="text-[14px] leading-relaxed text-ink-2">{w.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-col gap-3 rounded-[22px] bg-[#efecff] px-6 py-5 md:flex-row md:items-center md:gap-8">
            <p className="display shrink-0 text-[28px] leading-none">≈ 30 min</p>
            <p className="text-[14.5px] leading-relaxed text-ink-2">
              <strong className="text-ink">di preparazione a settimana</strong>, più l&apos;ora dal vivo. Se hai tempo, due extra facoltativi: una lettura breve sul tema, scritta per il tuo livello, e un vocale di 60 secondi da mandare al tutor.
            </p>
          </div>

          {/* One hour, minute by minute */}
          <div className="mt-16">
            <p className="mb-2 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">Un esempio: Stagione 1, settimana 3 · “Is AI making us lazy at work?”</p>
            <h3 className="display mb-8 text-[32px] leading-[1.05] md:text-[40px]">L&apos;ora di giovedì, minuto per minuto.</h3>
            <ol className="grid gap-0 border-t-2 border-ink lg:grid-cols-5">
              {SESSION_FLOW.map((f, i) => (
                <li key={f.t} className={`flex gap-5 border-b border-line py-5 lg:block lg:border-b-0 lg:px-5 lg:first:pl-0 ${i < SESSION_FLOW.length - 1 ? "lg:border-r" : ""}`}>
                  <span className={`display inline-grid h-12 min-w-[64px] shrink-0 place-items-center rounded-[12px_24px_12px_24px] text-[22px] leading-none lg:mb-4 ${i === 3 ? "bg-lime" : "bg-[#efecff]"}`}>{f.t}</span>
                  <div>
                    <p className="mb-1 text-[16px] font-extrabold">{f.title}</p>
                    <p className="text-[13.5px] leading-relaxed text-ink-2">{f.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Example materials */}
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <article className="rounded-[22px] border border-line bg-card p-6">
              <p className="mb-2"><span className="rounded-full bg-lilac px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Il kit della settimana 3</span></p>
              <h3 className="display mb-4 text-[24px]">Non essere d&apos;accordo, con garbo</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Frasi</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {SAMPLE_WEEK.kit.phrases.slice(0, 5).map((p) => <li key={p.en} className="flex gap-2"><Dot />{p.en}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Errori da italiani</p>
                  <ul className="space-y-1.5 text-[13px] text-ink-2">
                    {SAMPLE_WEEK.kit.mistakes.slice(0, 3).map((m) => <li key={m.wrong} className="flex gap-2"><Dot className="bg-coral" /><span><span className="line-through opacity-60">{m.wrong}</span> → {m.right}</span></li>)}
                  </ul>
                </div>
              </div>
            </article>
            <article className="rounded-[22px] border border-line bg-card p-6">
              <p className="mb-2"><span className="rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">Il riepilogo di venerdì</span></p>
              <h3 className="display mb-4 text-[24px]">Your feedback, Giulia</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Cosa hai fatto bene</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["Hai dissentito con il tuo capo senza irrigidirti.", "Ottimo esempio sul report del cliente.", "“I see your point, but…” usato in modo naturale."].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">Da sistemare</p>
                  <ul className="space-y-1 text-[13px] text-ink-2">
                    {["“I'm agree” → I agree", "“at 100%” → completely", "Compito: un vocale di 60 secondi con due frasi del kit"].map((v) => <li key={v} className="flex gap-2"><Dot className="bg-coral" />{v}</li>)}
                  </ul>
                </div>
              </div>
            </article>
          </div>
          <p className="mt-5 text-[14px]">
            <a href="/prova?livello=B1" className="font-bold link-lime">Guarda la pagina di una settimana vera →</a>
          </p>
        </section>

        {/* What we talk about */}
        <section id="temi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">Di cosa si parla</p>
              <h2 className="display text-[40px] md:text-[56px]">Work, and <Underlined>everything around it.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">
              Il lavoro è il punto di partenza, non il confine. Si parla di quello che riempie le giornate di chi lavora: soldi, tecnologia, benessere, viaggi, cultura. Domande vere, che fanno venire voglia di dire la tua. Senza politica e senza schieramenti.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TERRITORY_TILES.map((t) => (
              <li key={t.name} className={`rounded-[22px] p-6 ${TINT[t.tint].card}`}>
                <h3 className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-2">{t.name}</h3>
                <p className="display mb-4 text-[24px] leading-[1.1]">&ldquo;{t.ask}&rdquo;</p>
                <ul className="space-y-1 border-t border-ink/10 pt-3 text-[13.5px] italic text-ink-2">
                  {t.topics.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* The path: seasons */}
        <section id="percorso" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">Il percorso del club</p>
              <h2 className="display text-[40px] md:text-[56px]">Three seasons. <Underlined>One you.</Underlined></h2>
            </div>
            <p className="max-w-md text-[16px] text-ink-2">
              Tre stagioni da 8 settimane, circa sei mesi. Le stagioni si seguono una dopo l&apos;altra. Ogni settimana alleni una mossa di conversazione; nella prima e nell&apos;ultima registri la stessa prova, così senti quanto sei cambiato.
            </p>
          </div>

          <article className={`grid gap-2 rounded-[30px] p-3 lg:grid-cols-[0.9fr_1.3fr] ${TINT[s1.tint].card}`}>
            <div className="relative">
              <Photo slug={s1.slug} alt="Una donna sorride mentre parla in videochiamata" tint={s1.tint} position="50% 25%" className="h-[300px] w-full rounded-[22px_90px_22px_90px] md:h-[380px] lg:h-full lg:min-h-[560px]" sizes="(min-width: 1024px) 40vw, 100vw" />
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
                      <span className="mt-0.5 block text-[11px] font-bold uppercase tracking-[0.06em] text-ink/50">{w.territory}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <p><span className="display text-[30px]">€{SUBSCRIPTION_EUR}</span> <span className="text-[14px] font-bold">/ mese</span> <span className="text-[12px] text-muted">indicativi</span></p>
                <BookButton session={bookable("season-s1")} label="Entra nel club" />
              </div>
            </div>
          </article>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {SEASONS.slice(1).map((s, i) => (
              <article key={s.id} className={`flex flex-col gap-4 rounded-[28px] p-3 sm:flex-row ${TINT[s.tint].card}`}>
                <Photo slug={s.slug} alt="" tint={s.tint} className={`aspect-[4/3] w-full shrink-0 sm:aspect-auto sm:w-[38%] ${FRAME}`} sizes="(min-width: 768px) 20vw, 100vw" />
                <div className="flex flex-1 flex-col p-3">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-2">Stagione {i + 2} · in preparazione</p>
                  <h3 className="display mt-1 text-[28px] leading-[1.05]">{s.title}</h3>
                  <p className="text-[14px] font-bold text-ink-2">{s.it}</p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">{s.weeks.map((w) => w.move).join(" · ")}</p>
                  <div className="mt-auto pt-5">
                    <BookButton session={bookable(`season-${s.id}`)} label="Avvisami" className="btn btn-ghost" />
                  </div>
                </div>
              </article>
            ))}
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
              <span className="mb-4 inline-block rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Gratis · {OPEN_TALK_SEATS} posti a serata</span>
              <h2 className="display mb-3 text-[40px] md:text-[52px]">Try it first.</h2>
              <p className="mb-4 text-[16px] leading-relaxed text-ink-2">
                Gli <strong>Open Talks</strong> sono serate gratuite della community: massimo {OPEN_TALK_SEATS} persone, un tutor, un&apos;ora di conversazione su un tema che fa discutere. Il modo più semplice per capire se il club fa per te. Quando una serata si riempie, ne apriamo un&apos;altra.
              </p>
              <ul className="divide-y divide-ink/10 rounded-[20px] bg-white/80">
                {openTalks.map((t) => { const b = openTalkBookable(t, counts[t.id] ?? 0); return (
                  <li key={t.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="mb-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink/60">{t.when} · {t.stream}{b.status === "last" ? " · ultimi posti" : b.status === "full" ? " · completa" : ""}</p>
                      <p className="display text-[20px] leading-tight">{t.title}</p>
                      <p className="text-[13px] text-ink-2">{t.it}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                      <BookButton session={b} label={b.status === "full" ? "Lista d'attesa" : "Prenota, è gratis"} className={b.status === "full" ? "btn btn-ghost" : "btn btn-primary"} />
                      <a href={`/open-talk/${t.id}`} className="text-[12.5px] font-bold underline underline-offset-4">Come prepararti</a>
                    </div>
                  </li>
                ); })}
              </ul>
              <p className="mt-3 text-[12px] text-muted">Online · 60 minuti con un tutor · gratis, dal B1 in su. Ti mandiamo il link il giorno prima.</p>
            </div>
          </div>
        </section>

        {/* Tutors */}
        <section className="mx-auto max-w-6xl px-5 py-6 md:px-8">
          <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-[#efecff] px-6 py-4 lg:flex-nowrap lg:rounded-full">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-ink [&_svg]:h-6 [&_svg]:w-6">{Icon.people}</span>
            <h2 className="display whitespace-nowrap text-[26px]">Meet your tutors.</h2>
            <span aria-hidden className="hidden h-6 w-px bg-line-2 sm:block" />
            <p className="text-[14px] text-ink-2">Tutor madrelingua o bilingui, abituati a lavorare con professionisti. Seguono tutti la stessa guida settimanale, così il metodo non cambia. Li presenteremo prima dell&apos;avvio.</p>
          </div>
        </section>

        {/* Prices + FAQ */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 md:px-8">
          <h2 className="display mb-8 text-[40px] md:text-[52px]">Formati, prezzi e <Underlined>domande.</Underlined></h2>
          <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.4fr]">
            <div className="grid gap-4">
              <div className="relative overflow-hidden rounded-[22px] bg-[#eefadd] p-6">
                <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -bottom-10 -right-5 h-auto w-16" />
                <span className="relative rounded-full bg-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Il club</span>
                <p className="relative mt-4"><span className="display text-[56px] leading-none">€{SUBSCRIPTION_EUR}</span> <span className="text-[15px] font-bold">/ mese</span></p>
                <ul className="relative mt-3 space-y-1 text-[13.5px] text-ink-2">
                  {["4 sessioni dal vivo in piccoli gruppi del tuo livello", "Ogni settimana: audio, kit, esercizi e lettura", "Il tuo riepilogo personale dopo ogni sessione", "Open Talks e community inclusi: chat e incontri mensili"].map((v) => <li key={v} className="flex gap-2"><Dot />{v}</li>)}
                </ul>
                <p className="relative mt-3 text-[12.5px] text-ink-2">Una stagione dura 2 mesi.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="relative overflow-hidden rounded-[22px] bg-[#ffe9e4] p-6">
                  <span className="rounded-full bg-coral px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]">Open Talk</span>
                  <p className="mt-4"><span className="display text-[40px] leading-none">Gratis</span></p>
                  <p className="mt-2 text-[13px] text-ink-2">Aperta a tutti dal B1, {OPEN_TALK_SEATS} posti a serata.</p>
                </div>
                <div className="flex flex-col rounded-[22px] border border-line bg-card p-6">
                  <span className="self-start rounded-full bg-paper-2 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted">In arrivo</span>
                  <p className="display mt-4 text-[22px] leading-tight">Sprint di 2 settimane</p>
                  <p className="mt-1 mb-4 text-[13px] text-ink-2">Per un colloquio o una presentazione vicina.</p>
                  <div className="mt-auto"><BookButton session={bookable("sprint")} label="Avvisami" className="btn btn-ghost" /></div>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-[22px] bg-[#efecff] p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[14px]"><strong>Per aziende:</strong> il club per il tuo team, con temi del vostro settore.</p>
                <BookButton session={bookable("company")} label="Scrivici" className="btn btn-ghost shrink-0" />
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
            <a href="#percorso" className="btn btn-lime relative z-10 !px-6 !py-3.5 text-[15px] md:mr-20">Entra nel club <span aria-hidden>→</span></a>
            <Image src="/brand/comma-lime.png" alt="" width={500} height={670} aria-hidden className="absolute -right-3 -top-8 hidden h-auto w-24 md:block" />
          </div>
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-6xl px-5 py-8 md:px-8">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] bg-[#efecff] px-8 py-8 md:flex-row md:items-center md:justify-between md:px-12">
            <Image src="/brand/comma-coral.png" alt="" width={500} height={670} aria-hidden className="absolute -left-6 -top-8 hidden h-auto w-20 opacity-90 md:block" />
            <div className="relative md:pl-10">
              <h2 className="display text-[30px]">The English Brief</h2>
              <p className="text-[14px] text-ink-2">Ogni settimana: le frasi utili per una situazione di lavoro, un tema da discutere e le date delle prossime partenze.</p>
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
          <a href="#percorso" className="hover:link-lime">Il percorso</a>
          <a href="#faq" className="hover:link-lime">Prezzi</a>
        </nav>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted">
          <a href="/area" className="hover:text-ink">Area iscritti</a>
          <a href="mailto:englishtalksgroup@gmail.com" className="hover:text-ink">englishtalksgroup@gmail.com</a>
          <a href="/privacy" className="hover:text-ink">Privacy</a>
          <span>© {new Date().getFullYear()} English Talks</span>
        </div>
      </footer>
    </div>
  );
}
