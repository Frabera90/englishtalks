import type { Database, SocialPack, Topic } from "@/lib/types";

// Sample content for week 2026-W49, written by hand from verified sources so the
// Studio is never empty. Marked isSample: it was NOT produced by the engine.

const perfectionSocial: SocialPack = {
  linkedin: `Il capo perfezionista non ti fa solo lavorare di più. Ti fa lavorare anche quando sei malato.

Researchers from the University of East Anglia, Sheffield Hallam University and the University of Liverpool followed 483 employees in 102 teams over six months.

The finding: when a team sees its leader as a perfectionist — someone who sets unrealistic standards for others and criticises every shortcoming — people report more conflict between work and family. And that conflict is linked to presenteeism: showing up to work even when you're ill.

But perfectionism isn't always the villain. A University of Florida study of more than 350 employees and around 100 supervisors found that when employees' standards match their boss's expectations, they perform better and burn out less.

So maybe the real problem isn't high standards. It's unspoken ones.

3 espressioni da rubare
→ to set the bar high — alzare l'asticella
"Our manager sets the bar so high that nobody feels good enough."
→ to soldier on — stringere i denti e andare avanti
"I had a fever, but I soldiered on and joined the call."
→ to be on the same page — essere allineati
"Before we start, let's make sure we're on the same page about what 'done' means."

Have you ever worked for a perfectionist? Did it make you better — or just more tired?

Ne parliamo in inglese, in 5, con un tutor: [LINK_SESSIONI]`,
  carousel: {
    slides: [
      { kind: "cover", title: "My boss is a perfectionist.", body: "E chi ne paga il prezzo?" },
      { kind: "point", title: "483 employees. 102 teams. Six months.", body: "A UK study followed them to see what perfectionist leaders do to their people." },
      { kind: "point", title: "Work–family conflict went up.", body: "When teams saw their leader as a perfectionist, home and work started to clash." },
      { kind: "point", title: "And so did presenteeism.", body: "Working even when you're sick." },
      { kind: "point", title: "The twist", body: "When your standards match your boss's, you perform better and burn out less (University of Florida)." },
      { kind: "vocab", title: "set the bar high", body: "alzare l'asticella · soldier on = stringere i denti" },
      { kind: "vocab", title: "be on the same page", body: "essere allineati · cut someone some slack = essere meno severi" },
      { kind: "question", title: "Do high standards make teams better — or just more tired?", body: "Join the conversation — link in bio" },
    ],
    caption:
      "Il problema non sono gli standard alti. Sono quelli che nessuno dice ad alta voce. Two 2026 studies on perfectionist leaders, three expressions for your next meeting, one question to argue about.\n#englishtalks #leadership #futureofwork #worklife #businessenglish",
  },
  reel: {
    hook: "Your boss is a perfectionist. Here's what it costs you.",
    beats: [
      { start: 0, end: 2.5, voice: "", onScreen: "Your boss is a perfectionist. Here's what it costs you." },
      { start: 2.5, end: 9, voice: "Researchers followed 483 employees in UK teams for six months.", onScreen: "483 employees · 6 months" },
      { start: 9, end: 17, voice: "When people saw their leader as a perfectionist, they had more conflict between work and family…", onScreen: "work–family conflict ↑" },
      { start: 17, end: 24, voice: "…and they were more likely to soldier on — working even when they were sick.", onScreen: "presenteeism ↑" },
      { start: 24, end: 30, voice: "To soldier on. Useful phrase. Not a great habit.", onScreen: "to soldier on = stringere i denti" },
      { start: 30, end: 35, voice: "Have you ever soldiered on when you shouldn't have? Tell us in the comments.", onScreen: "Have you ever soldiered on?" },
    ],
    caption: "Expression of the day: to soldier on. Use it in English — not in real life. #englishtalks #leadership #worklife",
  },
  newsletter: {
    heading: "The hidden cost of a perfectionist boss",
    body: `High standards sound like a good thing. But a study by researchers at the University of East Anglia, Sheffield Hallam University and the University of Liverpool suggests they can come with a price. Following 483 employees in 102 teams over six months, they found that when a team perceives its leader as a perfectionist — setting unrealistic standards for others and criticising shortcomings — employees experience more conflict between work and family life. That conflict, in turn, is linked to presenteeism: coming to work even when you're unwell.

There is a more hopeful side. A University of Florida study found that perfectionism hurts much less when expectations are aligned: employees whose standards matched their supervisor's performed better, burned out less and were more satisfied with their jobs. The lesson for leaders might be simple: say your standards out loud.`,
  },
};

