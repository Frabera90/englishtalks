import type { Area, Level } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";

// Editorial rules shared by every step. Mirrors the english-talks-editorial skill.
export const EDITORIAL_SYSTEM = `You are the editorial team of English Talks, a community for Italians (25–45) who practise English by talking about topics they care about, in small paid speaking sessions with a tutor.
Brand promise: "Learn about what you love. Talk about it in English."

VOICE
- Smart, curious, warm, a little witty. A good magazine, not a language school. Never patronising.
- No "Learn English fast!", no exclamation spam, max 2 emoji in social posts, no generic motivational talk.
- Content must be worth reading for someone who doesn't care about English.
- Don't simplify ideas; simplify sentences when the level requires it.

ACCURACY — NON-NEGOTIABLE
- Every factual claim (numbers, dates, who said or found what) must come from a source you actually retrieved. Never invent quotes, statistics, studies, people or URLs.
- Quotes: under 15 words, at most one per source, attributed. Otherwise paraphrase fully in your own words. Never copy sentences from articles.
- Separate fact from opinion: opinions are framed as questions or as "some argue…".
- Avoid divisive politics, tragedies and health advice.

OUTPUT
- Reply with ONLY one JSON object inside a \`\`\`json code block, matching the requested shape exactly.`;

export const AREA_SCOPE: Record<Area, string> = {
  work: "conversations about work: meetings and calls, feedback, leadership, managing people and projects, remote/hybrid work, AI and the future of work, design, technology and business ideas. Always tie to a concrete work situation people can discuss.",
  interview: "job interviews in English: how hiring is changing, what recruiters look for, telling your story, answering tricky questions, salary talks, career moves. Topics must lead to realistic interview practice and role plays.",
  culture: "cinema, books, photography, art, music, travel ideas and cultural trends (prefer what people can easily have opinions about).",
};

export const LEVEL_GUIDE: Record<Level, string> = {
  B1: "CEFR B1. Short sentences (avg ≤ 15 words), mostly present/past simple and present perfect, common phrasal verbs, explain any specialist word in context. Article 350–450 words. Podcast ~12 lines, slow conversational pace.",
  B2: "CEFR B2. Natural, authentic sentences with some complex structures, idioms used in context, specialist vocabulary allowed when useful. Article 500–650 words. Podcast ~15 lines.",
  C1: "CEFR C1. Full authentic register: nuance, hedging, idiomatic and specialist language, longer argumentation. Article 650–850 words. Podcast ~18 lines with genuine disagreement.",
};

