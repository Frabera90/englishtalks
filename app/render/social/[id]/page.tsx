import { notFound } from "next/navigation";
import { getSocialPost } from "@/lib/store";
import { RenderExport } from "@/components/social/RenderExport";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/** For the scheduled runner only (AUTOMATION_TOKEN): a post at full size, ready to export. */
export default async function RenderPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getSocialPost(id);
  if (!post) notFound();
  return <RenderExport post={post} />;
}
