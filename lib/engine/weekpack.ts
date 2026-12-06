import "server-only";
import { z } from "zod";
import { SOCIAL_MODEL, callJSON } from "./claude";
import { packWords } from "@/lib/glossary";
import { seasonById } from "@/data/curriculum";
import { getWeekPack, saveWeekPack, updateWeekPack } from "@/lib/store";
import type { PackLevel, Recap, WeekPack } from "@/lib/types";

// Generates one week of the programme: the week's audio script, the phrase kit,
// exercises, session questions, the tutor's minute-by-minute guide and role cards.
// Also drafts a participant's recap from the tutor's notes.

const SYSTEM = `You write the weekly materials of English Talks: small groups (max 5, same level; people book the weekly themes they like) of Italian professionals aged 25–45, level B1–B2, who practise speaking English about work and the professional world with a tutor.
What we sell: "In Italian you know what to say. Here you learn to say it in English too." The core fear is being judged and sounding less competent in English.

METHOD — every week has one theme and one conversation move. Participants listen to the week's audio (a 7–9 minute dialogue), study a phrase kit, then speak for 60 minutes with their group.

VOICE
- Warm, smart, a little witty. Never a textbook, never corporate jargon. Realistic workplace situations an Italian professional would recognise.
- Dialogues: the host is a woman and the guest is a man (they are voiced by a female and a male voice), with international first names that suit their roles. Two named characters with distinct views, natural turn-taking, the move used visibly 4–6 times. No facts, statistics, companies or quotes presented as real.
- Italian text (translations, notes, instructions for the tutor) in natural Italian, short sentences.
- Themes come from professional life and everything around it (work, careers, money and cost of living, tech and AI, wellbeing, the wider world). Keep them curious and open; avoid party politics, religion and anything that divides people into camps.
- Homework is light on purpose: about 30 minutes a week, plus optional extras.

OUTPUT
- Reply with ONLY one JSON object inside a \`\`\`json code block, matching the requested shape exactly.`;

const LEVEL: Record<PackLevel, string> = {
  B1: "CEFR B1, kept easy: short sentences (average ≤ 10 words), one idea per sentence, the 2,000 most common English words plus the week's kit, present/past simple, present perfect, a few common phrasal verbs, no idioms. Audio dialogue 1,000–1,150 words in 45–60 lines (about 7 minutes at a calm pace).",
  B2: "CEFR B2, kept clear: natural but plain sentences (average ≤ 14 words), common words, at most 2 idioms explained by context, hedging. Audio dialogue 1,300–1,500 words in 45–60 lines (about 8 minutes).",
};

const PackSchema = z.object({
  episode: z.object({
    title: z.string(),
    summary: z.string(),
    hostName: z.string(),
    guestName: z.string(),
    lines: z.array(z.object({ speaker: z.enum(["host", "guest"]), text: z.string() })).min(30),
  }),
  kit: z.object({
    phrases: z.array(z.object({ en: z.string(), it: z.string(), use: z.string() })).min(6),
    words: z.array(z.object({ en: z.string(), it: z.string() })).min(4),
    mistakes: z.array(z.object({ wrong: z.string(), right: z.string(), why: z.string() })).min(3),
  }),
  exercises: z
    .array(
      z.object({
        type: z.enum(["multiple_choice", "true_false"]),
        question: z.string(),
        options: z.array(z.string()).min(2),
        answer: z.number().int().min(0),
        explanation: z.string(),
        section: z.enum(["ascolto", "mossa", "errori", "parole"]).optional(),
      }),
    )
    .min(3),
  questions: z.array(z.string()).length(3),
  tutorGuide: z.array(z.object({ minute: z.string(), title: z.string(), instructions: z.string() })).min(4),
  roleCards: z.array(z.object({ role: z.string(), brief: z.string() })).min(2),
  reading: z.object({
    title: z.string(),
    text: z.string().min(400),
    glossary: z.array(z.object({ en: z.string(), it: z.string() })).min(3),
  }),
  voicePrompt: z.string(),
  modelAnswers: z.array(z.string()).length(3).optional(),
});

export function parsePackId(id: string) {
  const m = /^(s[123])-w([1-8])-(b1|b2)$/.exec(id);
  if (!m) return null;
  const season = seasonById(m[1]);
  const week = season?.weeks.find((w) => w.n === Number(m[2]));
  if (!season || !week) return null;
  return { season, week, level: m[3].toUpperCase() as PackLevel };
}

export type GeneratePart = "episode" | "materials" | "exercises" | "simplify" | "glossary";

