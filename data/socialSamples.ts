import type { SocialPost } from "@/lib/social/types";

// Hand-written examples, one per designed format, to judge the style before the engine runs.

const base = { week: "esempio", status: "draft" as const, isSample: true, updatedAt: "2026-12-01T00:00:00.000Z" };

export const SOCIAL_SAMPLES: SocialPost[] = [
  {
    ...base,
    id: "esempio-momento",
    day: 1,
    platform: "instagram",
    format: "momento",
    hook: "Call del lunedì. Non hai finito il lavoro e *il capo ti chiede:*",
    content: {
      trigger: "Any updates?",
      situation: "Sei indietro, ma non di molto. Vuoi essere onesto senza sembrare in ritardo o impreparato. *In italiano sapresti esattamente cosa dire.*",
      answers: [
        { level: "Sicura", en: "Not yet. I'll send it *tomorrow.*", note: "Corretta e chiara, ma secca: sembra che ti stiano interrogando e tu ti stia difendendo." },
        { level: "Naturale", en: "I'm finishing the last part. You'll have it *by tomorrow.*", note: "Dai un'idea di avanzamento e una scadenza. Suona come qualcuno che ha la situazione sotto controllo." },
        { level: "Da madrelingua", en: "Good progress. I'm just tightening the numbers. You'll have it *first thing.*", note: "“Tightening the numbers” e “first thing” trasformano il ritardo in una scelta di qualità." },
      ],
      formula: "A che punto sei, cosa manca, *quando arriva.* Nessuna scusa.",
    },
    caption:
      "«Any updates?» è la domanda più frequente nelle call di lavoro in inglese. E anche quella che ci blocca di più quando non abbiamo finito.\n\nIl trucco è non rispondere alla domanda «hai finito?», ma a «a che punto sei?». Tre pezzi: avanzamento, cosa manca, quando arriva.\n\nSalvalo per la prossima call. E tu, di solito, come rispondi?\n\n#inglesealavoro #businessenglish #inglese #callinglese #lavoroinglese",
  },
  {
    ...base,
    id: "esempio-cosa-intendono",
    day: 2,
    platform: "instagram",
    format: "cosa-intendono",
    hook: "Frasi da ufficio inglese *che non vogliono dire quello che sembra.*",
    content: {
      items: [
        { phrase: "Let's take this *offline.*", means: "Non qui, non davanti a tutti. Ne parliamo dopo, in due." },
        { phrase: "Just to play *devil's advocate…*", means: "Sto per smontare la tua idea. Con gentilezza." },
        { phrase: "I'll *circle back* on this.", means: "Ci torno su… forse. Se ti serve davvero, chiedi quando." },
        { phrase: "That's an *interesting idea.*", means: "Spesso: non mi convince. Ascolta bene cosa dicono subito dopo." },
        { phrase: "*Quick* question.", means: "Raramente è veloce. Prenditi cinque minuti." },
        { phrase: "As per my *last email…*", means: "Te l'avevo già scritto. Per favore, leggi le email." },
      ],
    },
    caption:
      "In inglese, soprattutto in ufficio, molto si dice tra le righe. Capirlo ti evita figuracce e ti fa sembrare uno di casa.\n\nQuale ti è già capitato? E quale usi anche tu?\n\n#businessenglish #inglesealavoro #inglese #ufficio #lavoroallestero",
  },
  {
    ...base,
    id: "esempio-prima-dopo",
    day: 3,
    platform: "linkedin",
    format: "prima-dopo",
    hook: "La mail che scriviamo al cliente inglese. *E come la scriverebbe lui.*",
    content: {
      context: "Devi spostare una call con un cliente che conosci già.",
      before:
        "Dear Mr. Smith,\nI write you to inform that unfortunately I am not able to partecipate to the meeting of tomorrow. Can we postpone it? Let me know.\nBest regards,\nMarco",
      after:
        "Hi John,\nSorry, something urgent has come up and I can't make tomorrow's call. Could we move it to Thursday or Friday? I'm free any time after 2pm.\nThanks for your flexibility,\nMarco",
      changes: [
        { from: "I write you to inform that", to: "Sorry, something urgent has come up", why: "In inglese si va subito al punto. La premessa formale suona burocratica, quasi una lettera dell'avvocato." },
        { from: "partecipate to the meeting of tomorrow", to: "make tomorrow's call", why: "Si scrive “participate in”, ma “make the call” è molto più naturale. E “tomorrow's” evita il giro all'italiana." },
        { from: "Can we postpone it? Let me know.", to: "Could we move it to Thursday or Friday? I'm free any time after 2pm.", why: "Proponi tu le alternative: chi legge risponde con un sì, senza dover pensare." },
        { from: "Dear Mr. Smith,", to: "Hi John,", why: "Con un cliente che conosci il tono è cordiale. Il formale rigido, in inglese, crea distanza invece di rispetto." },
      ],
    },
    caption:
      "Scriviamo in inglese come scriviamo in italiano: premesse, formule, «la presente per comunicare».\n\nIl risultato è grammaticalmente quasi giusto, ma suona freddo e lontano. E chi legge deve anche pensare a una soluzione al posto nostro.\n\nQuattro cose cambiano tutto:\n→ vai subito al punto\n→ usa le espressioni che usano loro (make a call, non partecipate to a meeting)\n→ proponi tu le alternative\n→ con chi conosci, il tono è cordiale\n\nNelle slide la versione prima e dopo, con le modifiche spiegate.\n\nQual è la formula italiana che ti porti dietro anche in inglese?",
  },
  {
    ...base,
    id: "esempio-come-suoni",
    day: 4,
    platform: "instagram",
    format: "come-suoni",
    hook: "Lo dici per essere gentile. *Loro sentono un'altra cosa.*",
    content: {
      wrong: "I'm agree with you.",
      right: "I agree with you.",
      heard: "Una frase che suona come un errore da principiante. *Il messaggio arriva, la tua autorevolezza no.*",
      why: "Agree è già un verbo: non vuole am. Con “I totally agree” o “Fair point” suoni anche più naturale.",
      more: [
        { wrong: "It depends from the budget.", right: "It depends on the budget." },
        { wrong: "Can you explain me the plan?", right: "Can you explain the plan to me?" },
        { wrong: "We discussed about the price.", right: "We discussed the price." },
      ],
    },
    caption:
      "Gli errori che facciamo tutti non cambiano il significato. Cambiano come ci percepiscono.\n\n«I'm agree» è il più comune: lo capiscono, ma suona da principiante. E in una riunione è un peccato.\n\nQuale di questi ti scappa ancora?\n\n#inglesealavoro #businessenglish #erroringlese #inglese",
  },
  {
    ...base,
    id: "esempio-termometro",
    day: 5,
    platform: "linkedin",
    format: "termometro",
    hook: "Non sei d'accordo. *Sei modi per dirlo.*",
    content: {
      move: "Non essere d'accordo",
      phrases: [
        { en: "Nah, I don't buy it.", it: "Mah, non mi convince. Solo con chi conosci bene." },
        { en: "I'm not *so sure* about that.", it: "Non ne sono così sicuro. Leggero e amichevole." },
        { en: "I see your point, *but*…", it: "Capisco, però… Riconosci l'altro, poi dici la tua." },
        { en: "I'm not sure I *agree*.", it: "Non sono sicuro di essere d'accordo. Va bene ovunque." },
        { en: "I'd see it *slightly differently*.", it: "La vedrei in modo un po' diverso. Morbido, da riunione." },
        { en: "With respect, I'd *question* that.", it: "Con rispetto, avrei dei dubbi. Formale, da usare con cura." },
      ],
    },
    caption:
      "Dire «no» in inglese, sul lavoro, è una questione di temperatura.\n\nNoi italiani tendiamo a due estremi: troppo diretti («I don't agree») o così cauti che nessuno capisce che non siamo d'accordo.\n\nNel carosello: sei frasi, dalla chiacchiera tra colleghi alla riunione con il cliente.\n\nQuale usi di più? E quale ti manca?",
  },
  {
    ...base,
    id: "esempio-rispondi-tu",
    day: 6,
    platform: "instagram",
    format: "rispondi-tu",
    hook: "Il cliente ti fa una domanda e *non sai la risposta.*",
    content: {
      situation: "Sei in call con un cliente inglese. Ti chiede un dato che non hai sotto mano. *Non vuoi inventare, non vuoi sembrare impreparato.*",
      question: "Cosa dici?",
      options: [
        "I don't know.",
        "Good question. Let me check and get back to you today.",
        "Sorry, I am not able to answer to this question now.",
      ],
      answer: 1,
      why: "Riconosci la domanda, prendi tempo e dai una scadenza. Suoni affidabile anche senza la risposta.",
    },
    caption:
      "A, B o C? Scrivilo nei commenti prima di guardare l'ultima slide.\n\nNon sapere una risposta in inglese non è il problema. Il problema è come lo dici.\n\n#inglesealavoro #businessenglish #inglese #lavoro",
  },
  {
    ...base,
    id: "esempio-parola-trappola",
    day: 7,
    platform: "instagram",
    format: "parola-trappola",
    hook: "La scriviamo in ogni email. *Quasi sempre nel modo sbagliato.*",
    content: {
      word: "Eventually",
      looksLike: "eventualmente",
      means: "*alla fine,* prima o poi",
      wrongExample: "Eventually, call me tomorrow.",
      rightExample: "We *eventually* signed the contract.",
      instead: "if needed",
    },
    caption:
      "«Eventually» non vuol dire «eventualmente». Vuol dire «alla fine».\n\nQuindi «Eventually, call me» suona come «Alla fine, chiamami». Strano, no?\n\nPer «eventualmente» usa «if needed», «if necessary» o «possibly».\n\nSalvala: la prossima email ti ringrazia.\n\n#falsiamici #inglese #businessenglish #inglesealavoro",
  },
  {
    ...base,
    id: "esempio-trenta-secondi",
    day: 1,
    platform: "linkedin",
    format: "trenta-secondi",
    hook: "30 secondi per *presentarti a un evento.*",
    content: {
      moment: "Un evento di networking, qualcuno ti chiede: “So, what do you do?”",
      script: [
        "Hi, I'm Giulia. *Nice to meet you.*",
        "I work in logistics. Basically, I make sure things arrive *where they should, when they should.*",
        "Right now I'm working on a project to cut our delivery times in Europe.",
        "What about you? *What brings you here tonight?*",
      ],
      steal: ["Basically, I make sure…", "Right now I'm working on…", "What brings you here?"],
    },
    caption:
      "«So, what do you do?» È la domanda più semplice. Ed è quella in cui ci blocchiamo di più.\n\nIl problema è che rispondiamo con la qualifica («I'm a supply chain specialist») e la conversazione muore lì.\n\nUn copione che funziona: chi sei, cosa fai in parole semplici, su cosa stai lavorando ora, una domanda per l'altro. Trenta secondi.\n\nCome ti presenti tu?",
  },
  {
    ...base,
    id: "esempio-ripeti-con-me",
    day: 2,
    platform: "instagram",
    format: "ripeti-con-me",
    hook: "Ripeti con me: come *aprire una call*",
    content: {
      moment: "aprire una call",
      lines: [
        { en: "Hi everyone, thanks for *joining*.", it: "Ciao a tutti, grazie di essere qui." },
        { en: "Can you all *hear me* okay?", it: "Mi sentite tutti bene?" },
        { en: "Let's give it *one more minute*.", it: "Aspettiamo ancora un minuto." },
        { en: "Okay, let's *get started*.", it: "Bene, iniziamo." },
      ],
    },
    caption:
      "Il primo minuto di una call in inglese è quello in cui ci si blocca di più. Eppure sono sempre le stesse quattro frasi.\n\nAscoltale, ripetile ad alta voce nella pausa, poi rifallo domani mattina prima della call.\n\nQuale altra situazione vuoi nel prossimo reel?\n\n#inglesealavoro #businessenglish #callinglese #speakingenglish",
  },
  {
    ...base,
    id: "esempio-pronuncia-trappola",
    day: 4,
    platform: "instagram",
    format: "pronuncia-trappola",
    hook: "Come si dice *comfortable*?",
    content: {
      word: "comfortable",
      syllables: ["COMF", "ta", "ble"],
      stress: 0,
      italian: "com-for-TÉI-bol",
      sentence: "I'm not *comfortable* with this deadline.",
      tip: "Sono tre sillabe, non quattro: la “or” quasi sparisce. Pensa a “COMF-ta-ble”, con tutto il peso all'inizio.",
    },
    caption:
      "«Comfortable» è una delle parole che sbagliamo di più, e la usiamo tantissimo al lavoro: I'm not comfortable with…, Are you comfortable with…?\n\nIl trucco: tre sillabe, accento all'inizio.\n\nQuale parola ti mette in difficoltà quando la dici?\n\n#pronunciainglese #inglese #businessenglish #inglesealavoro",
  },
];
