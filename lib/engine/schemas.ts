import { z } from "zod";
import { LEVELS } from "@/lib/types";

export const BriefSchema = z.object({
  angle: z.string().min(5),
  summary: z.string().min(20),
  keyFacts: z.array(z.object({ fact: z.string(), sourceUrl: z.string() })).min(1),
  debateQuestions: z.array(z.string()).min(2),
  sources: z
    .array(
      z.object({
        title: z.string(),
        url: z.string(),
        publisher: z.string().optional(),
        date: z.string().optional(),
      }),
    )
    .min(1),
});

export const LearningSchema = z.object({
  level: z.enum(LEVELS),
  title: z.string(),
  standfirst: z.string(),
  article: z.string().min(200),
  readingMinutes: z.number(),
  podcast: z.object({
    title: z.string(),
    hostName: z.string(),
    guestName: z.string(),
    lines: z.array(z.object({ speaker: z.enum(["host", "guest"]), text: z.string() })).min(6),
  }),
  vocabulary: z
    .array(z.object({ term: z.string(), meaning: z.string(), translation: z.string(), example: z.string() }))
    .min(4),
  expressions: z.array(z.object({ phrase: z.string(), usage: z.string(), translation: z.string() })).min(2),
  exercises: z
    .array(
      z.object({
        type: z.enum(["multiple_choice", "true_false"]),
        question: z.string(),
        options: z.array(z.string()).min(2),
        answer: z.number().int().min(0),
        explanation: z.string(),
      }),
    )
    .min(2),
  prep: z.object({
    warmUp: z.array(z.string()),
    discussion: z.array(z.string()),
    rolePlay: z.array(z.object({ title: z.string(), setup: z.string() })),
  }),
});

export const SocialSchema = z.object({
  linkedin: z.string().min(200),
  carousel: z.object({
    slides: z
      .array(
        z.object({
          kind: z.enum(["cover", "point", "vocab", "question"]),
          title: z.string(),
          body: z.string().optional(),
        }),
      )
      .min(5),
    caption: z.string(),
  }),
  reel: z.object({
    hook: z.string(),
    beats: z
      .array(z.object({ start: z.number(), end: z.number(), voice: z.string(), onScreen: z.string() }))
      .min(3),
    caption: z.string(),
  }),
  newsletter: z.object({ heading: z.string(), body: z.string() }),
});

export const QcSchema = z.object({
  passed: z.boolean(),
  issues: z.array(
    z.object({ severity: z.enum(["blocker", "fix", "note"]), where: z.string(), message: z.string() }),
  ),
});

export const IdeasSchema = z.object({
  ideas: z.array(z.object({ title: z.string(), angle: z.string(), sourceUrl: z.string() })).min(1),
});
