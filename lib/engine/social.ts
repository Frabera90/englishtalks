import "server-only";
import { z } from "zod";
import { callJSON, SOCIAL_MODEL } from "./claude";
import { formatById, isReel } from "@/lib/social/formats";
import type { FormatId, SocialPost } from "@/lib/social/types";
import type { Slot } from "@/lib/social/plan";
import { listSocialPosts, saveSocialPost } from "@/lib/store";

// The content machine: writes one post for one slot of the weekly plan.
// Copy rules live here; visual rules live in docs/art-direction-social.md and the renderer.

const SYSTEM = `You write the social posts of English Talks, a small speaking club where Italian professionals (25–45, B1–B2) speak English every week in a small group of their level, on a new theme every week (they book the themes they like, one session at a time; the first session is free), about work and everything that makes you grow (career, money, tech, wellbeing and sport, travel and life abroad, culture).
Positioning: a club, not a course — a place and people to keep your English alive, improve it and share it with people like you ("Il posto dove il tuo inglese resta vivo. E cresce, insieme a persone come te."). Never say we "teach" English. Hero line (since 7 Dec 2026): "L'inglese ce l'hai. Ti manca con chi parlarlo." Payoff: "Good ideas deserve good conversations."

WHO READS: Italians 25–45 who already have decent English (B1–B2) but few chances to use it: at work, travelling, living or planning to live abroad, with foreign friends. They are smart and busy, and they fear sounding less clever in English than they are.

VOICE: a contemporary cultural brand, not an English school. Curious, intelligent, warm, a little ironic. Every post solves a real moment of adult life in English: work is one door among many (a call, a meeting, an interview), but also renting a flat abroad, a gym or a doctor's appointment, a refund, splitting a bill, a dinner with foreign friends, travel, a date with a new habit. At most one post in three is about the office. Situation first, never grammar first.

USEFUL, SAVED, SHARED: each post must be worth saving (a ready script, a list to reuse, a mistake you will never make again) or sending to someone ("mandalo a chi…"). Prefer concrete lines people can say tomorrow over general advice. One clear idea per post. What makes us different: we start from the moments of Italians' lives and from the mistakes only Italians make, and we sound like people, not like a school.

LANGUAGE: Italian for the framing (hooks, explanations, captions); English for what to say. The English must be natural, current, and exactly right for the level of formality. British or American spelling is fine, but be consistent within a post.

ITALIC ACCENTS: in hooks and English lines, wrap the 1–3 key words in *asterisks*; they are set in italic. One accent per line at most, preferably at the end of the line. Never whole sentences.

NEVER (slop):
- "Ecco 5…", "Ecco come…", "Scopri…", "In un mondo…", "Non è solo…, è…", "game changer", "svolta", "segreto", "trucco infallibile", "livello successivo".
- Generic motivation, invented statistics, fake studies, real brands or real people.
- Emoji in slide text; at most one emoji in a caption (better none). No hashtag walls: 3–5 specific hashtags at the end of Instagram captions, none on LinkedIn.
- Politics, religion, anything that divides people into camps.
- Repeating hooks, phrases or situations already used (see MEMORY).
- Saying or implying the club is already running ("questa settimana al club", "nei nostri gruppi", "una partecipante") or inventing member stories: the first sessions start in January 2027.
- Job-specific operations (demos, bugs, supplier quotes, invoices, B2B clients): every situation must be one that anyone aged 25–45 has lived or will live, whatever their job. On LinkedIn, work means the people side (career, meetings, relationships).

CAPTIONS: Instagram 50–110 words, a real opening line (not the hook repeated), the insight in 2–3 short paragraphs, a natural question at the end, then the hashtags. LinkedIn 120–220 words, first person plural or the founders' voice, short lines, one concrete example, a question at the end, no hashtags, no links.

Reply with ONLY one JSON object inside a \`\`\`json code block.`;

/** What each territory covers on social: work is one door among many (positioning C, 6 Dec 2026). */
const TERRITORY_HINT: Record<string, string> = {
  Lavoro: "calls, meetings, colleagues, emails",
  "Carriera e crescita": "interviews, learning something new, habits, goals, changing job or city",
  "Soldi e costo della vita": "rent, bills, refunds, shopping, splitting a bill, asking for a discount",
  "Tech e AI": "apps, gadgets, customer support chats, digital life",
  "Benessere ed equilibrio": "gym and sport, doctor and pharmacy, sleep, holidays, saying no",
  "Mondo e cultura": "travel, life abroad, food, films and series, dinners and small talk with foreign friends",
};

const s = (max: number) => z.string().min(1).max(max);
const mark = z.enum(["swash", "circle", "sparks", "loop"]).optional();

