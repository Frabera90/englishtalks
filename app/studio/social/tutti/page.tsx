import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { AllPosts } from "@/components/social/AllPosts";
import { loadAllPosts } from "@/lib/studio/overview";

export const dynamic = "force-dynamic";

export default async function AllPostsPage({ searchParams }: { searchParams: Promise<{ stato?: string; tipo?: string; piattaforma?: string }> }) {
  const params = await searchParams;
  const { posts, error } = await loadAllPosts();
  return (
    <div className="animate-rise">
      <Link href="/studio/social" className="text-[13px] text-muted hover:text-ink">← Social, settimana per settimana</Link>
      <PageHeader eyebrow="Social" title={<>Tutti i post, <em>in un colpo d&apos;occhio.</em></>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Filtrate per piattaforma, stato, tipo, rubrica o settimana. &laquo;Apri&raquo; vi porta al post nella sua settimana:
          lì si vedono le slide e il reel, si modificano i testi e si approva.
        </p>
      </PageHeader>
      {error && <p className="mb-8 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">Non riesco a leggere i post: {error}</p>}
      <AllPosts posts={posts} initial={{ status: params.stato, kind: params.tipo, platform: params.piattaforma }} />
    </div>
  );
}
