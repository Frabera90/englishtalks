import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";

export function isClaudeConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
/** Social posts are short: Sonnet costs half and writes them almost as well. Season packs stay on MODEL. */
export const SOCIAL_MODEL = process.env.CLAUDE_SOCIAL_MODEL || "claude-sonnet-5-5";

let client: Anthropic | null = null;
function getClient() {
  if (!isClaudeConfigured()) {
    throw new EngineError("ANTHROPIC_API_KEY non configurata. Aggiungila in .env.local per generare contenuti.");
  }
  client ??= new Anthropic();
  return client;
}

export class EngineError extends Error {}

export interface CallResult<T> {
  data: T;
  /** URLs actually returned by the web search tool during this call. */
  searchedUrls: Set<string>;
}

/**
 * Calls Claude and parses a JSON object from the final answer, validated with zod.
 * With webSearch, Claude can run server-side searches; every URL it saw is returned
 * so callers can reject sources the model did not actually retrieve.
 */
export async function callJSON<S extends z.ZodTypeAny>(opts: {
  system: string;
  prompt: string;
  schema: S;
  webSearch?: { maxUses: number };
  maxTokens?: number;
  model?: string;
}): Promise<CallResult<z.infer<S>>> {
  const anthropic = getClient();
  const tools: Anthropic.Messages.ToolUnion[] = opts.webSearch
    ? [{ type: "web_search_20250305", name: "web_search", max_uses: opts.webSearch.maxUses }]
    : [];

  const messages: Anthropic.Messages.MessageParam[] = [{ role: "user", content: opts.prompt }];
  const searchedUrls = new Set<string>();
  let finalText = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    // Loop to handle pause_turn on long search turns.
    let response: Anthropic.Messages.Message | null = null;
    for (let hop = 0; hop < 4; hop++) {
      response = await anthropic.messages.create({
        model: opts.model ?? MODEL,
        max_tokens: opts.maxTokens ?? 8000,
        system: opts.system,
        messages,
        ...(tools.length ? { tools } : {}),
      });
      collectUrls(response, searchedUrls);
      if (response.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: response.content });
    }
    if (!response) throw new EngineError("Nessuna risposta dal modello.");
    if (response.stop_reason === "refusal") throw new EngineError("Il modello ha rifiutato la richiesta.");

    finalText = response.content
      .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    const parsed = extractJSON(finalText);
    const result = parsed === undefined ? null : opts.schema.safeParse(parsed);
    if (result?.success) return { data: result.data, searchedUrls };

    // One repair attempt: show the model what was wrong.
    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content:
        "Your answer was not valid JSON matching the required schema." +
        (result && !result.success ? ` Problems: ${result.error.message.slice(0, 1500)}` : "") +
        " Reply again with ONLY the corrected JSON object inside a ```json code block.",
    });
  }
  throw new EngineError("Il modello non ha restituito un JSON valido. Riprova.");
}

function collectUrls(response: Anthropic.Messages.Message, into: Set<string>) {
  for (const block of response.content) {
    if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
      for (const r of block.content) if (r.type === "web_search_result") into.add(normalizeUrl(r.url));
    }
    if (block.type === "text" && block.citations) {
      for (const c of block.citations) if (c.type === "web_search_result_location") into.add(normalizeUrl(c.url));
    }
  }
}

export function normalizeUrl(url: string) {
  try {
    const u = new URL(url);
    u.hash = "";
    return (u.origin + u.pathname).replace(/\/$/, "").toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function extractJSON(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  try {
    return JSON.parse(candidate);
  } catch {
    return undefined;
  }
}