const perfection: Topic = {
  id: "t-perfectionist-boss",
  title: "The perfectionist boss: high standards or hidden costs?",
  area: "work",
  levels: ["B2"],
  week: "2026-W49",
  createdAt: "2026-11-30T12:00:00.000Z",
  isSample: true,
  steps: { research: "done", learning: "done", social: "done", qc: "done" },
  brief: {
    angle: "High standards aren't the problem — unspoken ones are.",
    summary:
      "A longitudinal study of 483 employees in 102 UK teams links leaders perceived as perfectionists to more work–family conflict and, through it, to presenteeism. A separate University of Florida study finds perfectionism is far less harmful when employees' standards match their supervisors' expectations.",
    keyFacts: [
      { fact: "483 employees in 102 teams in UK universities and colleges were surveyed three times over six months.", sourceUrl: "https://shura.shu.ac.uk/37848/" },
      { fact: "Perceived leader perfectionism was linked to higher work–family conflict, which was linked to presenteeism.", sourceUrl: "https://www.uea.ac.uk/about/news/article/perfectionist-leaders-may-drive-employees-to-work-while-ill" },
      { fact: "When employees' standards matched supervisors' expectations, they performed better, burned out less and were more satisfied (350+ employees, ~100 supervisors).", sourceUrl: "https://warrington.ufl.edu/news/work-perfectionism-expectations" },
    ],
    debateQuestions: [
      "Is it better to work for someone whose standards are too high or too low?",
      "Should managers write down what 'good enough' means?",
      "Is working while ill a sign of commitment or a sign of a problem?",
    ],
    sources: [
      { title: "Perfectionist leaders may drive employees to work while ill", url: "https://www.uea.ac.uk/about/news/article/perfectionist-leaders-may-drive-employees-to-work-while-ill", publisher: "University of East Anglia" },
      { title: "The perfect storm: How leader perfectionism fuels employee work-family conflict and presenteeism", url: "https://shura.shu.ac.uk/37848/", publisher: "Work & Stress (Sheffield Hallam repository)", date: "2026" },
      { title: "Work perfectionism and expectations", url: "https://warrington.ufl.edu/news/work-perfectionism-expectations", publisher: "UF Warrington College of Business", date: "2026-04-08" },
    ],
  },
  learning: {
    B2: {
      level: "B2",
      title: "When good enough is never good enough",
      standfirst: "Perfectionist bosses can push teams to excellence — or to working through the flu. New research suggests the difference lies in what goes unsaid.",
      readingMinutes: 4,
      article: `Most of us have met one: the manager who sends back a slide because the font is a point too small, who rewrites your email before it goes out, who says "nearly there" about work you thought was finished. Perfectionist leaders are often admired. They set the bar high, and sometimes the results are brilliant. But what does that pressure do to the people on the receiving end?

A team of researchers from the University of East Anglia, Sheffield Hallam University and the University of Liverpool decided to find out. They surveyed 483 employees working in 102 teams at UK universities and colleges, three times over six months. They weren't measuring whether leaders actually were perfectionists — they were measuring whether their teams saw them that way.

The pattern was clear. In teams that perceived their leader as a perfectionist — someone who imposes unrealistic standards on others and criticises shortcomings — employees reported more conflict between work and family life. Evenings got shorter, weekends got busier, and home started to feel like an extension of the office. That conflict, in turn, was linked to presenteeism: coming to work, or logging on, even when you are ill. In other words, people soldiered on when they should have stayed in bed.

It would be easy to conclude that perfectionism is simply bad for teams. Another study, from the University of Florida, suggests the picture is more complicated. Looking at more than 350 employees and around 100 supervisors, researchers found that what matters is alignment. When an employee's own standards matched what their supervisor expected, they performed better, burned out less and were more satisfied with their jobs. The damage came from the gap — when one person was aiming for perfect and the other for "good enough", or the other way round.

That points to a surprisingly practical idea. Many teams never say out loud what "done" actually means. Is a first draft supposed to be rough or polished? Is a two-hour delay acceptable if the result is better? When those expectations stay unspoken, people fill the silence with worry, and worry tends to round up.

So perhaps the real question isn't whether your boss has high standards. It's whether you are on the same page about them.`,
      podcast: {
        title: "Episode 1 — The perfectionist boss",
        hostName: "Anna",
        guestName: "Marco",
        lines: [
          { speaker: "host", text: "Welcome to English Talks. I'm Anna, and today Marco and I are talking about a type of boss we've probably all worked with: the perfectionist." },
          { speaker: "guest", text: "Ah yes. The one who sends your presentation back three times because the colours aren't quite right." },
          { speaker: "host", text: "Exactly. And there's some new research on this. A team from three UK universities followed almost five hundred employees for six months." },
          { speaker: "guest", text: "And what did they find? That everyone was exhausted?" },
          { speaker: "host", text: "Pretty much. When people saw their leader as a perfectionist, they had more conflict between work and family. And that led to something called presenteeism." },
          { speaker: "guest", text: "Presenteeism — that's when you go to work even though you're sick, right?" },
          { speaker: "host", text: "Right. You soldier on. You join the call with a fever because you don't want to let anyone down." },
          { speaker: "guest", text: "I have to admit, I've done that. More than once." },
          { speaker: "host", text: "Haven't we all? But here's the interesting part. Another study, from the University of Florida, says perfectionism isn't always the problem." },
          { speaker: "guest", text: "Really? So what is?" },
          { speaker: "host", text: "The gap. When your standards and your boss's standards match, people actually perform better and burn out less." },
          { speaker: "guest", text: "So it's not about having high standards. It's about being on the same page." },
          { speaker: "host", text: "That's it. Which makes me think: how many teams actually say out loud what 'done' means?" },
          { speaker: "guest", text: "Almost none, in my experience. We just guess — and we usually guess too high." },
          { speaker: "host", text: "So here's your question for this week: is it better to work for someone whose standards are too high, or too low? Bring your answer to the session." },
        ],
      },
      vocabulary: [
        { term: "perfectionist", meaning: "a person who wants everything to be perfect and is unhappy with anything less", translation: "perfezionista", example: "Perfectionist leaders are often admired." },
        { term: "shortcoming", meaning: "a fault or weakness that makes something less successful", translation: "mancanza, difetto", example: "They criticise every shortcoming." },
        { term: "presenteeism", meaning: "working when you are ill or not productive, instead of taking time off", translation: "presenzialismo (lavorare da malati)", example: "That conflict was linked to presenteeism." },
        { term: "on the receiving end", meaning: "being the person who experiences something, often something unpleasant", translation: "chi subisce", example: "What does that pressure do to the people on the receiving end?" },
        { term: "to burn out", meaning: "to become exhausted because of too much work or stress", translation: "esaurirsi, andare in burnout", example: "They performed better and burned out less." },
        { term: "alignment", meaning: "agreement between people about goals or expectations", translation: "allineamento", example: "What matters is alignment." },
        { term: "to round up", meaning: "to increase a number to the next level; here, to assume the worst", translation: "arrotondare per eccesso", example: "Worry tends to round up." },
        { term: "unspoken", meaning: "understood or felt but not said", translation: "non detto, implicito", example: "When those expectations stay unspoken, people worry." },
      ],
      expressions: [
        { phrase: "to set the bar high", usage: "to have very high standards or expectations", translation: "alzare l'asticella" },
        { phrase: "to soldier on", usage: "to continue despite difficulty, illness or tiredness", translation: "stringere i denti e andare avanti" },
        { phrase: "to be on the same page", usage: "to agree and understand things in the same way", translation: "essere allineati" },
        { phrase: "nearly there", usage: "almost finished (often said politely when something isn't finished)", translation: "ci siamo quasi" },
      ],
      exercises: [
        { type: "multiple_choice", question: "What did the UK researchers actually measure about leaders?", options: ["Whether leaders were really perfectionists", "Whether teams saw their leader as a perfectionist", "How many hours leaders worked", "Leaders' own levels of stress"], answer: 1, explanation: "They measured how teams perceived their leaders, not the leaders' real personality." },
        { type: "true_false", question: "According to the article, presenteeism means taking extra days off when you are ill.", options: ["True", "False"], answer: 1, explanation: "It's the opposite: working or logging on even when you are ill." },
        { type: "multiple_choice", question: "According to the University of Florida study, when does perfectionism do the most damage?", options: ["When both people aim for perfection", "When nobody has high standards", "When the employee's and supervisor's standards don't match", "When teams work remotely"], answer: 2, explanation: "The damage came from the gap between the employee's and the supervisor's standards." },
        { type: "true_false", question: "The article suggests teams should say out loud what \"done\" means.", options: ["True", "False"], answer: 0, explanation: "Unspoken expectations make people worry and 'round up'." },
      ],
      prep: {
        warmUp: [
          "Describe the most demanding boss or teacher you've had. What did they expect?",
          "Are you a perfectionist? In what areas of your life?",
        ],
        discussion: [
          "Is it better to work for someone whose standards are too high or too low? Why?",
          "Have you ever soldiered on when you should have stopped? What happened?",
          "Should teams write down what 'good enough' means for each task?",
          "Can high standards and well-being go together?",
        ],
        rolePlay: [
          { title: "The third revision", setup: "A: You're a manager who wants one more round of changes on a report. B: You think the report is already good enough and you're exhausted. Find an agreement." },
          { title: "Defining done", setup: "In pairs, agree on what 'done' means for a new team project: deadline, quality, who signs off." },
        ],
      },
    },
  },
  social: perfectionSocial,
  qc: { passed: true, checkedAt: "2026-11-30T13:30:00.000Z", issues: [{ severity: "note", where: "Fonti", message: "Contenuto di esempio verificato a mano sulle fonti citate." }] },
};

