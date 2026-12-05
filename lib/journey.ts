// The customer journey: every step, what reaches the customer, and the messages to send by hand.
// Mirrors the project document "Percorso del cliente". Copy rule: never "imparare/impari", never "insegnare".

export type StepStatus = "auto" | "manual" | "missing";

export interface JourneyStep {
  id: string;
  title: string;
  what: string; // what the customer sees or receives
  where: string;
  when: string;
  status: StepStatus;
  message?: MessageId;
  link?: { href: string; label: string }; // where in the Studio or on the site
}

export interface JourneyPhase {
  id: string;
  title: string;
  steps: JourneyStep[];
}

export const STATUS_LABEL: Record<StepStatus, string> = {
  auto: "Automatico",
  manual: "Da inviare a mano",
  missing: "Non esiste ancora",
};

export const JOURNEY: JourneyPhase[] = [
  {
    id: "scoperta",
    title: "Scoperta e primo contatto",
    steps: [
      { id: "social", title: "Contenuti social", what: "Caroselli e reel", where: "Instagram e LinkedIn", when: "Ogni giorno", status: "manual", link: { href: "/studio/social/tutti", label: "Tutti i post" } },
      { id: "sito", title: "Sito", what: "La landing", where: "Il sito", when: "Quando vuole", status: "auto", link: { href: "/", label: "Apri il sito" } },
      { id: "test", title: "Test di livello", what: "16 domande + 2 di autovalutazione, risultato B1 o B2", where: "/livello", when: "Dal sito", status: "auto", link: { href: "/livello", label: "Apri il test" } },
    ],
  },
  {
    id: "open-talk",
    title: "Open Talk (gratuita)",
    steps: [
      { id: "prenota", title: "Prenotazione", what: "Modulo e messaggio «Il tuo posto è riservato. È gratis…» (oltre 7 prenotazioni: lista d'attesa)", where: "Sito → arriva in Richieste", when: "Subito", status: "auto", link: { href: "/studio/richieste", label: "Richieste" } },
      { id: "conferma", title: "Conferma", what: "Conferma e pagina di preparazione", where: "Email o WhatsApp (da decidere)", when: "Entro 48 ore", status: "manual", message: "conferma" },
      { id: "promemoria", title: "Promemoria e link della call", what: "Data, ora, link", where: "Email o WhatsApp", when: "Il giorno prima", status: "manual", message: "promemoria" },
      { id: "serata", title: "La serata", what: "60 minuti con il tutor", where: "Zoom o Meet", when: "La data dell'Open Talk", status: "manual", link: { href: "/studio/open-talk", label: "Scaletta del tutor" } },
      { id: "dopo", title: "Dopo la serata", what: "Grazie, offerta Gruppo fondatori €39 (qui si vede chi paga), sondaggio", where: "Email o WhatsApp", when: "Entro 2 ore (piano, sez. 6)", status: "manual", message: "dopo" },
      { id: "forse", title: "Chi ha detto «forse»", what: "Messaggio personale", where: "Email o WhatsApp", when: "Entro 48 ore (piano, sez. 6)", status: "manual", message: "forse" },
    ],
  },
  {
    id: "club",
    title: "Club (Gruppo fondatori, €39 al mese)",
    steps: [
      { id: "pagamento", title: "Pagamento", what: "Link di pagamento €39", where: "Da decidere", when: "Entro il 10 gennaio", status: "missing" },
      { id: "benvenuto", title: "Benvenuto", what: "Livello, orario, tutor, link fisso della call, come funziona", where: "Email o WhatsApp", when: "Dopo il pagamento", status: "manual", message: "benvenuto" },
      { id: "lunedi", title: "Lunedì", what: "Link alla pagina della settimana: audio, kit, esercizi, domande, Parla tu", where: "/settimana/… (solo lezioni riviste)", when: "Ogni lunedì", status: "manual", message: "lunedi", link: { href: "/studio/percorsi", label: "Lezioni" } },
      { id: "giovedi", title: "Promemoria e sessione", what: "Link della call, 60 minuti in un piccolo gruppo del suo livello", where: "Zoom o Meet", when: "Giorno della sessione", status: "manual", message: "sessione" },
      { id: "venerdi", title: "Riepilogo personale", what: "Cosa ha detto bene, 3 correzioni, un compito", where: "Email o WhatsApp", when: "Venerdì", status: "manual", link: { href: "/studio/percorsi", label: "Dentro la lezione → Riepiloghi" } },
      { id: "rinnovo", title: "Rinnovo", what: "Pagamento del mese successivo", where: "Da decidere", when: "Ogni 4 settimane", status: "missing" },
    ],
  },
];

