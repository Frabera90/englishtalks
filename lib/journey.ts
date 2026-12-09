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

// Offer of 9 Dec 2026: first session free, then 4 weeks for €39 (founders' offer, same evening, same people) or €15 single; "porta un amico".
export const JOURNEY: JourneyPhase[] = [
  {
    id: "scoperta",
    title: "Scoperta e primo contatto",
    steps: [
      { id: "social", title: "Contenuti social", what: "Caroselli e reel; la chiusura dice «La prima sessione è gratis»", where: "Instagram e LinkedIn", when: "Ogni giorno", status: "manual", link: { href: "/studio/social/tutti", label: "Tutti i post" } },
      { id: "sito", title: "Sito", what: "La landing: i prossimi temi e «Prenota la prima sessione, è gratis»", where: "Il sito", when: "Quando vuole", status: "auto", link: { href: "/", label: "Apri il sito" } },
      { id: "test", title: "Test di livello", what: "12 domande in 3 minuti, con ascolto; risultato A2, B1, B2 o C1+ e invito alla prima sessione gratis", where: "/livello", when: "Dal sito", status: "auto", link: { href: "/livello", label: "Apri il test" } },
    ],
  },
  {
    id: "prima",
    title: "La prima sessione (gratis)",
    steps: [
      { id: "prenota", title: "Prenotazione", what: "Sceglie un tema; email automatica «Il tuo posto è riservato» (prima sessione gratis, «porta un amico»); avviso al team", where: "Sito → arriva in Richieste", when: "Subito", status: "auto", link: { href: "/studio/richieste", label: "Richieste" } },
      { id: "conferma", title: "Conferma e materiale", what: "Giorno, orario, link della call e il materiale della settimana: audio, frasi, domande e la missione da raccontare al gruppo", where: "Email o WhatsApp", when: "Entro 48 ore", status: "manual", message: "conferma" },
      { id: "promemoria", title: "Promemoria", what: "Ora e link della call", where: "Email o WhatsApp", when: "Il giorno della sessione", status: "manual", message: "promemoria" },
      { id: "sessione", title: "La sessione", what: "60 minuti online con il tutor, in un piccolo gruppo del suo livello", where: "Zoom", when: "Il giorno scelto", status: "manual" },
      { id: "dopo", title: "Dopo la sessione", what: "Grazie, offerta fondatori (4 settimane a €39, stessa sera), porta un amico, tre domande di feedback", where: "Email o WhatsApp", when: "Entro 2 ore", status: "manual", message: "dopo" },
      { id: "forse", title: "Chi non ha prenotato la seconda", what: "Messaggio personale: cosa lo farebbe tornare?", where: "Email o WhatsApp", when: "Dopo 48 ore", status: "manual", message: "forse" },
    ],
  },
  {
    id: "seguenti",
    title: "Le sessioni successive (4 settimane a €39, oppure €15 a sessione)",
    steps: [
      { id: "pagamento", title: "Pagamento", what: "Link di pagamento (€39 per 4 settimane o €15 singola), dopo la conferma della serata", where: "Da decidere (es. Stripe)", when: "Prima di ogni sessione", status: "missing" },
      { id: "materiale", title: "Materiale della settimana", what: "Audio, frasi, domande e missione del tema scelto", where: "Email o WhatsApp", when: "Qualche giorno prima", status: "manual", message: "materiale" },
      { id: "giorno", title: "Promemoria e sessione", what: "Link della call, 60 minuti", where: "Zoom", when: "Il giorno della sessione", status: "manual", message: "promemoria" },
      { id: "riepilogo", title: "Riepilogo personale", what: "Cosa ha detto bene, 3 correzioni, il tema della settimana dopo", where: "Email o WhatsApp", when: "Il giorno dopo", status: "manual", message: "riepilogo" },
    ],
  },
];

