import type { WeekPack } from "@/lib/types";

// The emails a participant receives in a club week, built from the lesson.
// Sent by hand for now (mailto: opens Mail with everything filled in); later the same texts feed the automation.

export type EmailContext = {
  name?: string;
  day?: string;   // e.g. "giovedì"
  time?: string;  // e.g. "19:00"
  callUrl?: string;
  firma?: string;
  weekUrl: string;
};

export type Email = { id: "lunedi" | "giovedi" | "venerdi"; when: string; subject: string; body: string };

const or = (v: string | undefined, placeholder: string) => (v && v.trim() ? v.trim() : `[${placeholder}]`);

export function weekEmails(pack: WeekPack, info: { week: number; topic: string; move: string }, c: EmailContext): Email[] {
  const name = or(c.name, "Nome");
  const day = or(c.day, "giorno");
  const time = or(c.time, "ora");
  const firma = or(c.firma, "firma");
  const questions = pack.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  const phrases = pack.kit.phrases.slice(0, 3).map((p) => `- ${p.en} (${p.it})`).join("\n");
  return [
    {
      id: "lunedi",
      when: "Lunedì mattina",
      subject: `Settimana ${info.week}: ${info.topic} · English Talks`,
      body: `Ciao ${name},
ecco la tua settimana di English Talks: "${info.topic}".
La mossa da allenare: ${info.move.toLowerCase()}.

Apri la settimana qui:
${c.weekUrl}

Cosa fare (circa 30 minuti in tutto):
1. Ascolta il dialogo tra ${pack.episode.hostName} e ${pack.episode.guestName}. Se non conosci una parola, toccala: compare la traduzione.
2. Ripassa le frasi e fai gli esercizi.
3. Prova "Parla tu": bastano 2 minuti al giorno.

Le frasi da portare giovedì:
${phrases}

Le domande di cui parleremo:
${questions}

Ci vediamo ${day} alle ${time}.
${firma} · English Talks`,
    },
    {
      id: "giovedi",
      when: `Il giorno della sessione, 2 ore prima`,
      subject: `Oggi alle ${time}: ci vediamo su English Talks`,
      body: `Ciao ${name},
oggi alle ${time} parliamo di "${info.topic}", in un piccolo gruppo del tuo livello.

Link della call: ${or(c.callUrl, "link della call")}
Entra 2 minuti prima, con il microfono.

Porta la tua risposta alla prima domanda:
${pack.questions[0] ?? ""}

Se vuoi ripassare: ${c.weekUrl}

A dopo,
${firma} · English Talks`,
    },
  ];
}

/** The Friday recap as an email, from an approved (or draft) recap. */
export function recapEmail(r: WeekPack["recaps"][number], info: { week: number; topic: string }, c: { weekUrl: string; firma?: string }): Email | null {
  if (!r.draft) return null;
  return {
    id: "venerdi",
    when: "Venerdì",
    subject: `Il tuo riepilogo · Settimana ${info.week}: ${info.topic}`,
    body: [
      `Ciao ${r.participant},`,
      "ecco il tuo riepilogo della settimana.",
      "",
      "Cosa hai fatto bene:",
      ...r.draft.wentWell.map((w) => `- ${w}`),
      "",
      "Da sistemare:",
      ...r.draft.corrections.map((x) => `- "${x.said}" → "${x.better}" (${x.why})`),
      "",
      `Il compito per la prossima settimana: ${r.draft.task}`,
      "",
      `Le parole e le frasi della settimana restano qui: ${c.weekUrl}`,
      "",
      `${or(c.firma, "firma")} · English Talks`,
    ].join("\n"),
  };
}

/** A mailto: link that opens the phone's Mail app with everything filled in. */
export function mailto(to: string, e: Email) {
  return `mailto:${encodeURI(to.trim())}?subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body)}`;
}