export const DECISIONS = [
  "Canale verso il cliente: email, WhatsApp o tutti e due",
  "Chi invia ogni messaggio",
  "Pagamento: Stripe Payment Links (come prevede il piano) o altro",
  "Pagina della settimana: aperta a chi ha il link o privata per i membri",
  "Zoom o Google Meet",
  "Seconda Open Talk: 14 gennaio (nel codice) o 7 gennaio (proposta del piano)",
];

export type MessageId = "conferma" | "promemoria" | "dopo" | "forse" | "benvenuto" | "lunedi" | "sessione";

export interface MessageContext {
  name?: string;
  firma?: string;
  talkTitle?: string;
  talkWhen?: string;
  prepUrl?: string;
  callUrl?: string;
  paymentUrl?: string;
}

const or = (v: string | undefined, placeholder: string) => (v && v.trim() ? v.trim() : `[${placeholder}]`);

export const MESSAGES: { id: MessageId; title: string; text: (c: MessageContext) => string }[] = [
  {
    id: "conferma",
    title: "Conferma della prenotazione",
    text: (c) => `Ciao ${or(c.name, "Nome")}, il tuo posto per l'Open Talk di ${or(c.talkWhen, "giorno e ora")} è riservato.
Tema della serata: "${or(c.talkTitle, "titolo")}". È gratis: siamo al massimo 5, con un tutor.
Il giorno prima ti mando il link della call.
Se vuoi arrivare pronto, qui ci sono le frasi e le domande della serata: ${or(c.prepUrl, "link alla pagina di preparazione")}
A presto, ${or(c.firma, "firma")} – English Talks`,
  },
  {
    id: "promemoria",
    title: "Promemoria e link (il giorno prima)",
    text: (c) => `Ciao ${or(c.name, "Nome")}, ci vediamo domani: ${or(c.talkWhen, "giorno e ora")}.
Link: ${or(c.callUrl, "link della call")}
Entra 2 minuti prima, con il microfono e, se vuoi, la videocamera.
Le domande della serata sono qui: ${or(c.prepUrl, "link alla pagina di preparazione")}`,
  },
  {
    id: "dopo",
    title: "Dopo l'Open Talk (entro 2 ore)",
    text: (c) => `Grazie per stasera, ${or(c.name, "Nome")}.
Se ti è piaciuto parlare così, ogni settimana, con un piccolo gruppo fisso del tuo livello, sempre le stesse persone: il Club parte nella settimana dell'11 gennaio.
Gruppo fondatori: €39 al mese, un'ora a settimana con un tutor, audio e kit ogni lunedì. Se dopo la prima sessione non ti convince, ti rimborsiamo.
Posti fino al 10 gennaio: [link di pagamento €39]
Tre domande veloci per migliorare le serate: [link al sondaggio]`,
  },
  {
    id: "forse",
    title: "A chi ha detto «forse»",
    text: (c) => `Ciao ${or(c.name, "Nome")}, sono ${or(c.firma, "firma")} di English Talks. Hai scritto che il Club ti interessa ma non sei sicuro/a: cosa ti farebbe decidere? Orario, prezzo, livello del gruppo? Dimmelo e vediamo se si può fare.`,
  },
  {
    id: "benvenuto",
    title: "Benvenuto nel Club",
    text: (c) => `Benvenuto/a nel Gruppo fondatori, ${or(c.name, "Nome")}.
Il tuo orario: [livello], ogni [giorno] alle [ora], con [tutor]. Il gruppo resta lo stesso per tutta la stagione: settimana dopo settimana vi conoscete e parlare diventa più facile.
Come funziona: il lunedì ti arriva la settimana (audio, frasi, esercizi, domande), ti prepari in circa 30 minuti, il [giorno] parliamo insieme per un'ora, il venerdì ricevi il tuo riepilogo.
Link della call (sempre lo stesso): [link]`,
  },
  {
    id: "lunedi",
    title: "Il messaggio del lunedì",
    text: (c) => `Ciao ${or(c.name, "Nome")}, ecco la settimana [N]: "[tema]".
[link alla pagina della settimana]
Ascolta l'audio, prova "Parla tu" e pensa alle 3 domande. Ci vediamo [giorno] alle [ora].`,
  },
  {
    id: "sessione",
    title: "Promemoria del giorno della sessione",
    text: () => `Oggi alle [ora], stesso link: [link]. Porta la tua risposta alla domanda 1.`,
  },
];
