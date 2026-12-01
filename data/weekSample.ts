import type { WeekPack } from "@/lib/types";

// Hand-written sample week, so the Studio and the participant page show a complete
// pack before the engine has run. Season 1 · week 3 · B2 · "Is AI making us lazy at work?"
// Move of the week: disagreeing politely.

export const SAMPLE_WEEK: WeekPack = {
  id: "s1-w3-b2",
  season: "s1",
  week: 3,
  level: "B2",
  status: "reviewed",
  isSample: true,
  updatedAt: "2026-12-01T09:00:00.000Z",
  episode: {
    title: "Is AI making us lazy at work?",
    summary: "Chiara usa l'AI per tutto, Tom è scettico. Non sono d'accordo, ma lo dicono con garbo.",
    hostName: "Chiara",
    guestName: "Tom",
    lines: [
      { speaker: "host", text: "Tom, confession time. This morning I asked an AI to write my status update. It took ten seconds." },
      { speaker: "guest", text: "Ten seconds. And did you read it before you sent it?" },
      { speaker: "host", text: "Mostly. Look, I think these tools free us from the boring parts, so we can focus on the work that actually matters." },
      { speaker: "guest", text: "I see your point, but I'm not sure that's what's happening. A lot of people stop thinking at the first draft." },
      { speaker: "host", text: "That's true for some people, although you could say the same about templates, or copying last week's email." },
      { speaker: "guest", text: "Fair enough. But a template doesn't sound confident when it's wrong. The AI does, and that's the risk." },
      { speaker: "host", text: "Okay, I'll give you that. So what do you do? Never use it?" },
      { speaker: "guest", text: "No, I use it every day. I just use it the other way round. I write the first version, then I ask it to challenge me." },
      { speaker: "host", text: "Interesting. So it's more like a sparring partner than a ghost writer." },
      { speaker: "guest", text: "Exactly. If it writes everything, I get faster but I don't get better." },
      { speaker: "host", text: "Let me play devil's advocate, though. My manager doesn't pay me to get better. She pays me to deliver." },
      { speaker: "guest", text: "Maybe, but in a year she'll want someone who can explain the decision, not just send the document." },
      { speaker: "host", text: "Hmm. I'm not completely convinced, but you've got a point about explaining the decision." },
      { speaker: "guest", text: "That's all I'm asking. Use it, but stay in the driver's seat." },
      { speaker: "host", text: "Deal. Next status update, I'll write it myself. Well, the first draft." },
    ],
  },
  kit: {
    phrases: [
      { en: "I see your point, but…", it: "Capisco cosa intendi, però…", use: "Riconosci l'altra posizione prima di dire la tua." },
      { en: "I'm not sure I agree.", it: "Non sono sicuro di essere d'accordo.", use: "Disaccordo morbido, adatto anche con un superiore." },
      { en: "That's true, although…", it: "È vero, anche se…", use: "Concedi qualcosa e aggiungi un limite." },
      { en: "Fair enough, but…", it: "Giusto, però…", use: "Informale, tra colleghi." },
      { en: "Let me play devil's advocate.", it: "Faccio l'avvocato del diavolo.", use: "Per sostenere una posizione che non è per forza la tua." },
      { en: "I'll give you that.", it: "Su questo ti do ragione.", use: "Ammetti un punto senza cambiare idea su tutto." },
      { en: "I'm not completely convinced.", it: "Non sono del tutto convinto.", use: "Chiudi senza litigare, lasciando aperta la discussione." },
      { en: "You've got a point about…", it: "Hai ragione su…", use: "Riconosci una parte precisa del ragionamento." },
    ],
    words: [
      { en: "a first draft", it: "una prima bozza" },
      { en: "to free someone from", it: "liberare qualcuno da" },
      { en: "a sparring partner", it: "qualcuno con cui allenarsi a discutere" },
      { en: "to stay in the driver's seat", it: "restare al comando" },
      { en: "to deliver", it: "consegnare, portare risultati" },
    ],
    mistakes: [
      { wrong: "I'm agree with you.", right: "I agree with you.", why: "In inglese \"agree\" è un verbo: niente \"am\"." },
      { wrong: "I don't agree with you at 100%.", right: "I don't completely agree.", why: "\"Al 100%\" tradotto parola per parola suona strano: usa completely o fully." },
      { wrong: "In my opinion, I think that…", right: "In my opinion… / I think…", why: "Sono due modi di dire la stessa cosa: scegline uno." },
      { wrong: "You are wrong.", right: "I see it a bit differently.", why: "Grammaticalmente giusto, ma al lavoro suona aggressivo." },
    ],
  },
  exercises: [
    { type: "multiple_choice", question: "Your manager suggests a deadline you think is unrealistic. What's the most natural reply?", options: ["You are wrong, it's impossible.", "I see your point, but I'm not sure we can do it by Friday.", "I'm agree, but no."], answer: 1, explanation: "Riconosci il punto, poi esprimi il dubbio in modo concreto." },
    { type: "multiple_choice", question: "Complete: \"That's true, ___ it depends on the client.\"", options: ["although", "despite", "however of"], answer: 0, explanation: "\"Although\" introduce un limite in una frase sola." },
    { type: "true_false", question: "In the episode, Tom never uses AI tools.", options: ["True", "False"], answer: 1, explanation: "Li usa ogni giorno, ma al contrario: scrive lui la prima versione." },
    { type: "multiple_choice", question: "Which phrase admits one point without changing your whole opinion?", options: ["I'll give you that.", "Let me play devil's advocate.", "In my opinion, I think that."], answer: 0, explanation: "\"I'll give you that\" concede un punto preciso." },
  ],
  questions: [
    "What's one task you happily give to AI, and one you never would?",
    "Does using AI make you faster, better, or both? Give an example.",
    "If a colleague sent you a report fully written by AI, would you want to know?",
  ],
  tutorGuide: [
    { minute: "00–10", title: "Riscaldamento", instructions: "Ognuno risponde in una frase alla domanda 1. Nessuna correzione: serve a rompere il ghiaccio. Annota chi parla meno." },
    { minute: "10–25", title: "A coppie", instructions: "Coppie con posizioni assegnate: A difende l'AI, B è scettico. 5 minuti, poi si scambiano i ruoli. Obiettivo: usare almeno 3 frasi del kit." },
    { minute: "25–45", title: "Tutti insieme", instructions: "Discussione sulle domande 2 e 3. Regola: ognuno deve dissentire almeno una volta con una frase del kit. Se qualcuno si limita a dire \"I agree\", chiedi: \"Can you play devil's advocate?\"" },
    { minute: "45–55", title: "Al lavoro", instructions: "Scheda ruoli \"Il report per il cliente\". Hot seat a turno, 90 secondi a testa. Dopo ogni turno un commento concreto e \"say it again, shorter\"." },
    { minute: "55–60", title: "Correzioni", instructions: "3 errori emersi in sessione, scritti in chat con la versione corretta. Chiudi ricordando che il riepilogo arriva venerdì." },
  ],
  roleCards: [
    { role: "Il collega entusiasta", brief: "Proponi di far scrivere all'AI il report trimestrale per il cliente: si risparmiano due giorni. Insisti sul tempo risparmiato." },
    { role: "Tu", brief: "Non sei d'accordo: il cliente ha fatto domande precise e vuole capire le scelte. Dissenti con garbo e proponi un'alternativa." },
  ],
  recaps: [],
};