export const DECISIONS = [
  "Canale verso il cliente: email, WhatsApp o tutti e due",
  "Chi invia ogni messaggio",
  "Pagamento (€39 per 4 settimane, €15 singola): Stripe Payment Links o altro",
  "La sera fissa di ogni livello (stessa sera e stessa ora ogni settimana) e il gruppo WhatsApp di ogni serata",
  "Dove sta il materiale della settimana: pagina /settimana o PDF",
];

export type MessageId = "conferma" | "promemoria" | "dopo" | "forse" | "materiale" | "riepilogo";

export interface MessageContext {
  name?: string;
  firma?: string;
  topic?: string; // the week's theme
  when?: string; // day and time, written mid-sentence ("martedì 12 gennaio alle 19")
  callUrl?: string;
  materialUrl?: string;
  paymentUrl?: string;
}

const or = (v: string | undefined, placeholder: string) => (v && v.trim() ? v.trim() : `[${placeholder}]`);

export const MESSAGES: { id: MessageId; title: string; text: (c: MessageContext) => string }[] = [
  {
    id: "conferma",
    title: "Conferma e materiale (prima sessione)",
    text: (c) => `Ciao ${or(c.name, "Nome")}, il tuo posto è confermato: "${or(c.topic, "tema")}", ${or(c.when, "giorno e ora")}, online, 60 minuti.
È la tua prima sessione, quindi è gratis. Sarete in un piccolo gruppo del tuo livello, con un tutor.
Per arrivare pronto (circa 30 minuti, quando vuoi): audio, frasi da usare, domande della serata e una piccola missione da raccontare al gruppo.
${or(c.materialUrl, "link al materiale")}
Link della call: ${or(c.callUrl, "link della call")}
A presto, ${or(c.firma, "firma")} – English Talks`,
  },
  {
    id: "promemoria",
    title: "Promemoria (il giorno della sessione)",
    text: (c) => `Ciao ${or(c.name, "Nome")}, ci vediamo oggi: ${or(c.when, "ora")}.
Link: ${or(c.callUrl, "link della call")}
Entra 2 minuti prima, con microfono e, se vuoi, videocamera. Porta la tua missione!`,
  },
  {
    id: "dopo",
    title: "Dopo la prima sessione (entro 2 ore)",
    text: (c) => `Grazie per stasera, ${or(c.name, "Nome")}.
Se ti è piaciuto: il gruppo si ritrova ogni settimana la stessa sera, alla stessa ora, con un tema nuovo.
Offerta fondatori: 4 settimane di fila a €39 (invece di €60), così stai con lo stesso gruppo. Oppure una sessione singola a €15.
E se porti un amico, la vostra prossima sessione è gratis per tutti e due.
I prossimi temi: [link alla pagina dei temi]
Tre domande veloci per migliorare le sessioni: [link al sondaggio]`,
  },
  {
    id: "forse",
    title: "A chi non ha prenotato la seconda",
    text: (c) => `Ciao ${or(c.name, "Nome")}, sono ${or(c.firma, "firma")} di English Talks. Com'è andata la prima sessione? Se non hai ancora prenotato la prossima, cosa ti farebbe tornare: il tema, l'orario, il gruppo? Dimmelo e vediamo se si può fare.`,
  },
  {
    id: "materiale",
    title: "Materiale della settimana (sessioni successive)",
    text: (c) => `Ciao ${or(c.name, "Nome")}, ecco il materiale per "${or(c.topic, "tema")}", ${or(c.when, "giorno e ora")}:
${or(c.materialUrl, "link al materiale")}
Ascolta l'audio, prepara le frasi e fai la missione: la racconti al gruppo.
Per confermare il posto: ${or(c.paymentUrl, "link di pagamento")} (€39 per 4 settimane, oppure €15 per questa sola sessione).`,
  },
  {
    id: "riepilogo",
    title: "Riepilogo personale (il giorno dopo)",
    text: (c) => `Ciao ${or(c.name, "Nome")}, ecco il tuo riepilogo di ieri.
Cosa hai detto bene: [una cosa concreta]
Tre correzioni: [1] · [2] · [3]
La prossima settimana si parla di [tema]: ti va di esserci?`,
  },
];