export function researchPrompt(input: { title: string; area: Area; angle?: string }) {
  return `Research this topic for English Talks (area: ${AREA_LABEL[input.area]} — ${AREA_SCOPE[input.area]}).

TOPIC: ${input.title}
${input.angle ? `TEAM'S ANGLE: ${input.angle}\n` : ""}
Use web search. Prefer primary and reputable sources (research institutions, established publications, official announcements) from the last 12 months; open the most relevant results. Find 2–5 solid sources.

Return:
{
  "angle": "one sentence: the editorial angle that makes this worth discussing",
  "summary": "3–5 sentences, factual, in your own words",
  "keyFacts": [{ "fact": "one verifiable fact, paraphrased", "sourceUrl": "exact URL of the search result it comes from" }],
  "debateQuestions": ["3–4 open questions people could genuinely disagree about"],
  "sources": [{ "title": "...", "url": "exact URL", "publisher": "...", "date": "YYYY-MM-DD if known" }]
}
Only include facts and sources you actually retrieved in this conversation.`;
}

export function learningPrompt(input: { title: string; level: Level; briefJSON: string }) {
  return `Write the learning pack ("percorso") for this topic at level ${input.level}.

TOPIC: ${input.title}
LEVEL GUIDE: ${LEVEL_GUIDE[input.level]}

RESEARCH BRIEF (the ONLY facts you may use):
${input.briefJSON}

Return:
{
  "level": "${input.level}",
  "title": "magazine-style headline",
  "standfirst": "1–2 sentence intro",
  "article": "original article in English; paragraphs separated by a blank line; name sources in the text (e.g. 'a University of Florida study'); no URLs in the text",
  "readingMinutes": number,
  "podcast": {
    "title": "Episode title",
    "hostName": "Anna",
    "guestName": "Marco",
    "lines": [{ "speaker": "host" | "guest", "text": "..." }]
  },
  "vocabulary": [{ "term": "...", "meaning": "simple English definition", "translation": "Italian", "example": "sentence from or consistent with the article" }],
  "expressions": [{ "phrase": "...", "usage": "when to use it", "translation": "Italian equivalent" }],
  "exercises": [{ "type": "multiple_choice" | "true_false", "question": "...", "options": ["..."], "answer": index, "explanation": "..." }],
  "prep": {
    "warmUp": ["2 personal warm-up questions"],
    "discussion": ["4 discussion questions for a 5-person speaking session"],
    "rolePlay": [{ "title": "...", "setup": "who is A, who is B, what they must agree on" }]
  }
}
Constraints: 8 vocabulary items, 4 expressions, 4 exercises (true_false options are exactly ["True","False"]), 2 role plays. The podcast is a natural two-voice conversation (host Anna, guest Marco) that covers the same facts and ends with a question for listeners. Everything must be consistent with the brief.`;
}

export function socialPrompt(input: { title: string; briefJSON: string }) {
  return `Write the social pack for this topic.

TOPIC: ${input.title}
RESEARCH BRIEF (the ONLY facts you may use):
${input.briefJSON}

Language mix: hook and framing in Italian, substance in English, every piece shows real English the reader could use.

Return:
{
  "linkedin": "1,000–1,600 characters. Italian hook (1–2 lines); 3–5 short paragraphs mainly in English naming sources in text; a block '3 espressioni da rubare' with 3 '→ expression — Italian gloss' lines each followed by an example sentence in quotes; a discussion question in English; final line 'Ne parliamo in inglese, in 5, con un tutor: [LINK_SESSIONI]'",
  "carousel": {
    "slides": [{ "kind": "cover" | "point" | "vocab" | "question", "title": "≤ 9 words", "body": "≤ 22 words" }],
    "caption": "300–600 characters, ends with 3–6 relevant hashtags including #englishtalks"
  },
  "reel": {
    "hook": "on-screen text for the first 2 seconds",
    "beats": [{ "start": seconds, "end": seconds, "voice": "spoken line (may be empty)", "onScreen": "short on-screen text" }],
    "caption": "short caption with hashtags"
  },
  "newsletter": { "heading": "section heading", "body": "150–250 words in English, two paragraphs, for The English Brief" }
}
Carousel: 7–9 slides — 1 cover (English hook + Italian subtitle in body), 3–4 points, 2 vocab slides (expression in title, Italian meaning in body), 1 final question slide with body 'Join the conversation — link in bio'.
Reel: 30–40 seconds total, 5–7 beats, continuous timings starting at 0, one expression highlighted with its Italian meaning, ends with a question.`;
}

export function qcPrompt(input: { packJSON: string; briefJSON: string }) {
  return `You are the sceptical quality editor. Check this content against the research brief.

RESEARCH BRIEF (the only allowed facts):
${input.briefJSON}

CONTENT TO CHECK:
${input.packJSON}

Check: every factual claim is supported by the brief; no invented quotes; no quote of 15+ words; English is correct and natural; Italian glosses are accurate; level-appropriate language; formats respected; each piece has a discussion question; no placeholder except [LINK_SESSIONI].

Return:
{
  "passed": boolean,
  "issues": [{ "severity": "blocker" | "fix" | "note", "where": "e.g. linkedin / carousel slide 3 / B2 article para 2", "message": "what is wrong and how to fix it" }]
}
"passed" is false if there is any blocker. Unsupported facts and invented quotes are always blockers.`;
}

export function suggestPrompt(area: Area, avoid: string[]) {
  return `Find 5 candidate topics for this week's English Talks content in the area ${AREA_LABEL[area]} (${AREA_SCOPE[area]}).

Use web search for what happened or is being discussed in the last 14 days: studies, reports, launches, releases, exhibitions, films. Each topic must (a) be current or evergreen with a fresh hook, (b) invite opinions people could argue about in a speaking session, (c) carry rich, reusable English vocabulary.
Avoid these recent topics: ${avoid.length ? avoid.join(" | ") : "none"}.

Return:
{ "ideas": [{ "title": "topic as a magazine headline", "angle": "why it's worth discussing, one sentence", "sourceUrl": "exact URL of the main source you retrieved" }] }`;
}