const aiBrands: Topic = {
  id: "t-ai-brands",
  title: "Why do all AI brands look the same?",
  area: "design",
  levels: ["B2"],
  week: "2026-W49",
  createdAt: "2026-11-30T12:01:00.000Z",
  isSample: true,
  steps: { research: "done", learning: "todo", social: "done", qc: "done" },
  brief: {
    angle: "When a whole category looks alike, the bold move is to stop looking like tech.",
    summary:
      "Amsterdam agency Verve rebranded Helsinki AI startup Zero (CRM software). Instead of the dark-mode, crypto-adjacent look common among AI-native rivals, it built a world of fossils, cracked earth and cave art around the line 'Make CRM history'. The idea came from a fossilised typewriter sculpture seen at Helsinki's Amos Rex museum during a flight delay.",
    keyFacts: [
      { fact: "Zero is a Helsinki AI startup in CRM; the rebrand is by Amsterdam agency Verve.", sourceUrl: "https://www.creativeboom.com/news/whats-the-answer-to-a-sea-of-lookalike-ai-brands-a-fossilised-typewriter-a-flight-delay-and-some-hand-drawn-cave-art-of-course/" },
      { fact: "The concept started from a fossilised typewriter sculpture at the Amos Rex museum, seen during a flight delay.", sourceUrl: "https://www.creativeboom.com/news/whats-the-answer-to-a-sea-of-lookalike-ai-brands-a-fossilised-typewriter-a-flight-delay-and-some-hand-drawn-cave-art-of-course/" },
    ],
    debateQuestions: ["Should tech brands stop looking like tech?", "Is it risky for a startup to look different from its category?"],
    sources: [
      { title: "What's the answer to a sea of lookalike AI brands?", url: "https://www.creativeboom.com/news/whats-the-answer-to-a-sea-of-lookalike-ai-brands-a-fossilised-typewriter-a-flight-delay-and-some-hand-drawn-cave-art-of-course/", publisher: "Creative Boom", date: "2026-11-24" },
    ],
  },
  learning: {},
  social: {
    linkedin: `Apri il sito di dieci startup di AI. Sfondo scuro, look da crypto. Sembrano tutte la stessa azienda.

That was the challenge for Verve, an Amsterdam creative agency, when it rebranded Zero — a Helsinki AI startup building CRM software. As Creative Boom reports, most AI-native competitors share the same dark-mode, crypto-flavoured style.

The idea came from an unlikely place. Stuck during a flight delay, a creative director saw a sculpture of a fossilised typewriter at Helsinki's Amos Rex museum.

That became the concept: old CRM tools are shown as Stone Age relics — cracked earth, fossilised objects, hand-drawn cave art of frustrated salespeople. Zero is the extinction event. The tagline: "Make CRM history."

Verve's Walewijn den Boer put it simply: "Brand is what differentiates." When a whole category speaks the same visual language, the boldest move is often the least "techy" one.

3 espressioni da rubare
→ to stand out from the crowd — distinguersi dalla massa
→ to play it safe — non rischiare
→ to make something history — renderlo una cosa del passato

Should tech brands stop looking like tech? Which brand stands out for you right now?

Ne parliamo in inglese, in 5, con un tutor: [LINK_SESSIONI]`,
    carousel: {
      slides: [
        { kind: "cover", title: "Why do all AI brands look the same?", body: "E come si esce dal mucchio" },
        { kind: "point", title: "Dark mode. Crypto vibes.", body: "Most AI startups share one visual language." },
        { kind: "point", title: "Zero wanted out.", body: "The Helsinki AI startup asked Amsterdam agency Verve to break the pattern." },
        { kind: "point", title: "The spark", body: "A fossilised typewriter sculpture, spotted during a flight delay." },
        { kind: "point", title: "Make CRM history.", body: "Old CRM tools as Stone Age fossils. Zero as the extinction event." },
        { kind: "vocab", title: "stand out from the crowd", body: "distinguersi dalla massa · play it safe = non rischiare" },
        { kind: "vocab", title: "a bold move", body: "una mossa coraggiosa · make something history = renderlo passato" },
        { kind: "question", title: "Should tech brands stop looking like tech?", body: "Join the conversation — link in bio" },
      ],
      caption:
        "Quando tutti si somigliano, la scelta più coraggiosa è non sembrare \"tech\". The story of Zero's rebrand by Verve, plus four expressions to talk about branding in English. Source: Creative Boom.\n#englishtalks #branding #brandidentity #graphicdesign",
    },
    reel: {
      hook: "Name one AI brand that doesn't look like this.",
      beats: [
        { start: 0, end: 2.5, voice: "", onScreen: "Name one AI brand that doesn't look like this." },
        { start: 2.5, end: 8, voice: "Dark backgrounds, crypto vibes… most AI brands play it safe.", onScreen: "playing it safe" },
        { start: 8, end: 16, voice: "So when Helsinki startup Zero rebranded, its agency went the other way: fossils, cracked earth and cave drawings.", onScreen: "fossils · cave art" },
        { start: 16, end: 22, voice: "The message? Old software is going extinct. Their tagline: Make CRM history.", onScreen: "\"Make CRM history.\"" },
        { start: 22, end: 26, voice: "", onScreen: "to play it safe = non rischiare" },
        { start: 26, end: 30, voice: "Would you play it safe — or make a bold move? Tell us below.", onScreen: "Safe or bold?" },
      ],
      caption: "Expression of the day: to play it safe. #englishtalks #branding #design",
    },
    newsletter: {
      heading: "Why do all AI brands look the same?",
      body: `Dark mode and a whiff of crypto. As Creative Boom points out, many AI startups have ended up with the same visual identity. When Helsinki startup Zero, which builds CRM software, asked Amsterdam agency Verve for a rebrand, the team chose the opposite direction.

The spark came during a flight delay, when a creative director saw a sculpture of a fossilised typewriter at the Amos Rex museum. The result is a brand world of cracked earth, fossilised tools and hand-drawn cave art showing the frustrations of old CRM software. Zero is the extinction event, summed up in the line "Make CRM history." In a crowded category, the boldest choice was to look less like technology.`,
    },
  },
  qc: { passed: true, checkedAt: "2026-11-30T13:30:00.000Z", issues: [{ severity: "note", where: "LinkedIn", message: "Unica citazione: 4 parole, attribuita (Walewijn den Boer, Verve)." }] },
};

