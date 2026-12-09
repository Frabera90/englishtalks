import "server-only";
import type { Bookable, OpenTalk } from "@/data/sessions";
import type { Lead, Member } from "@/lib/types";
import { icsInvite, type Mail } from "@/lib/mailer";
import type { PlacementResult, Skill } from "@/data/placement";
import { PACK_EUR, PACK_WEEKS, REFERRAL, SESSION_EUR } from "@/data/weeklyTopics";

// The texts of the automatic emails. Written like a message from a person, not a booking system (9 Dec 2026,
// Francesco: the tone was too stiff): warm opening, what the evening feels like, logistics short and at the end.
// Signed by the two founders. Replies go to info@englishtalks.it and are read by them.

const SIGN = "A presto!\nFrancesco e Antonio\nEnglish Talks\n\nP.S. Per qualsiasi dubbio rispondi pure a questa email: la leggiamo noi.";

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

Nel club la stessa settimana finisce con un'ora dal vivo, in un piccolo gruppo del tuo livello con un tutor. La prima sessione è gratis: scegli il tema qui ${site}/#prossimi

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
  if (session.id.startsWith("week-"))
    return {
      to: lead.email,
      subject: `Ci sei! "${session.title}"`,
      text: `Ciao ${name},
che bello, ci sei anche tu per "${session.title}".

Entro 48 ore ti scriviamo giorno, ora e link: un'ora online, in un piccolo gruppo di persone del tuo livello, con un tutor che tiene viva la conversazione.
Qualche giorno prima ti arriva anche il materiale (un audio, qualche frase utile, le domande della serata e una piccola missione da raccontare agli altri), così arrivi tranquillo.

Se è la tua prima sessione, è gratis. Dalla seconda paghi solo quando la data è confermata.

${SIGN}`,
    };
  return {
    to: lead.email,
    subject: `Abbiamo ricevuto la tua richiesta: ${session.title}`,
    text: `Ciao ${name},
abbiamo ricevuto la tua richiesta ("${session.title}"). Ti scriviamo entro 48 ore.

${SIGN}`,
  };
}

