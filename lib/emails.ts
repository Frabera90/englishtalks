import "server-only";
import type { Bookable, OpenTalk } from "@/data/sessions";
import type { Lead, Member } from "@/lib/types";
import { icsInvite, type Mail } from "@/lib/mailer";
import type { PlacementResult, Skill } from "@/data/placement";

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
      subject: `Il tuo posto è riservato: ${session.title}`,
      text: `Ciao ${name},
abbiamo ricevuto la tua prenotazione per "${session.title}".

Ti scriviamo entro 48 ore con giorno, orario e link della sessione (online, 60 minuti, in un piccolo gruppo del tuo livello con un tutor).
Prima della sessione ti mandiamo il materiale della settimana: l'audio, le frasi da usare, le domande e una piccola missione da raccontare al gruppo.

Se è la tua prima sessione, è gratis. Dalla seconda paghi solo dopo la conferma della data.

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
export function sessionBookingEmail(lead: Lead, talk: OpenTalk, site: string, first: boolean): Mail {
  const when = talk.when.charAt(0).toLowerCase() + talk.when.slice(1);
  const material = talk.materialUrl
    ? `Il materiale del tema, da guardare prima (20–30 minuti: audio, frasi da usare, domande e una piccola missione da raccontare al gruppo):\n${talk.materialUrl}`
    : "Qualche giorno prima ti mandiamo il materiale del tema: audio, frasi da usare, domande e una piccola missione da raccontare al gruppo.";
  return {
    to: lead.email,
    subject: `Prenotato: ${talk.title} · ${talk.when}`,
    text: `Ciao ${lead.name || "ciao"},
il tuo posto è riservato.

"${talk.title}"${talk.it ? `\n${talk.it}` : ""}
${when}, online su Zoom, 60 minuti, in un piccolo gruppo del tuo livello con un tutor.
${first ? "È la tua prima sessione: è gratis." : "Dalla seconda sessione il prezzo di lancio è 10 €: ti mandiamo noi come pagare."}

${material}

Il link Zoom arriva per email prima della sessione, insieme a un promemoria.
Nell'allegato trovi l'invito da aggiungere al calendario.

Se non puoi più venire, rispondi a questa email: il posto va a qualcun altro.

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
  const prep = talk.materialUrl ? `Il materiale del tema, se non l'hai ancora guardato: ${talk.materialUrl}` : talk.level ? "" : `Per prepararti (10 minuti): ${site}/open-talk/${talk.id}`;
  return {
    to: lead.email,
    subject: `Promemoria: ${talk.title} · ${talk.when} · il link Zoom`,
    text: `Ciao ${lead.name},
ci vediamo ${when}.

Link Zoom: ${talk.callUrl}
Entra 2 minuti prima, con il microfono. La videocamera è facoltativa ma aiuta.
${prep ? `\n${prep}\n` : ""}${talk.warmUp ? `\nSi comincia con questa domanda, ognuno risponde in 30 secondi:\n"${talk.warmUp}"\n` : ""}
Se all'ultimo non puoi venire, rispondi a questa email.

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

const SKILL_LINES: Record<Skill, { good: string; work: string }> = {
  Struttura: { good: "Le frasi le costruisci bene: tempi e strutture sono al loro posto.", work: "Struttura delle frasi: tempi e forme che in italiano funzionano diversamente. Le alleniamo parlando, non con la grammatica." },
  Parole: { good: "Hai un buon vocabolario e scegli la parola giusta.", work: "Parole: i falsi amici e le espressioni che un madrelingua usa davvero." },
  Situazioni: { good: "Sai cosa dire nelle situazioni reali, con il tono giusto.", work: "Situazioni: dire le cose con garbo e con il registro giusto, senza tradurre dall'italiano." },
  Ascolto: { good: "Capisci bene chi parla, anche quando non dice tutto esplicitamente.", work: "Ascolto: seguire chi parla in modo naturale e cogliere quello che intende." },
};

const LEVEL_PHRASES: Record<"A2" | "B1" | "B2", string[]> = {
  A2: ["Could you say that again, please?", "What does … mean?", "I think that…, because…"],
  B1: ["In my opinion…", "That's a good point, but…", "Can I add something?"],
  B2: ["I see where you're coming from, but…", "Let me play devil's advocate.", "To be fair, …"],
};

const LEVEL_TITLE: Record<PlacementResult["level"], string> = {
  A2: "Sei sulla strada giusta (A2)",
  "B1?": "Il tuo gruppo è il B1 (al confine con il B2)",
  B1: "Il tuo gruppo è il B1",
  B2: "Il tuo gruppo è il B2",
  "C1+": "Sei oltre il B2: entri nel gruppo B2",
};

/** After the level test: the level, a short report and the invitation to the first free session.
 *  The booking link is personal (no form to fill again) and always shows the dates open at that moment. */
export function testResultEmail(lead: Lead, r: PlacementResult, site: string, sessions: OpenTalk[] = [], bookUrl?: string): Mail {
  const lines = (Object.keys(r.bySkill) as Skill[]).filter((k) => r.bySkill[k].asked > 0).map((k) => {
    const s = r.bySkill[k];
    return `• ${s.right / s.asked >= 0.67 ? SKILL_LINES[k].good : SKILL_LINES[k].work}`;
  });
  const dates = sessions.slice(0, 4).map((t) => `– ${t.when}: "${t.title}"`).join("\n");
  const next = r.group === "A2" || !bookUrl
    ? `I gruppi del club partono dal B1, perché si parla da subito per un'ora. Ti abbiamo messo in lista: ti scriviamo noi quando apre un gruppo per te. Puoi rifare il test quando vuoi: ${site}/livello`
    : `Il tuo invito: la prima sessione è gratis.
Un'ora online, in un piccolo gruppo del tuo livello con un tutor. Ogni settimana un tema nuovo.

${dates ? `Le prossime date per il tuo gruppo:\n${dates}\n\nScegli la tua e prenota con un clic:` : "Le date di gennaio escono a giorni. Da questo link le vedi appena sono pronte, e prenoti con un clic:"}
${bookUrl}

Dopo la prenotazione ti mandiamo il materiale del tema (audio, frasi e domande al tuo livello), poi un promemoria con il link Zoom.`;
  return {
    to: lead.email,
    subject: r.group === "A2" ? `${LEVEL_TITLE[r.level]} · il tuo test English Talks` : `${LEVEL_TITLE[r.level]} · il tuo invito alla prima sessione gratuita`,
    text: `Ciao ${lead.name},

grazie per aver fatto il test. ${LEVEL_TITLE[r.level]}.

Cosa abbiamo visto:
${lines.join("\n")}

Tre frasi utili per il tuo livello:
${LEVEL_PHRASES[r.group].map((p) => `– ${p}`).join("\n")}

${next}

Il test è indicativo: alla prima sessione il tutor conferma con te il gruppo giusto.

${SIGN}`,
  };
}