const analog: Topic = {
  id: "t-going-analog",
  title: "Going analog: why Gen Z is buying vinyl and film",
  area: "culture",
  levels: ["B2"],
  week: "2026-W49",
  createdAt: "2026-11-30T12:02:00.000Z",
  isSample: true,
  steps: { research: "done", learning: "todo", social: "done", qc: "done" },
  brief: {
    angle: "Not a rejection of technology, but a search for slow, physical, imperfect experiences.",
    summary:
      "Gen Z is reviving vinyl, film cameras and print. A Key Production survey found 59% of 18–24-year-olds had listened to music on vinyl, CDs or cassettes; in the US, 44 million vinyl albums were sold in 2024 versus 33 million CDs. Yet 94% of US Gen Z own a smartphone (CTA, 2026).",
    keyFacts: [
      { fact: "59% of 18–24-year-olds listened to music on vinyl, CDs or cassettes (Key Production survey).", sourceUrl: "https://www.consumeraffairs.com/news/gen-z-is-looking-back-to-move-forward-080626.html" },
      { fact: "US: 44 million vinyl albums vs 33 million CDs bought in 2024 (RIAA).", sourceUrl: "https://www.consumeraffairs.com/news/gen-z-is-looking-back-to-move-forward-080626.html" },
      { fact: "94% of US Gen Z own a smartphone (CTA 2026).", sourceUrl: "https://www.tribuneindia.com/news/entertainment/2026-why-gen-z-is-going-back-to-analog/" },
    ],
    debateQuestions: ["What analog habit would you bring back?", "Is the analog trend real or just aesthetic?"],
    sources: [
      { title: "Gen Z is looking back to move forward", url: "https://www.consumeraffairs.com/news/gen-z-is-looking-back-to-move-forward-080626.html", publisher: "ConsumerAffairs", date: "2026-08-06" },
      { title: "2026: Why Gen Z is going back to analog", url: "https://www.tribuneindia.com/news/entertainment/2026-why-gen-z-is-going-back-to-analog/", publisher: "The Tribune" },
    ],
  },
  learning: {},
  social: {
    linkedin: `La generazione cresciuta con lo smartphone in mano compra vinili e rullini. Nostalgia? Non proprio.

Gen Z is reviving technology that was declared dead. As ConsumerAffairs reports, a survey by UK music-packaging company Key Production found that 59% of 18–24-year-olds had listened to music on vinyl, CDs or cassettes — the highest share of any age group. In the US, RIAA figures show 44 million vinyl albums sold in 2024, against 33 million CDs.

It's not a rejection of technology. A 2026 CTA study found that 94% of US Gen Z own a smartphone. It's a search for things that are slow, physical and a little imperfect.

There's even a word for it: anemoia — nostalgia for a time you never lived.

3 espressioni da rubare
→ old-school — vecchio stile
→ to unplug — staccare la spina
→ digital fatigue — stanchezza da schermo

What's one analog habit you'd never give up — or one you'd like to bring back?

Ne parliamo in inglese, in 5, con un tutor: [LINK_SESSIONI]`,
    carousel: {
      slides: [
        { kind: "cover", title: "The smartphone generation is buying vinyl.", body: "Perché il futuro sembra il passato" },
        { kind: "point", title: "59%", body: "of 18–24-year-olds have listened to music on vinyl, CDs or cassettes (Key Production)." },
        { kind: "point", title: "44M vs 33M", body: "Vinyl albums vs CDs bought in the US in 2024 (RIAA)." },
        { kind: "point", title: "Not anti-tech", body: "94% of US Gen Z still own a smartphone (CTA, 2026)." },
        { kind: "vocab", title: "old-school", body: "vecchio stile · to unplug = staccare la spina" },
        { kind: "vocab", title: "anemoia", body: "nostalgia per un'epoca mai vissuta" },
        { kind: "question", title: "Which analog habit would you bring back?", body: "Join the conversation — link in bio" },
      ],
      caption: "Vinili, rullini, riviste di carta: non è nostalgia, è voglia di lentezza. Four words to talk about it in English.\n#englishtalks #analog #filmphotography #vinyl",
    },
    reel: {
      hook: "There's a word for missing a time you never lived.",
      beats: [
        { start: 0, end: 2.5, voice: "", onScreen: "There's a word for missing a time you never lived." },
        { start: 2.5, end: 7, voice: "Vinyl, film cameras, flip phones. Gen Z is bringing them back.", onScreen: "vinyl · film · flip phones" },
        { start: 7, end: 14, voice: "In the US, people bought more vinyl albums than CDs in 2024.", onScreen: "44M vinyl > 33M CDs" },
        { start: 14, end: 21, voice: "Some call it anemoia: nostalgia for a time you never lived.", onScreen: "anemoia" },
        { start: 21, end: 26, voice: "", onScreen: "anemoia = nostalgia per un'epoca mai vissuta" },
        { start: 26, end: 30, voice: "What would you bring back from the past? Tell us below.", onScreen: "What would you bring back?" },
      ],
      caption: "Word of the day: anemoia. Have you ever felt it? #englishtalks #analog #culture",
    },
    newsletter: {
      heading: "Going analog",
      body: `The generation that grew up with smartphones is buying vinyl. According to a Key Production survey reported by ConsumerAffairs, 59% of 18–24-year-olds had listened to music on vinyl, CDs or cassettes — more than any other age group. In the US, 44 million vinyl albums were sold in 2024, compared with 33 million CDs.

This isn't a rejection of technology: a 2026 CTA study found that 94% of US Gen Z own a smartphone. It looks more like a search for balance — slower, physical, imperfect experiences alongside a digital life.`,
    },
  },
  qc: { passed: true, checkedAt: "2026-11-30T13:30:00.000Z", issues: [] },
};

