import { z } from "zod";
import { TERRITORIES } from "@/data/curriculum";

// What the Studio may send when creating or editing an Open Talk.
const url = z.union([z.literal(""), z.url("Link non valido: deve iniziare con https://")]).optional();

export const OpenTalkInput = z.object({
  title: z.string().trim().min(3, "Scrivi il titolo").max(120),
  it: z.string().trim().max(200).default(""),
  stream: z.enum(TERRITORIES),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Data e ora non valide"),
  warmUp: z.string().trim().max(300).default(""),
  phrases: z.array(z.object({ en: z.string().trim().max(160), it: z.string().trim().max(160) })).max(8).default([]),
  questions: z.array(z.string().trim().max(300)).max(5).default([]),
  tutor: z.string().trim().max(80).optional(),
  callUrl: url,
  paymentUrl: url,
  hidden: z.boolean().optional(),
  level: z.union([z.literal(""), z.enum(["B1", "B2", "tutti"])]).optional().transform((v) => v || undefined),
  topicId: z.string().trim().max(60).optional().transform((v) => v || undefined),
  materialUrl: url,
  seats: z.coerce.number().int().min(1).max(20).optional(),
  feedback: z.object({ worked: z.string().trim().max(1000).optional(), drop: z.string().trim().max(1000).optional(), missing: z.string().trim().max(1000).optional() }).optional(),
});
export type OpenTalkInputT = z.infer<typeof OpenTalkInput>;
