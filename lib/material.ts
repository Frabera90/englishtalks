import "server-only";
import type { OpenTalk } from "@/data/sessions";
import { WEEKLY_TOPICS } from "@/data/weeklyTopics";
import { getWeekPack } from "@/lib/store";

/** The material link for a session: its own link, else the Season 1 lesson linked to its theme, if reviewed (public). */
export async function resolveMaterial(talk: OpenTalk, site: string): Promise<string | undefined> {
  if (talk.materialUrl) return talk.materialUrl;
  const pack = WEEKLY_TOPICS.find((w) => w.id === talk.topicId)?.pack;
  if (!pack) return undefined;
  const id = `${pack}-${talk.level === "B2" ? "b2" : "b1"}`;
  try {
    const p = await getWeekPack(id);
    return p?.status === "reviewed" ? `${site}/settimana/${id}` : undefined;
  } catch {
    return undefined;
  }
}

export const missionOf = (talk: OpenTalk) => WEEKLY_TOPICS.find((w) => w.id === talk.topicId)?.mission;