export const seed: Database = {
  topics: [perfection, aiBrands, analog],
  calendar: [
    { id: "c1", topicId: null, channel: "newsletter", title: "The English Brief #1 — Perfect bosses, fossil brands & vinyl", publishAt: "2026-12-03T06:30:00.000Z", status: "scheduled" },
    { id: "c2", topicId: perfection.id, channel: "linkedin", title: "The perfectionist boss", publishAt: "2026-12-03T07:30:00.000Z", status: "scheduled" },
    { id: "c3", topicId: perfection.id, channel: "instagram_carousel", title: "The perfectionist boss", publishAt: "2026-12-03T11:30:00.000Z", status: "scheduled" },
    { id: "c4", topicId: perfection.id, channel: "instagram_reel", title: "The perfectionist boss", publishAt: "2026-12-03T17:30:00.000Z", status: "scheduled" },
    { id: "c5", topicId: aiBrands.id, channel: "linkedin", title: "Why do all AI brands look the same?", publishAt: "2026-12-04T07:30:00.000Z", status: "scheduled" },
    { id: "c6", topicId: aiBrands.id, channel: "instagram_carousel", title: "Why do all AI brands look the same?", publishAt: "2026-12-04T11:30:00.000Z", status: "scheduled" },
    { id: "c7", topicId: aiBrands.id, channel: "instagram_reel", title: "Why do all AI brands look the same?", publishAt: "2026-12-05T17:30:00.000Z", status: "scheduled" },
    { id: "c8", topicId: analog.id, channel: "instagram_carousel", title: "Going analog", publishAt: "2026-12-06T11:30:00.000Z", status: "scheduled" },
    { id: "c9", topicId: analog.id, channel: "instagram_reel", title: "Going analog", publishAt: "2026-12-07T17:30:00.000Z", status: "scheduled" },
    { id: "c10", topicId: analog.id, channel: "linkedin", title: "Going analog", publishAt: "2026-12-08T07:30:00.000Z", status: "scheduled" },
  ],
};