const CONTENT: Record<FormatId, { schema: z.ZodTypeAny; shape: string }> = {
  momento: {
    schema: z.object({
      trigger: s(40),
      situation: s(200),
      answers: z.array(z.object({ level: z.enum(["Sicura", "Naturale", "Da madrelingua"]), en: s(110), note: s(130), mark })).length(3),
      formula: s(110),
    }),
    shape: `{ "trigger": "the English line you hear, max 25 chars, e.g. Any updates?", "situation": "it, 120–180 chars, what is going on and what you want, one *italic* accent", "answers": [ { "level": "Sicura", "en": "correct but flat, ≤ 60 chars", "note": "it, ≤ 110 chars, why it sounds like that" }, { "level": "Naturale", … }, { "level": "Da madrelingua", "en": "what a native colleague would say, ≤ 90 chars, *accent* on the key words at the end" , … } ], "formula": "it, ≤ 90 chars, the reusable rule, one *accent*" }`,
  },
  "cosa-intendono": {
    schema: z.object({ items: z.array(z.object({ phrase: s(48), means: s(110), mark })).min(5).max(6) }),
    shape: `{ "items": [ 5–6 × { "phrase": "an English phrase people use at work or in everyday life (flatmates, landlords, friends, shops), ≤ 40 chars, *accent* on the key words", "means": "it, ≤ 90 chars, what people really mean, witty and true" } ] }`,
  },
  "prima-dopo": {
    schema: z.object({
      context: s(90),
      before: s(360),
      after: s(360),
      changes: z.array(z.object({ from: s(70), to: s(80), why: s(140) })).min(3).max(4),
    }),
    shape: `{ "context": "it, one line, the situation", "before": "a short message (email, chat, LinkedIn message) as an Italian would write it, with realistic calques and formality errors, 200–300 chars, line breaks with \\n", "after": "the same message as a native would write it, 200–300 chars", "changes": [ 3–4 × { "from": "exact snippet of before", "to": "exact snippet of after", "why": "it, ≤ 120 chars" } ] }`,
  },
  "come-suoni": {
    schema: z.object({
      wrong: s(40), right: s(40), heard: s(140), why: s(140),
      more: z.array(z.object({ wrong: s(50), right: s(50) })).length(3),
    }),
    shape: `{ "wrong": "a typical mistake of Italian speakers (at work, travelling, with friends), ≤ 30 chars", "right": "the natural version", "heard": "it, ≤ 120 chars, what the listener hears or thinks, one *accent*", "why": "it, ≤ 120 chars, the rule and a more natural alternative", "more": [ 3 × { "wrong", "right" } of the same family ] }`,
  },
  termometro: {
    schema: z.object({ move: s(40), phrases: z.array(z.object({ en: s(48), it: s(110) })).length(6) }),
    shape: `{ "move": "it, the conversation move, e.g. Chiedere tempo", "phrases": [ 6 × { "en": "≤ 40 chars, *accent* on one key word", "it": "it, ≤ 90 chars: translation, then when to use it" } from the most informal to the most formal ] }`,
  },
  "rispondi-tu": {
    schema: z.object({ situation: s(200), question: s(60), options: z.array(s(80)).length(3), answer: z.number().int().min(0).max(2), why: s(140) }),
    shape: `{ "situation": "it, 120–180 chars, one *accent*", "question": "it, short, e.g. Cosa dici?", "options": [ 3 English lines ≤ 70 chars: one too blunt or wrong, one too formal or calqued from Italian, one natural; vary the position of the natural one ], "answer": index of the natural one, "why": "it, ≤ 120 chars" }`,
  },
  "parola-trappola": {
    schema: z.object({ word: s(18), looksLike: s(30), means: s(50), wrongExample: s(70), rightExample: s(80), instead: s(24) }),
    shape: `{ "word": "an English false friend Italians fall for (actually, eventually, assist, attend, sensible, library, argument, morbid, preservative, camera, pretend, factory…), not one already in MEMORY", "looksLike": "the Italian word it resembles", "means": "it, what it really means, *accent*", "wrongExample": "how Italians misuse it, English", "rightExample": "a correct everyday sentence, *accent* on the word", "instead": "the English word(s) for the Italian meaning, ≤ 16 chars" }`,
  },
  "trenta-secondi": {
    schema: z.object({ moment: s(110), script: z.array(s(110)).min(4).max(6), steal: z.array(s(40)).length(3) }),
    shape: `{ "moment": "it, the moment, ≤ 100 chars", "script": [ 4–6 English lines, ~30 seconds spoken in total, each ≤ 90 chars, an *accent* in some ], "steal": [ 3 reusable English chunks from the script, ≤ 34 chars ] }`,
  },
  "ripeti-con-me": {
    schema: z.object({ moment: s(60), lines: z.array(z.object({ en: s(70), it: s(90) })).min(4).max(5) }),
    shape: `{ "moment": "it, the moment in 2–5 words, e.g. aprire una call, chiedere più tempo", "lines": [ 4–5 × { "en": "a short line to say in that moment, 4–10 words, natural and current, *accent* on one key word", "it": "it, natural translation" } in the order you would say them ] }`,
  },
  "pronuncia-trappola": {
    schema: z.object({ word: s(24), syllables: z.array(s(12)).min(1).max(6), stress: z.number().int().min(0).max(5), italian: s(40), sentence: s(90), tip: s(140) }),
    shape: `{ "word": "an English word Italians often mispronounce (stress or silent letters): comfortable, schedule, determine, colleague, focus, purpose, develop, chaos, suite, receipt, Wednesday, vegetable, hierarchy, entrepreneur, idea… not one in MEMORY", "syllables": [ the spoken syllables as they sound, simple spelling, e.g. ["COMF","ta","ble"] ], "stress": index of the stressed syllable, "italian": "how Italians tend to say it, with the wrong stress in capitals, e.g. com-for-TÀ-ble", "sentence": "a short everyday sentence with the word, *accent* on the word, ≤ 70 chars", "tip": "it, ≤ 120 chars, the trick to remember it" }`,
  },  "ti-suona-familiare": {
    // Added by hand only (data/ugcPosts.ts); the plan never asks the engine for it.
    schema: z.object({ photo: s(120), quote: s(110) }),
    shape: `{ "photo": "/photos/ugc/<name>.jpg", "quote": "it, first person" }`,
  },

};

