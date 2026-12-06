import "server-only";
import type { Bookable, OpenTalk } from "@/data/sessions";
import type { Lead, Member } from "@/lib/types";
import { icsInvite, type Mail } from "@/lib/mailer";

// The texts of the automatic emails. Plain, warm, short; signed by the team. Replies go to info@englishtalks.it.

const SIGN = "A presto,\nIl team di English Talks\n(Rispondi a questa email per qualsiasi domanda.)";

/** Right after a booking or request on the site. */
export function bookingEmail(lead: Lead, session: Bookable, talk: OpenTalk | undefined, site: string, waitlist: boolean): Mail {
  const name = lead.name || "ciao";
  const kind = session.kind;
  if (kind === "trial") {
    const level = lead.level === "B2" || lead.level === "C1" || lead.level === "C2" ? "B2" : "B1";
    return {
      to: lead.email,
      subject: "La tua settimana di prova di English Talks",
      text: `Ciao ${name},
ecco la tua settimana di prova, livello ${level}:
${site}/prova?livello=${level}

È una settimana vera del club: un dialogo da ascoltare (puoi toccare le parole per la traduzione), le frasi della settimana, gli esercizi, le domande della sessione e "Parla tu" per allenarti a voce.

Nel club la stessa settimana finisce con un'ora dal vivo, in un piccolo gruppo del tuo livello con un tutor. Se vuoi provare anche quella, le Open Talk sono gratuite: ${site}/#open-talks

${SIGN}`,
    };
  }
  if (kind === "openTalk" && talk) {
    if (waitlist)
      return {
        to: lead.email,
        subject: `Sei in lista d'attesa: ${talk.title}`,
        text: `Ciao ${name},
l'Open Talk di ${talk.when} è al completo. Sei in lista d'attesa: se si libera un posto o apriamo una nuova data, ti scriviamo per primo.

Intanto puoi prepararti qui: ${site}/open-talk/${talk.id}

${SIGN}`,
      };
    return {
      to: lead.email,
      subject: `Il tuo posto è riservato: ${talk.when}`,
      text: `Ciao ${name},
il tuo posto all'Open Talk è riservato.

"${talk.title}"
${talk.when}, online, 60 minuti. È gratis.

Siamo al massimo 5 persone, con un tutor. Il giorno prima ti mandiamo il link della call.
Nell'allegato trovi l'invito da aggiungere al calendario.

Per arrivare pronto (10 minuti): le frasi da usare e le domande della serata sono qui:
${site}/open-talk/${talk.id}

Se non puoi più venire, rispondi a questa email: il posto va a chi è in lista d'attesa.

${SIGN}`,
      attachments: [{
        filename: "open-talk.ics",
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
        content: icsInvite({ uid: `${talk.id}-${lead.id}`, startLocal: talk.date, title: `English Talks · Open Talk: ${talk.title}`, description: `Il link della call arriva per email il giorno prima.\nPreparati: ${site}/open-talk/${talk.id}`, url: `${site}/open-talk/${talk.id}` }),
      }],
    };
  }
  return {
    to: lead.email,
    subject: `Abbiamo ricevuto la tua richiesta: ${session.title}`,
    text: `Ciao ${name},
abbiamo ricevuto la tua richiesta ("${session.title}"). Ti scriviamo entro 48 ore.

${SIGN}`,
  };
}

/** Alert to the team for every new request, with what to do next. */
export function teamAlert(lead: Lead, session: Bookable, site: string, waitlist: boolean, to: string): Mail {
  const tag = waitlist ? "LISTA D'ATTESA" : session.kind === "openTalk" ? "OPEN TALK" : session.kind === "trial" ? "PROVA" : "RICHIESTA";
  return {
    to,
    replyTo: lead.email,
    subject: `[${tag}] ${lead.name} · ${session.title}`,
    text: `Nuova richiesta dal sito.

Nome: ${lead.name}
Email: ${lead.email}
Livello: ${lead.level ?? "-"}
Per: ${session.title}${session.when ? ` (${session.when})` : ""}${waitlist ? "\nLa serata è piena: è in lista d'attesa." : ""}${lead.note ? `\nNote: ${lead.note}` : ""}

Tutte le richieste: ${site}/studio/richieste
(Rispondi a questa email per scrivere direttamente a ${lead.name}.)`,
  };
}

/** The day before an Open Talk: the call link, sent from the Studio to everyone booked. */
export function openTalkReminder(lead: Lead, talk: OpenTalk, site: string): Mail {
  return {
    to: lead.email,
    subject: `Domani: ${talk.title} · il link della call`,
    text: `Ciao ${lead.name},
ci vediamo ${talk.when.charAt(0).toLowerCase()}${talk.when.slice(1)}.

Link della call: ${talk.callUrl}
Entra 2 minuti prima, con il microfono. La videocamera è facoltativa ma aiuta.

Per prepararti (10 minuti): ${site}/open-talk/${talk.id}
Si comincia con questa domanda, ognuno risponde in 30 secondi:
"${talk.warmUp}"

${SIGN}`,
  };
}

/** The member's personal access link to the member area. */
export function memberAccessEmail(m: Member, link: string): Mail {
  return {
    to: m.email,
    subject: "Il tuo accesso a English Talks",
    text: `Ciao ${m.name},
ecco il tuo link per entrare nella tua area di English Talks:
${link}

Lì trovi le tue settimane (audio, frasi, esercizi, domande), i tuoi appunti, le parole salvate e i riepiloghi del tutor. Il link vale 30 giorni: quando scade, ne chiedi uno nuovo con la tua email su ${link.split("/area")[0]}/area.

${SIGN}`,
  };
}
