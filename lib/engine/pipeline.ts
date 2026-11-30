import "server-only";
import { callJSON, EngineError, normalizeUrl } from "./claude";
import { BriefSchema, IdeasSchema, LearningSchema, QcSchema, SocialSchema } from "./schemas";
import { EDITORIAL_SYSTEM, learningPrompt, qcPrompt, researchPrompt, socialPrompt, suggestPrompt } from "./prompts";
import type { Area, Brief, Level, QcReport, Topic } from "@/lib/types";
import { listTopics, updateTopic } from "@/lib/store";

export type Step = "research" | "learning" | "social" | "qc";

/** Runs one pipeline step for a topic, persisting status, output and errors. */
export async function runStep(topicId: string, step: Step) {
  await updateTopic(topicId, (t) => {
    t.steps[step] = "running";
    t.lastError = undefined;
  });
  try {
    const topic = (await listTopics()).find((t) => t.id === topicId);
    if (!topic) throw new EngineError("Tema non trovato.");
    if (step === "research") await research(topic);
    if (step === "learning") await learning(topic);
    if (step === "social") await social(topic);
    if (step === "qc") await qc(topic);
    await updateTopic(topicId, (t) => {
      t.steps[step] = "done";
      // Anything downstream of research needs a fresh QC.
      if (step !== "qc" && t.steps.qc === "done") t.steps.qc = "todo";
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await updateTopic(topicId, (t) => {
      t.steps[step] = "error";
      t.lastError = message;
    });
    throw err;
  }
}

async function research(topic: Topic) {
  const { data, searchedUrls } = await callJSON({
    system: EDITORIAL_SYSTEM,
    prompt: researchPrompt(topic),
    schema: BriefSchema,
    webSearch: { maxUses: 6 },
    maxTokens: 6000,
  });

  // Guard against invented sources: keep only URLs the search tool actually returned.
  const seen = (url: string) => searchedUrls.has(normalizeUrl(url));
  const brief: Brief = {
    ...data,
    sources: data.sources.filter((s) => seen(s.url)),
    keyFacts: data.keyFacts.filter((f) => seen(f.sourceUrl)),
  };
  if (brief.keyFacts.length === 0) {
    throw new EngineError("La ricerca non ha prodotto fatti con fonti verificabili. Prova a riformulare il tema o l'angolo.");
  }
  await updateTopic(topic.id, (t) => {
    t.brief = brief;
    t.angle ||= brief.angle;
  });
}

function requireBrief(topic: Topic) {
  if (!topic.brief) throw new EngineError("Serve prima la ricerca.");
  return JSON.stringify(topic.brief, null, 2);
}

async function learning(topic: Topic) {
  const briefJSON = requireBrief(topic);
  for (const level of topic.levels) {
    const { data } = await callJSON({
      system: EDITORIAL_SYSTEM,
      prompt: learningPrompt({ title: topic.title, level, briefJSON }),
      schema: LearningSchema,
      maxTokens: 12000,
    });
    // Clamp exercise answers to valid indexes.
    data.exercises = data.exercises.filter((e) => e.answer < e.options.length);
    await updateTopic(topic.id, (t) => {
      t.learning[level as Level] = { ...data, level };
    });
  }
}

async function social(topic: Topic) {
  const briefJSON = requireBrief(topic);
  const { data } = await callJSON({
    system: EDITORIAL_SYSTEM,
    prompt: socialPrompt({ title: topic.title, briefJSON }),
    schema: SocialSchema,
    maxTokens: 8000,
  });
  await updateTopic(topic.id, (t) => {
    t.social = data;
  });
}

async function qc(topic: Topic) {
  const briefJSON = requireBrief(topic);
  const pack = { learning: topic.learning, social: topic.social };
  const { data } = await callJSON({
    system: EDITORIAL_SYSTEM,
    prompt: qcPrompt({ packJSON: JSON.stringify(pack, null, 2), briefJSON }),
    schema: QcSchema,
    maxTokens: 4000,
  });
  const issues = [...data.issues, ...deterministicChecks(topic)];
  const report: QcReport = {
    passed: !issues.some((i) => i.severity === "blocker"),
    checkedAt: new Date().toISOString(),
    issues,
  };
  await updateTopic(topic.id, (t) => {
    t.qc = report;
  });
}

/** Rule-based checks that don't depend on the model. */
export function deterministicChecks(topic: Topic): QcReport["issues"] {
  const issues: QcReport["issues"] = [];
  const texts: [string, string][] = [];
  if (topic.social) {
    texts.push(["linkedin", topic.social.linkedin]);
    texts.push(["newsletter", topic.social.newsletter.body]);
    texts.push(["carosello · caption", topic.social.carousel.caption]);
    const len = topic.social.linkedin.length;
    if (len > 3000) issues.push({ severity: "blocker", where: "linkedin", message: `Post di ${len} caratteri: LinkedIn accetta al massimo 3.000.` });
    else if (len > 1800) issues.push({ severity: "fix", where: "linkedin", message: `Post lungo (${len} caratteri, obiettivo 1.000–1.600).` });
    topic.social.carousel.slides.forEach((s, i) => {
      const words = `${s.title} ${s.body ?? ""}`.trim().split(/\s+/).length;
      if (words > 32) issues.push({ severity: "fix", where: `carosello · slide ${i + 1}`, message: `Troppo testo (${words} parole).` });
    });
  }
  for (const [lvl, pack] of Object.entries(topic.learning)) {
    if (pack) texts.push([`${lvl} · articolo`, pack.article]);
  }
  for (const [where, text] of texts) {
    const placeholders = text.match(/\[[A-Z_]{3,}\]/g)?.filter((p) => p !== "[LINK_SESSIONI]");
    if (placeholders?.length) issues.push({ severity: "blocker", where, message: `Segnaposto non risolto: ${placeholders.join(", ")}` });
    for (const q of text.match(/["“]([^"”]{2,400})["”]/g) ?? []) {
      const words = q.split(/\s+/).length;
      if (words >= 15) issues.push({ severity: "blocker", where, message: `Citazione di ${words} parole: va parafrasata (limite 15).` });
    }
  }
  return issues;
}

export async function suggestTopics(area: Area) {
  const recent = (await listTopics()).slice(0, 30).map((t) => t.title);
  const { data, searchedUrls } = await callJSON({
    system: EDITORIAL_SYSTEM,
    prompt: suggestPrompt(area, recent),
    schema: IdeasSchema,
    webSearch: { maxUses: 5 },
    maxTokens: 3000,
  });
  return data.ideas.filter((i) => searchedUrls.has(normalizeUrl(i.sourceUrl)));
}