const BANNED = [/\becco (\d+|come|cosa)\b/i, /\bscopri\b/i, /in un mondo/i, /non è solo/i, /game.?changer/i, /\bsvolta\b/i, /segret/i, /trucco infallibile/i, /livello successivo/i];
const EMOJI = /\p{Extended_Pictographic}/gu;

/** Cheap checks after generation, shown in the Studio next to the post. */
export function qcPost(post: SocialPost): string[] {
  const issues: string[] = [];
  const all = JSON.stringify(post.content) + " " + post.hook;
  for (const re of BANNED) if (re.test(all) || re.test(post.caption)) issues.push(`Formula da evitare: ${re.source}`);
  if ((all.match(EMOJI) ?? []).length) issues.push("Emoji nel testo delle slide");
  if ((post.caption.match(EMOJI) ?? []).length > 1) issues.push("Troppe emoji nella didascalia");
  if (post.platform === "linkedin" && /#\w/.test(post.caption)) issues.push("Hashtag su LinkedIn");
  if (post.hook.replace(/\*/g, "").length > 80) issues.push("Hook troppo lungo per la cover");
  return issues;
}

export async function generateSocialPost(slot: Slot): Promise<SocialPost> {
  const f = formatById(slot.format);
  const spec = CONTENT[slot.format];
  const recent = await listSocialPosts(undefined, 80).catch(() => [] as SocialPost[]);
  const memory = recent
    .filter((p) => p.id !== slot.id)
    .slice(0, 60)
    .map((p) => `- [${p.format}] ${p.hook.replace(/\*/g, "")}${"word" in p.content ? ` (${(p.content as { word: string }).word})` : ""}`)
    .join("\n");

  const focus =
    slot.focus.kind === "week"
      ? `This week the club talks about "${slot.focus.topic}" (territory: ${slot.focus.territory}) and practises the move "${slot.focus.move}". Build the post on that move or that theme.`
      : `Free post in the territory "${slot.focus.territory}" (${TERRITORY_HINT[slot.focus.territory] ?? "any moment of adult life"}). Pick a fresh, specific situation in it, not necessarily at work.`;

  const prompt = `FORMAT: ${f.name} — ${f.mechanic}
PLATFORM: ${slot.platform === "linkedin" ? "LinkedIn (document carousel + post text)" : isReel(slot.format) ? "Instagram reel, spoken by a native voice (+ caption)" : "Instagram (carousel + caption)"}
FOCUS: ${focus}

MEMORY (already published or planned, do not repeat hooks, phrases, words or situations):
${memory || "- nothing yet"}

Return:
{
  "hook": "it, the cover line, ≤ 70 chars, a specific working moment or a sharp promise, one *italic* accent",
  "caption": "see CAPTIONS rules for ${slot.platform}",
  "content": ${spec.shape}
}`;

  const schema = z.object({ hook: s(90), caption: s(1800), content: spec.schema });
  const { data } = await callJSON({ system: SYSTEM, prompt, schema, maxTokens: 3000, model: SOCIAL_MODEL });
  const post = {
    id: slot.id,
    week: slot.week,
    day: slot.day,
    platform: slot.platform,
    format: slot.format,
    hook: data.hook,
    caption: data.caption,
    content: data.content,
    status: "draft",
    updatedAt: new Date().toISOString(),
  } as SocialPost;
  post.qc = qcPost(post);
  await saveSocialPost(post);
  return post;
}

/** Checks hand-written content against the same shape and length limits the engine uses. */
export function parseContent(format: FormatId, content: unknown) {
  const spec = CONTENT[format];
  if (!spec) throw new Error(`Formato sconosciuto: ${format}`);
  const r = spec.schema.safeParse(content);
  if (!r.success) throw new Error(`Contenuto non valido per ${format}: ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  return r.data;
}
