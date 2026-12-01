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
    hook: "Call del lunedì. Non hai finito il lavoro e il capo ti chiede:",
    content: {
      trigger: "Any updates?",
      situation: "Sei indietro, ma non di molto. Vuoi essere onesto senza sembrare in ritardo o impreparato. In italiano sapresti esattamente cosa dire.",
      answers: [
        { level: "Sicura", en: "Not yet. I'll send it tomorrow.", note: "Corretta e chiara, ma secca: sembra che ti stiano interrogando e tu ti stia difendendo." },
        { level: "Naturale", en: "Almost there. I'm finishing the last part and I'll share it by tomorrow.", note: "Dai un'idea di avanzamento e una scadenza. Suona come qualcuno che ha la situazione sotto controllo." },
        { level: "Da madrelingua", en: "Good progress. The main part's done, I'm just tightening the numbers. You'll have it first thing tomorrow.", note: "“Tightening” e “first thing tomorrow” trasformano il ritardo in una scelta di qualità." },
      ],
      formula: "A che punto sei, cosa manca, quando arriva. Tre pezzi, nessuna scusa: funziona per ogni aggiornamento.",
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
    hook: "Frasi da ufficio inglese che non vogliono dire quello che sembra",
    content: {
      items: [
        { phrase: "Let's take this offline.", means: "Non qui, non davanti a tutti. Ne parliamo dopo, in due." },
        { phrase: "Just to play devil's advocate…", means: "Sto per smontare la tua idea. Con gentilezza." },
        { phrase: "I'll circle back on this.", means: "Ci torno su… forse. Se ti serve davvero, chiedi quando." },
        { phrase: "That's an interesting idea.", means: "Spesso: non mi convince. Ascolta bene cosa dicono subito dopo." },
        { phrase: "Quick question.", means: "Raramente è veloce. Prenditi cinque minuti." },
        { phrase: "As per my last email…", means: "Te l'avevo già scritto. Per favore, leggi le email." },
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
    hook: "La mail che scriviamo al cliente inglese. E come la scriverebbe lui.",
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
];
