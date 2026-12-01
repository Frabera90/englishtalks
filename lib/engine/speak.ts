import "server-only";
import { z } from "zod";
import { callJSON, EngineError } from "./claude";
import { parsePackId } from "./weekpack";
import type { WeekPack } from "@/lib/types";

// The participant's speaking practice: they answer one of the week's questions out loud,
// we transcribe it (ElevenLabs speech-to-text) and give private, kind feedback.
// Nothing is stored: the recording and the feedback live only in their browser.

export function isSpeakConfigured() {
  return Boolean(process.env.ELEVENLABS_API_KEY && process.env.ANTHROPIC_API_KEY);
}

export async function transcribe(audio: Blob): Promise<string> {
  const form = new FormData();
  form.append("model_id", "scribe_v1");
  form.append("language_code", "en");
  form.append("tag_audio_events", "false");
  form.append("file", audio, audio instanceof File && audio.name ? audio.name : "answer.webm");
  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY! },
    body: form,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (body.includes("missing_permissions")) throw new EngineError("La chiave ElevenLabs non ha il permesso Speech to Text.");
    throw new EngineError(`Trascrizione non riuscita (${res.status}).`);
  }
  const data = (await res.json()) as { text?: string };
  return (data.text ?? "").trim();
}

const FeedbackSchema = z.object({
  wentWell: z.array(z.string()).min(1).max(2),
  corrections: z.array(z.object({ said: z.string(), better: z.string(), why: z.string() })).max(3),
  movesUsed: z.array(z.string()).max(4),
  tryNext: z.string(),
});
export type SpeakFeedback = z.infer<typeof FeedbackSchema> & { transcript: string };

const SYSTEM = `You are the tutor of English Talks, a small speaking club for Italian professionals (B1–B2). A participant has just answered a question out loud, alone, before the group session. You read the automatic transcript of their answer.
Your job is to make them want to speak again on Thursday. They fear being judged, so you are warm and specific, never grading, never listing everything. You correct only what matters most for being understood and sounding natural, and you ignore transcription noise (missing punctuation, odd capitalisation, filler words).
Write all explanations in natural Italian, second person (tu), short sentences. Quote their English exactly as the transcript has it.
Reply with ONLY one JSON object inside a \`\`\`json code block.`;

export async function speakFeedback(pack: WeekPack, question: string, transcript: string): Promise<SpeakFeedback> {
  const words = transcript.split(/\s+/).filter(Boolean).length;
  if (words < 8) throw new EngineError("Non ho sentito abbastanza: prova a parlare per almeno 30 secondi, vicino al microfono.");
  const parsed = parsePackId(pack.id);
  const prompt = `LEVEL: ${pack.level}
MOVE OF THE WEEK: ${parsed?.week.moveEn ?? ""} (${parsed?.week.move ?? ""})
PHRASES OF THE WEEK: ${pack.kit.phrases.map((p) => p.en).join(" | ")}
TYPICAL MISTAKES WE WARNED ABOUT: ${pack.kit.mistakes.map((m) => m.wrong + " → " + m.right).join(" | ")}
QUESTION THEY ANSWERED: ${question}
TRANSCRIPT (${words} words):
"""${transcript}"""

Return:
{
  "wentWell": [ 1–2 concrete things they did well, in Italian, quoting a few of their words when useful ],
  "corrections": [ 0–3 of the most useful fixes: "said" = their exact words, "better" = a natural version at their level, "why" = one line in Italian. Fewer is better; skip tiny things ],
  "movesUsed": [ phrases of the week (or close variants) they actually used, as written in the list above; empty if none ],
  "tryNext": "in Italian, one line: one phrase of the week to add next time and how, e.g. 'La prossima volta apri con …'"
}`;
  const { data } = await callJSON({ system: SYSTEM, prompt, schema: FeedbackSchema, maxTokens: 1500 });
  return { ...data, transcript };
}
