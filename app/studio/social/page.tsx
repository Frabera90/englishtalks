import { PageHeader } from "@/components/ui";
import { SampleList } from "@/components/social/SampleList";
import { SocialBoard } from "@/components/social/SocialBoard";
import { FORMATS } from "@/lib/social/formats";
import Link from "next/link";
import { isoWeek, weekRangeLabel } from "@/lib/social/plan";
import { defaultSocialWeek, loadAllPosts, summariseWeeks } from "@/lib/studio/overview";
import { listSocialPosts } from "@/lib/store";
import { isClaudeConfigured } from "@/lib/engine/claude";
import { SOCIAL_SAMPLES } from "@/data/socialSamples";
import type { SocialPost } from "@/lib/social/types";

export const dynamic = "force-dynamic";

const TINT_CLASS = { lime: "bg-lime", lilac: "bg-lilac", coral: "bg-coral" } as const;

export default async function SocialPage({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  const { w } = await searchParams;
  const { posts: all } = await loadAllPosts();
  const weeks = summariseWeeks(all);
  // Without ?w= open the first week that has posts (from this week on), not an empty one.
  const week = w && /^\d{4}-W\d{2}$/.test(w) ? w : defaultSocialWeek(weeks, isoWeek());
  let posts: SocialPost[] = [];
  let saved: SocialPost[] = [];
  let error: string | null = null;
  try {
    [posts, saved] = await Promise.all([listSocialPosts(week), listSocialPosts("esempio")]);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Social" title={<>Tre post al giorno, <em>mai uguali</em>.</>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni giorno due post per Instagram e uno per LinkedIn, ognuno da una rubrica diversa. Lo Studio li scrive ruotando sui sei temi
          (4 a settimana seguono il tema del club); tu rivedi, correggi, approvi e scarichi i file. Le regole grafiche sono in <code>docs/art-direction-social.md</code>.
        </p>
      </PageHeader>

      {error && (
        <p className="mb-8 rounded-xl bg-bad-soft px-4 py-3 text-[14px]">
          Non riesco a leggere i post: {error}. Se usi Supabase, esegui la migrazione <code>004_social_posts.sql</code>.
        </p>
      )}

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <Link href="/studio/social/tutti" className="btn btn-primary">Vedi tutti i post</Link>
        <span className="mx-1 text-[13px] text-muted">oppure apri una settimana:</span>
        {weeks.map((s) => (
          <Link key={s.week} href={`/studio/social?w=${s.week}`} aria-current={s.week === week ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors ${s.week === week ? "border-ink bg-ink text-paper" : "border-line-2 hover:border-ink"}`}>
            <strong>Sett. {s.week.split("-W")[1]}</strong> · {weekRangeLabel(s.week)} · {s.total} post · {s.approved} approvati
          </Link>
        ))}
        {weeks.length === 0 && <span className="text-[13px] text-muted">nessuna settimana con post</span>}
      </div>

      <SocialBoard key={week} week={week} initial={posts} engineReady={isClaudeConfigured()} />

      <details className="mt-16">
        <summary className="display cursor-pointer text-[22px]">Le rubriche e gli esempi scritti a mano</summary>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FORMATS.map((f) => (
            <li key={f.id} className="rounded-[18px] border border-line bg-card p-4">
              <span className={`mb-2 inline-block h-2.5 w-10 rounded-full ${TINT_CLASS[f.tint]}`} />
              <p className="font-bold">{f.name}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-ink-2">{f.mechanic}</p>
              <p className="mt-2 text-[12px] text-muted">{f.platforms.map((p) => (p === "linkedin" ? "LinkedIn" : "Instagram")).join(" · ")}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <SampleList samples={SOCIAL_SAMPLES.map((s) => saved.find((x) => x.id === s.id) ?? s)} />
        </div>
      </details>
    </div>
  );
}