/** Right after booking a dated session from the personal link: date, calendar invite and the material if ready. */
export function sessionBookingEmail(lead: Lead, talk: OpenTalk, site: string, first: boolean, mission?: string): Mail {
  const when = talk.when.charAt(0).toLowerCase() + talk.when.slice(1);
  const material = talk.materialUrl
    ? `Se ti va di arrivare già "scaldato", qui c'è il materiale (20–30 minuti: un audio con il testo, qualche frase utile e le domande della serata):\n${talk.materialUrl}`
    : "Qualche giorno prima ti mandiamo il materiale (un audio con il testo, qualche frase utile e le domande della serata), così arrivi tranquillo.";
  return {
    to: lead.email,
    subject: `Ci vediamo ${when}! · ${talk.title}`,
    text: `Ciao ${lead.name || "ciao"},
fatto, ti aspettiamo! 🙂

"${talk.title}"${talk.it ? ` (${talk.it.charAt(0).toLowerCase()}${talk.it.slice(1)})` : ""}
${when.charAt(0).toUpperCase()}${when.slice(1)}, un'ora online su Zoom, con poche persone del tuo livello e un tutor.
${first ? `È la tua prima sessione, quindi è gratis.\n\n${REFERRAL} Basta che faccia il test di livello (${site}/livello) e scriva il tuo nome.` : `Per continuare puoi scegliere ${PACK_WEEKS} settimane di fila a ${PACK_EUR} € (offerta fondatori: stessa sera, stesse persone) o una sessione singola a ${SESSION_EUR} €. Ti scriviamo noi come pagare, niente di complicato.`}

Non serve essere bravi né preparati: si parla di un tema, ognuno dice la sua con le parole che ha, e il tutor dà una mano quando serve. Nessuno ti giudica, siamo lì per chiacchierare.

${material}
${mission ? `\nE se ti va, una piccola missione da raccontare agli altri: ${mission}\n` : ""}
Prima della sessione ti mandiamo il link Zoom con un promemoria. In allegato c'è l'invito per il calendario.

Se poi non riesci a venire, nessun problema: rispondi a questa email così liberiamo il posto.

${SIGN}`,
    attachments: [{
      filename: "english-talks.ics",
      contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      content: icsInvite({ uid: `${talk.id}-${lead.id}`, startLocal: talk.date, title: `English Talks: ${talk.title}`, description: `Il link Zoom arriva per email prima della sessione.${talk.materialUrl ? `\nMateriale: ${talk.materialUrl}` : ""}`, url: talk.materialUrl || site }),
    }],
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

/** Before a session: the reminder with the Zoom link (and the material), sent from the Studio to everyone booked. */
export function openTalkReminder(lead: Lead, talk: OpenTalk, site: string): Mail {
  const when = talk.when.charAt(0).toLowerCase() + talk.when.slice(1);
  const prep = talk.materialUrl ? `Se hai cinque minuti, dai un'occhiata al materiale: ${talk.materialUrl}` : talk.level ? "" : `Se hai cinque minuti, qui trovi qualche frase utile: ${site}/open-talk/${talk.id}`;
  return {
    to: lead.email,
    subject: `Ci vediamo ${when}: ecco il link`,
    text: `Ciao ${lead.name},
ci siamo quasi: ci vediamo ${when}!

Ecco il link per entrare: ${talk.callUrl}
Se riesci, collegati un paio di minuti prima. Basta il microfono; la videocamera è facoltativa, ma vedersi in faccia rende tutto più piacevole.
${prep ? `\n${prep}\n` : ""}${talk.warmUp ? `\nPer rompere il ghiaccio si parte da qui, mezzo minuto a testa:\n"${talk.warmUp}"\n` : ""}
Se all'ultimo hai un imprevisto, rispondi a questa email: capita a tutti.

${SIGN}`,
  };
}

/** The member's personal access link to the member area. */
export function memberAccessEmail(m: Member, link: string): Mail {
  return {
    to: m.email,
    subject: "Ecco il tuo link per entrare",
    text: `Ciao ${m.name},
ecco il link per entrare nella tua area di English Talks:
${link}

Lì trovi le tue settimane (audio, frasi, esercizi, domande), i tuoi appunti, le parole salvate e i riepiloghi del tutor. Il link vale 30 giorni: quando scade, ne chiedi uno nuovo con la tua email su ${link.split("/area")[0]}/area.

${SIGN}`,
  };
}

const SKILL_LINES: Record<Skill, { good: string; work: string }> = {
  Struttura: { good: "Le frasi le costruisci bene: tempi e strutture sono al loro posto.", work: "Qualche tempo verbale che in italiano funziona diverso: normalissimo, e parlando si sistema da solo, senza libri di grammatica." },
  Parole: { good: "Hai un buon vocabolario e trovi la parola giusta.", work: "Qualche falso amico e qualche espressione di quelle che si usano davvero: le raccogli strada facendo, ascoltando gli altri." },
  Situazioni: { good: "Nelle situazioni reali sai cosa dire, e con il tono giusto.", work: "Il tono giusto nelle situazioni reali, senza tradurre dall'italiano: è proprio quello che si allena chiacchierando." },
  Ascolto: { good: "Capisci bene chi parla, anche quando non dice tutto apertamente.", work: "Seguire chi parla veloce e in modo naturale: con un po' di orecchio diventa molto più facile." },
};

const LEVEL_PHRASES: Record<"A2" | "B1" | "B2", string[]> = {
  A2: ["Could you say that again, please?", "What does … mean?", "I think that…, because…"],
  B1: ["In my opinion…", "That's a good point, but…", "Can I add something?"],
  B2: ["I see where you're coming from, but…", "Let me play devil's advocate.", "To be fair, …"],
};

const LEVEL_TITLE: Record<PlacementResult["level"], string> = {
  A2: "ti abbiamo tenuto un posto nel gruppo intermedio (livello A2)",
  "B1?": "ti abbiamo tenuto un posto nel gruppo intermedio (livello B1, vicino all'avanzato)",
  B1: "ti abbiamo tenuto un posto nel gruppo intermedio (livello B1)",
  B2: "ti abbiamo tenuto un posto nel gruppo avanzato (livello B2)",
  "C1+": "ti abbiamo tenuto un posto nel gruppo avanzato (livello C1 o più)",
};

/** After the level test: the level, a short report and the invitation to the first free session.
 *  With dates in Studio → Sessioni: the dates of the person's group and a personal one-click link.
 *  Without dates (8 Dec 2026): the seat is reserved and day and time follow by email (Studio → "Manda le date"). */
export function testResultEmail(lead: Lead, r: PlacementResult, site: string, sessions: OpenTalk[] = [], bookUrl?: string): Mail {
  const lines = (Object.keys(r.bySkill) as Skill[]).filter((k) => r.bySkill[k].asked > 0).map((k) => {
    const s = r.bySkill[k];
    return `• ${s.right / s.asked >= 0.67 ? SKILL_LINES[k].good : SKILL_LINES[k].work}`;
  });
  const next = sessions.length && bookUrl
    ? `Ecco le prossime serate del tuo gruppo:
${sessions.slice(0, 4).map((t) => `– ${t.when}: "${t.title}"`).join("\n")}

Scegli quella che ti va e prenota con un clic, senza riscrivere nulla:
${bookUrl}`
    : "Stiamo fissando le date di gennaio: appena sono pronte ti scriviamo giorno e ora, e confermi con un clic. Il posto intanto è tuo.";
  return {
    to: lead.email,
    subject: `${lead.name ? `${lead.name}, ` : ""}il tuo invito alla prima sessione (gratis)`,
    text: `Ciao ${lead.name},

grazie per aver fatto il test! Com'è andata? Speriamo non troppo da esame 🙂
In breve: ${LEVEL_TITLE[r.level]}.

Cosa ci è piaciuto e cosa verrà da sé parlando:
${lines.join("\n")}

Tre frasi che ti torneranno utili già alla prima serata:
${LEVEL_PHRASES[r.level === "A2" ? "A2" : r.group].map((p) => `– ${p}`).join("\n")}

E ora l'invito: la prima sessione è gratis.
È un'ora online su Zoom con poche persone del tuo livello e un tutor che tiene viva la conversazione. Ogni settimana si parla di un tema diverso: lavoro, viaggi, abitudini, quello che capita. Nessuno ti giudica: si viene per parlare, anche sbagliando.

${next}

Dopo la prenotazione ti mandiamo il materiale del tema (un audio, qualche frase e le domande), poi un promemoria con il link.

Il test è solo un punto di partenza: alla prima serata il tutor vede con te se il gruppo è quello giusto.

${SIGN}`,
  };
}

/** Sent from Studio → Sessioni to everyone who did the test and is still waiting: the dates of their group. */
export function datesInviteEmail(lead: Lead, group: "B1" | "B2", sessions: OpenTalk[], bookUrl: string): Mail {
  return {
    to: lead.email,
    subject: "Ci siamo: ecco le date della tua prima sessione",
    text: `Ciao ${lead.name || "ciao"},
come promesso, ecco le serate del tuo gruppo (${group === "B1" ? "intermedio" : "avanzato"}):

${sessions.slice(0, 6).map((t) => `– ${t.when}: "${t.title}"${t.it ? ` · ${t.it}` : ""}`).join("\n")}

Scegli quella che ti va e prenota con un clic, senza riscrivere nulla:
${bookUrl}

La prima è gratis: un'ora online su Zoom, con poche persone del tuo livello e un tutor. Dopo la prenotazione ti mandiamo il materiale del tema e, prima della serata, il link per entrare.

Non vediamo l'ora di conoscerti!

${SIGN}`,
  };
}