function context(id: string) {
  const parsed = parsePackId(id);
  if (!parsed) throw new Error(`Settimana non valida: ${id}`);
  const { season, week, level } = parsed;
  const prev = season.weeks.filter((w) => w.n < week.n).map((w) => w.move).join(", ") || "none";
  const brief = `SEASON ${season.id.toUpperCase()} · "${season.title}" (${season.it}) — by the end: ${season.promise}
WEEK ${week.n} of 8
THEME: ${week.topic}
TERRITORY: ${week.territory}
MOVE OF THE WEEK: ${week.moveEn} (${week.move})
AUDIO IDEA: ${week.episode}
SAMPLE PHRASES FOR THE MOVE: ${week.phrases.join(" | ")}
MOVES ALREADY PRACTISED THIS SEASON: ${prev}
LEVEL: ${LEVEL[level]}${season.cast ? `
CAST (always and only these two people, with these exact names — they are the same in every week of the season, like a series):
- host: ${season.cast.host.name} — ${season.cast.host.bio}
- guest: ${season.cast.guest.name} — ${season.cast.guest.bio}
SEASON ARC: ${season.cast.arc}` : ""}`;
  return { ...parsed, brief };
}

const EX_SPEC = `[ 9 items, about 10 minutes in all, in this order and with "section":
      3 × "ascolto": understanding of the audio above (who, what, why; one about the final twist); multiple_choice or true_false;
      3 × "mossa": practise the move — pick the most natural line for a short work situation, spot the line that is too blunt or too formal, complete a sentence with the right phrase of the kit;
      2 × "errori": pick the correct sentence among versions with the typical Italian mistakes of the kit (calques, prepositions, false friends);
      1 × "parole": the meaning of a theme word or chunk heard in the audio, in context.
    "multiple_choice" has 3 options (sometimes 4), "true_false" has options ["True","False"]; vary the position of the right answer; "answer" = its index; "explanation" in Italian, one or two short sentences that teach something, not just "è giusta". Questions in English, short; no trick questions ]`;

const EpisodeOnly = PackSchema.pick({ episode: true });
const MaterialsOnly = PackSchema.omit({ episode: true });

/**
 * Writes the week in two steps, each well inside the 5-minute limit of a request:
 * "episode" (the long audio script) and then "materials" (kit, exercises, questions, tutor guide, reading),
 * which are written knowing the script. Without a part, does both.
 */
