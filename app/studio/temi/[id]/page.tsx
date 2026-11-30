import { notFound } from "next/navigation";
import { getTopic, listCalendar } from "@/lib/store";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { isTtsConfigured } from "@/lib/engine/tts";
import { TopicWorkspace } from "@/components/topic/TopicWorkspace";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const topic = await getTopic((await params).id);
  if (!topic) notFound();
  const calendar = (await listCalendar()).filter((c) => c.topicId === topic.id);
  return <TopicWorkspace topic={topic} calendar={calendar} engineReady={isClaudeConfigured()} ttsReady={isTtsConfigured()} />;
}
