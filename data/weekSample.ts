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
  reading: {
    title: "The colleague who never writes a first draft",
    text: "Every office now has one. Let's call her Marta. Marta is fast, friendly and, as far as anyone can tell, never writes a first draft. Emails, reports, even the birthday message for the team: an AI writes them, she checks them, and they go out in minutes. Her manager loves her. Her inbox is always empty.\n\nI'll admit I was jealous at first. My own first drafts take ages. I stare at the screen, write a sentence, delete it, and make another coffee. So one week I decided to be more like Marta. I let the AI write everything.\n\nIt worked, in a way. I finished early every day. But by Thursday something felt strange. In a meeting, my boss asked why I had recommended one supplier over another. The recommendation was in my report. I had read it and agreed with it. And yet I couldn't explain it. The words were mine only because my name was at the bottom.\n\nThat's the part the enthusiasts tend to skip. I see their point: nobody wants to spend an hour on a routine email, and these tools really do free us from the boring parts. But I'm not sure the boring parts are always boring. Sometimes the slow first draft is where the thinking happens. It's where you notice that the numbers don't add up, or that you don't actually believe what you're about to promise a client.\n\nThere's also a quieter cost. Writing is how many of us find out what we think. When I write a difficult email to a client, the first version is usually too angry or too polite. By the third version I know what I really want to say. Skip that process and you still send an email, but you may never discover your own opinion. And in a meeting, opinions are exactly what people expect from you.\n\nMarta, to be fair, would disagree. When I told her about my week, she laughed and said, \"That's true, although you could say the same about copying last year's report.\" Fair enough. People were taking shortcuts long before AI. The difference, I think, is confidence. An old report sounds old. An AI draft sounds sure of itself, even when it's wrong.\n\nSo where did I land? Somewhere in the middle. I still use AI every day, but the other way round: I write a rough version first, badly, in my own words. Then I ask the tool to challenge it, find the gaps, make it shorter. It's less like having a ghost writer and more like having a sparring partner.\n\nAm I slower than Marta? Yes, a little. Am I completely convinced I'm right? Not really. But next time my boss asks me to explain a decision, I want to be the one who answers, not the one who scrolls back through a document looking for clues. Maybe that's the real job now: not writing faster, but knowing what you think. The tools will keep getting better. I'd like my own thinking to keep up with them.",
    glossary: [{ en: "a first draft", it: "una prima bozza" }, { en: "to free someone from", it: "liberare qualcuno da" }, { en: "a supplier", it: "un fornitore" }, { en: "to add up", it: "tornare (dei conti)" }, { en: "a shortcut", it: "una scorciatoia" }, { en: "a sparring partner", it: "qualcuno con cui allenarsi a discutere" }],
  },
  modelAnswers: [
    "Honestly, I happily give AI the boring stuff: meeting notes, the first draft of a long email, summarising a report nobody wants to read. That saves me maybe an hour a week. But feedback for my team? Never. I see your point, but if someone on my team gets feedback from me, it has to sound like me, not like a machine. That's true, although I sometimes ask AI to check my tone before I send it. So I'd say: AI can help me think, but it doesn't speak for me.",
    "Faster, definitely. Better… I'm not completely convinced. Last month I used AI to prepare a presentation and I had a first version in twenty minutes instead of two hours. I'll give you that, it was quick. But the slides were a bit generic, so I spent another hour making them sound like our company. So for me it's faster at the start, and better only if I put my own work on top of it.",
    "Yes, I think I'd want to know. Not because AI is bad, but because it changes how I read the report. Let me play devil's advocate, though: if the numbers are right and the ideas are clear, does it really matter who wrote the first draft? Fair enough, maybe not. But I'd still like my colleague to say it, because trust in a team is built on small things like that.",
  ],
  voicePrompt: "Registra 60 secondi: per cosa usi l'AI al lavoro, e per cosa no? Usa \"I see your point, but\u2026\" e \"That's true, although\u2026\".",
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