export async function generateWeekPack(id: string, part?: GeneratePart): Promise<WeekPack> {
  if (!part) {
    await generateWeekPack(id, "episode");
    return generateWeekPack(id, "materials");
  }
  const { season, week, level, brief } = context(id);
  const existing = await getWeekPack(id);

  if (part === "episode") {
    const earlier: string[] = [];
    for (const w of season.weeks.filter((x) => x.n < week.n)) {
      const p = await getWeekPack(`${season.id}-w${w.n}-${level.toLowerCase()}`).catch(() => undefined);
      if (p?.episode?.summary && !p.isSample) earlier.push(`- Week ${w.n} (${w.topic}): ${p.episode.summary}`);
    }
    const prompt = `Write the week's audio script.

${brief}
${season.cast ? `
STORY SO FAR (same characters, earlier weeks of this level; keep it consistent, at most one light reference to an earlier week):
${earlier.join("\n") || "- This is the first week: they have never met."}
` : ""}
Return:
{
  "episode": { "title": "English", "summary": "one line in Italian", "hostName": "first name", "guestName": "first name", "lines": [{ "speaker": "host"|"guest", "text": "…" }] }
}
THE AUDIO is the heart of the week's homework, so it is long (see LEVEL for words and lines) and built in three moments, like a real story:
  1. the situation: how the conversation starts, who they are, what is at stake;
  2. the real conversation: they push each other, change topic a little, tell a short anecdote each, use the move many times (8–12) in different forms;
  3. a later moment (lunch, the next day, a call): the situation moves on and they come back to the theme with a final twist.
Mark the change of moment inside the lines naturally (e.g. "So… about what you said yesterday"), never with narration. Lines vary in length (2 to 40 words); real people interrupt, agree, joke.`;
    const { data } = await callJSON({ system: SYSTEM, prompt, schema: EpisodeOnly, maxTokens: 8000 });
    const pack: WeekPack = existing
      ? { ...existing, isSample: false, status: "draft", updatedAt: new Date().toISOString(), episode: { ...data.episode, audioUrl: undefined, timings: undefined } }
      : {
          id, season: season.id, week: week.n, level, status: "draft", updatedAt: new Date().toISOString(),
          episode: data.episode,
          kit: { phrases: [], words: [], mistakes: [] }, exercises: [], questions: [], tutorGuide: [], roleCards: [], recaps: [],
        };
    await saveWeekPack(pack);
    return pack;
  }

  if (!existing?.episode?.lines?.length) throw new Error("Prima serve il copione dell'audio.");
  if (part === "simplify") {
    // Same story, same lines and speakers, easier English: the listening exercises stay valid.
    const numbered = existing.episode.lines.map((l, i) => `${i + 1}. ${l.speaker === "host" ? existing.episode.hostName : existing.episode.guestName}: ${l.text}`).join("\n");
    const prompt = `Rewrite this dialogue in simpler English for Italian learners at ${level}. It must be easy to follow when listening once.

RULES
- Keep exactly ${existing.episode.lines.length} lines, in the same order, with the same speaker for each line.
- Keep the story, the facts, the names, the numbers and the jokes, so questions about the content still have the same answers.
- Keep these phrases of the week word for word wherever they appear: ${existing.kit.phrases.map((p) => `"${p.en}"`).join(", ")}.
- Aim for the feel of BBC Learning English podcasts for learners: clear, friendly, unhurried, every sentence easy to catch at the first listen.
- ${level === "B1" ? "Short sentences (average 7–9 words, never more than 15), one idea per sentence, only very common everyday words (A2–B1), simple tenses, no idioms, no phrasal verbs except the most common (find out, look for, go on). When a less common word is needed, the other speaker repeats or explains it naturally (\"A deadline? You mean the last day to finish it?\")." : "Plain sentences (average 10–12 words, never more than 20), common words (B1–B2), no idioms, few phrasal verbs. When a less common word is needed, it is explained naturally in the conversation."}
- Lines can be split into two short sentences instead of one long one.
- Sound natural and warm, like two colleagues talking calmly; keep contractions. Each line may be a little shorter, never longer.

THE DIALOGUE:
${numbered}

Return: { "lines": ["text of line 1", "text of line 2", …] } (only the spoken text, no names, no numbers).`;
    const { data } = await callJSON({ system: SYSTEM, prompt, schema: z.object({ lines: z.array(z.string()) }), maxTokens: 8000, model: SOCIAL_MODEL });
    if (data.lines.length !== existing.episode.lines.length) throw new Error(`Il dialogo semplificato ha ${data.lines.length} battute invece di ${existing.episode.lines.length}: riprova.`);
    const pack: WeekPack = {
      ...existing,
      episode: { ...existing.episode, lines: existing.episode.lines.map((l, i) => ({ ...l, text: data.lines[i].trim() || l.text })), audioUrl: undefined, timings: undefined },
      glossary: undefined,
      simplifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveWeekPack(pack);
    return pack;
  }

  if (part === "glossary") {
    const words = packWords(existing);
    const texts = [...existing.episode.lines.map((l) => l.text), ...existing.questions, existing.reading?.text ?? ""].join("\n");
    const chunks: string[][] = [];
    for (let i = 0; i < words.length; i += 300) chunks.push(words.slice(i, i + 300));
    const results = await Promise.all(chunks.map(async (chunk) => {
      const prompt = `Translate English words into Italian, as they are used in the texts below (Italian learners will tap a word to see its meaning).

THE TEXTS:
${texts}

THE WORDS (exact forms from the texts):
${chunk.join(", ")}

For each word give the Italian meaning it has in these texts: 1–3 words, the matching Italian form (e.g. "went" → "è andato/andò", "meetings" → "riunioni"). Return every word, same spelling.
Return: { "g": [["word", "traduzione"], …] }`;
      const { data } = await callJSON({ system: SYSTEM, prompt, schema: z.object({ g: z.array(z.tuple([z.string(), z.string()])) }), maxTokens: 6000, model: SOCIAL_MODEL });
      return data.g;
    }));
    const glossary: Record<string, string> = {};
    for (const [w, it] of results.flat()) if (w && it) glossary[w.toLowerCase().replace(/’/g, "'")] = it;
    const pack: WeekPack = { ...existing, glossary, updatedAt: new Date().toISOString() };
    await saveWeekPack(pack);
    return pack;
  }

  if (part === "exercises") {
    const script = existing.episode.lines.map((l) => `${l.speaker === "host" ? existing.episode.hostName : existing.episode.guestName}: ${l.text}`).join("\n");
    const prompt = `Rewrite only the exercises of this week's pack.

${brief}

THE AUDIO SCRIPT:
${script}

THE KIT: phrases ${existing.kit.phrases.map((p) => p.en).join(" | ")}; words ${existing.kit.words.map((w) => w.en).join(" | ")}; typical mistakes ${existing.kit.mistakes.map((m) => `${m.wrong} → ${m.right}`).join(" | ")}

Return: { "exercises": ${EX_SPEC} }`;
    const { data } = await callJSON({ system: SYSTEM, prompt, schema: PackSchema.pick({ exercises: true }), maxTokens: 5000, model: SOCIAL_MODEL });
    const pack: WeekPack = { ...existing, exercises: data.exercises.filter((e) => e.answer < e.options.length), updatedAt: new Date().toISOString() };
    await saveWeekPack(pack);
    return pack;
  }
  const script = existing.episode.lines.map((l) => `${l.speaker === "host" ? existing.episode.hostName : existing.episode.guestName}: ${l.text}`).join("\n");
  const prompt = `Write the rest of this week's pack. The audio script is already written: build on it.

${brief}

THE AUDIO SCRIPT ("${existing.episode.title}", ${existing.episode.hostName} and ${existing.episode.guestName}):
${script}

Return:
{
  "kit": {
    "phrases": [{ "en": "phrase for the move", "it": "traduzione naturale", "use": "quando usarla, in italiano, una riga" }],   // 8–10, include the sample phrases and the ones used in the audio
    "words": [{ "en": "theme word or chunk", "it": "traduzione" }],   // 5, preferably heard in the audio
    "mistakes": [{ "wrong": "typical Italian mistake for this move or theme", "right": "correct version", "why": "spiegazione in italiano, una riga" }]   // 3–4
  },
  "exercises": ${EX_SPEC},
  "questions": [ exactly 3 open questions for the session, in English, about the theme, that invite disagreement or stories ],
  "tutorGuide": [ 5 steps with "minute" ("00–10", "10–25", "25–45", "45–55", "55–60"), "title" (Italian), "instructions" (Italian, concrete: what to say, the rule of the step, what to watch for). Shape: warm-up with no corrections; pairs with assigned positions; whole group where everyone must use the move at least once; a work scene (hot seat, 90 seconds each, "say it again, shorter"); corrections ],
  "roleCards": [ 2 cards for the work scene: "role" (Italian), "brief" (Italian, 1–2 sentences, a realistic situation that requires the move) ],
  "reading": { "title": "English", "text": "an original short piece we write ourselves on the theme (an opinion column or a short story from working life), ${level === "B1" ? "300–400" : "500–600"} words, paragraphs separated by blank lines, that uses the move at least twice; no real statistics, companies or quotes", "glossary": [ 4–6 { "en", "it" } items from the text ] },
  "voicePrompt": "in Italian, one line: how to answer one of the 3 questions out loud in 1–2 minutes, using two phrases from the kit",
  "modelAnswers": [ exactly 3, one per question in the same order: a natural spoken answer at the pack's level, 70–110 words, first person, that uses 2–3 phrases from the kit word for word; it sounds like a real colleague talking, not an essay ]
}`;
  const { data } = await callJSON({ system: SYSTEM, prompt, schema: MaterialsOnly, maxTokens: 9000 });
  const pack: WeekPack = { ...existing, ...data, isSample: false, status: "draft", updatedAt: new Date().toISOString(), recaps: existing.recaps ?? [] };
  // Answers must point at a real option.
  pack.exercises = pack.exercises.filter((e) => e.answer < e.options.length);
  await saveWeekPack(pack);
  return pack;
}

const RecapSchema = z.object({
  wentWell: z.array(z.string()).min(1).max(3),
  corrections: z.array(z.object({ said: z.string(), better: z.string(), why: z.string() })).min(1).max(3),
  task: z.string(),
});

export async function draftRecap(id: string, participant: string, notes: string): Promise<WeekPack> {
  const pack = await getWeekPack(id);
  if (!pack) throw new Error(`Settimana ${id} non trovata`);
  const parsed = parsePackId(id);
  const prompt = `Draft the personal recap for ${participant} after this week's session.

THEME: ${parsed?.week.topic ?? pack.episode.title}
MOVE OF THE WEEK: ${parsed?.week.moveEn ?? ""}
LEVEL: ${pack.level}
TUTOR'S NOTES (the only facts you may use; do not invent anything they did not say):
${notes}

Return:
{
  "wentWell": [ 1–3 specific things they did well, in Italian, second person, warm but concrete ],
  "corrections": [ 1–3 items: "said" = what they said (English, from the notes), "better" = a natural version, "why" = in Italian, one line ],
  "task": "one small task for the week, in Italian, doable in 5 minutes (e.g. a 60-second voice note using two phrases from the kit)"
}`;
  const { data } = await callJSON({ system: SYSTEM, prompt, schema: RecapSchema, maxTokens: 1500 });
  const recap: Recap = {
    id: crypto.randomUUID(),
    participant,
    notes,
    draft: data,
    status: "draft",
    createdAt: new Date().toISOString(),
  };
  return updateWeekPack(id, (p) => {
    p.recaps = [recap, ...(p.recaps ?? [])];
  });
}

