import { notFound } from "next/navigation";
import { getWeekPack } from "@/lib/store";
import { parsePackId } from "@/lib/engine/weekpack";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { isTtsConfigured } from "@/lib/engine/tts";
import { WeekWorkspace } from "@/components/week/WeekWorkspace";

export const dynamic = "force-dynamic";

export default async function WeekPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = parsePackId(id);
  if (!parsed) notFound();
  const pack = await getWeekPack(id);
  const seasonIndex = ["s1", "s2", "s3"].indexOf(parsed.season.id) + 1;
  return (
    <WeekWorkspace
      id={id}
      initial={pack ?? null}
      engineReady={isClaudeConfigured()}
      ttsReady={isTtsConfigured()}
      info={{ season: `Stagione ${seasonIndex} · ${parsed.season.title}`, week: parsed.week.n, move: parsed.week.move, topic: parsed.week.topic, episode: parsed.week.episode, level: parsed.level, territory: parsed.week.territory }}
    />
  );
}