// Same week at B1: shorter sentences, simpler phrases, same theme and move.
export const SAMPLE_WEEK_B1: WeekPack = {
  id: "s1-w3-b1",
  season: "s1",
  week: 3,
  level: "B1",
  status: "reviewed",
  isSample: true,
  updatedAt: "2026-12-01T12:00:00.000Z",
  episode: {
    title: "Is AI making us lazy at work?",
    summary: "Chiara usa l'AI per tutto, Tom ha qualche dubbio. Non sono d'accordo, ma restano gentili.",
    hostName: "Chiara",
    guestName: "Tom",
    lines: [
      { speaker: "host", text: "Tom, I have a confession. This morning, AI wrote my email to the team." },
      { speaker: "guest", text: "Really? Did you read it before you sent it?" },
      { speaker: "host", text: "Yes, most of it. I think AI is great. It does the boring jobs for me." },
      { speaker: "guest", text: "I see your point, but I'm not sure. Some people stop thinking." },
      { speaker: "host", text: "That's true, but people copied old emails before AI too." },
      { speaker: "guest", text: "Fair enough. But when AI makes a mistake, it sounds very sure. That's a problem." },
      { speaker: "host", text: "Okay, you're right about that. So do you never use it?" },
      { speaker: "guest", text: "No, I use it every day. But I write first. Then I ask AI to check my ideas." },
      { speaker: "host", text: "Oh, nice. So AI is like a coach, not a writer." },
      { speaker: "guest", text: "Exactly. If AI does everything, I'm fast, but I don't learn." },
      { speaker: "host", text: "Hmm, I don't completely agree. My boss wants results, not learning." },
      { speaker: "guest", text: "Maybe. But next year she wants people who can explain their ideas." },
      { speaker: "host", text: "Okay. Tomorrow I write the first email myself." },
      { speaker: "guest", text: "Great. And then you can ask the AI." },
    ],
  },
  kit: {
    phrases: [
      { en: "I see your point, but…", it: "Capisco cosa intendi, però…", use: "Prima mostri che hai ascoltato, poi dici la tua." },
      { en: "I'm not sure.", it: "Non sono sicuro.", use: "Il modo più semplice e gentile per non essere d'accordo." },
      { en: "That's true, but…", it: "È vero, però…", use: "Dai ragione su una parte e aggiungi la tua idea." },
      { en: "Fair enough.", it: "Va bene, giusto.", use: "Accetti un punto, tra colleghi." },
      { en: "You're right about that.", it: "Su questo hai ragione.", use: "Ammetti un punto preciso." },
      { en: "I don't completely agree.", it: "Non sono del tutto d'accordo.", use: "Disaccordo morbido, va bene anche con il capo." },
      { en: "Maybe, but…", it: "Forse, però…", use: "Per rispondere con calma a un'obiezione." },
      { en: "What do you think?", it: "Tu cosa ne pensi?", use: "Riporti la parola all'altro: la discussione resta tranquilla." },
    ],
    words: [
      { en: "a boring job", it: "un compito noioso" },
      { en: "to make a mistake", it: "fare un errore" },
      { en: "to check", it: "controllare" },
      { en: "a coach", it: "un allenatore, qualcuno che ti aiuta" },
      { en: "results", it: "risultati" },
    ],
    mistakes: [
      { wrong: "I'm agree.", right: "I agree.", why: "\"Agree\" è un verbo: niente \"am\"." },
      { wrong: "I don't agree with you at 100%.", right: "I don't completely agree.", why: "\"Al 100%\" non si traduce parola per parola." },
      { wrong: "You are wrong.", right: "I see it a bit differently.", why: "Al lavoro \"you are wrong\" suona aggressivo." },
    ],
  },
  exercises: [
    { type: "multiple_choice", question: "Your colleague says: \"AI can write all our reports.\" What's a polite reply?", options: ["You are wrong.", "I see your point, but I'm not sure.", "I'm agree, but no."], answer: 1, explanation: "Mostri che hai ascoltato, poi esprimi il dubbio." },
    { type: "multiple_choice", question: "Complete: \"That's ___, but it depends on the client.\"", options: ["true", "agree", "sure of"], answer: 0, explanation: "\"That's true, but…\": dai ragione a una parte e aggiungi la tua idea." },
    { type: "true_false", question: "In the audio, Tom never uses AI.", options: ["True", "False"], answer: 1, explanation: "La usa ogni giorno, ma scrive lui per primo." },
    { type: "multiple_choice", question: "Which sentence is correct?", options: ["I'm agree with you.", "I agree with you.", "I am agreeing you."], answer: 1, explanation: "\"Agree\" è un verbo: I agree." },
  ],
  questions: [
    "What's one thing you do with AI at work, and one thing you never do?",
    "Does AI make you faster? Give an example.",
    "A colleague's report was written by AI. Do you want to know? Why?",
  ],
  reading: {
    title: "My week without first drafts",
    text: "My colleague Marta is very fast. She uses AI for all her emails and reports. She reads them, changes a few words, and sends them. Her boss is very happy with her.\n\nLast month I wanted to be like Marta. For one week, AI wrote all my emails and reports. It was great at first. I finished work early every day.\n\nBut on Thursday there was a problem. In a meeting, my boss asked me a question about my report. Why did I choose one supplier and not the other? The answer was in the report. I read it on Monday. But I couldn't explain it. The words were not really mine.\n\nI felt a bit stupid. My boss was waiting, and everyone was looking at me. In the end I said, \"Can I check and send you an email?\" It was not a big problem, but it was not a good moment for me. That evening I thought about it a lot. Writing is slow, but when I write, I think. When AI writes, I only read.\n\nI told Marta about my week. She said, \"That's true, but people copied old reports before AI too.\" Fair enough. She's right about that. But I don't completely agree. When an old report is wrong, it sounds old. When AI is wrong, it sounds very sure.\n\nSo now I do things differently. I write the first version myself. It's not perfect, but the ideas are mine. Then I ask AI to check it and make it shorter. For me, AI is like a coach, not a writer.\n\nAm I slower than Marta? Yes, a little. But now, when my boss asks me a question, I can answer it. And for me, that's more important than an empty inbox. What about you? Do you write first, or does AI?",
    glossary: [{ en: "a report", it: "un rapporto, una relazione" }, { en: "a supplier", it: "un fornitore" }, { en: "to choose", it: "scegliere" }, { en: "a coach", it: "un allenatore" }, { en: "slower", it: "pi\u00f9 lento" }],
  },
  modelAnswers: [
    "At work I use AI for boring jobs. For example, I ask it to write the first version of long emails, and to make notes after a meeting. It saves me time. But I never use it for messages to my team. I see your point, but I think my team wants to hear my words, not a computer. What do you think?",
    "Yes, AI makes me faster. Last week I had to write a report in English. With AI, I had a first version in thirty minutes. That's true, but I needed one more hour to check it and change some sentences. So it's faster, but I still have to work. I don't completely agree when people say AI does everything.",
    "Yes, I want to know. Maybe the report is good, I'm not sure. But if I know it's from AI, I read it in a different way, and I check the numbers more carefully. You're right about that: it's not a big problem. But I think it's more honest to say it.",
  ],
  voicePrompt: "Registra 60 secondi: usi l'AI al lavoro? Per cosa? Usa \"I see your point, but\u2026\" e \"That's true, but\u2026\".",
  tutorGuide: [
    { minute: "00–10", title: "Riscaldamento", instructions: "Ognuno risponde alla domanda 1 con una o due frasi. Nessuna correzione. Parla lentamente e dai l'esempio per primo." },
    { minute: "10–25", title: "A coppie", instructions: "A è a favore dell'AI, B ha dubbi. 5 minuti, poi si scambiano. Scrivi in chat le frasi del kit da usare: I see your point, but… / That's true, but… / I'm not sure." },
    { minute: "25–45", title: "Tutti insieme", instructions: "Domande 2 e 3. Regola: ognuno dice almeno una volta \"I see your point, but…\". Se qualcuno si blocca, offri l'inizio della frase e lascia finire a lui." },
    { minute: "45–55", title: "Al lavoro", instructions: "Scheda ruoli \"Il report per il cliente\". Hot seat a turno, 60 secondi a testa (al B1 bastano). Dopo ogni turno un commento e \"try again, slower\"." },
    { minute: "55–60", title: "Correzioni", instructions: "3 errori della sessione scritti in chat con la versione giusta. Ricorda che venerdì arriva il riepilogo." },
  ],
  roleCards: [
    { role: "Il collega entusiasta", brief: "Vuoi far scrivere all'AI il report per il cliente: è più veloce. Insisti sul tempo risparmiato." },
    { role: "Tu", brief: "Non sei d'accordo: il cliente vuole capire le scelte. Rispondi con gentilezza e proponi di scrivere tu la prima versione." },
  ],
  recaps: [],
};

export const SAMPLE_WEEKS: WeekPack[] = [SAMPLE_WEEK, SAMPLE_WEEK_B1];
