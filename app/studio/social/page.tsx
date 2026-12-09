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
import { autopilotMode, postsWithoutFiles, renderJobReady } from "@/lib/social/autopilotServer";
import { AUTOPILOT_MODES, SLOT_TIME } from "@/lib/social/autopilot";
import { instagramReady } from "@/lib/publish/instagram";
import { linkedinReady } from "@/lib/publish/linkedin";
import { UgcButton } from "@/components/social/UgcButton";
import { UGC_POSTS } from "@/data/ugcPosts";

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

      <AutopilotBox />
      <UgcButton total={UGC_POSTS.length} />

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

/** Where the autopilot stands. Switches live in Vercel (no secret is printed here). */
async function AutopilotBox() {
  const mode = autopilotMode();
  const missing = await postsWithoutFiles(30).catch(() => [] as string[]);
  const dispatch = renderJobReady();
  const ig = instagramReady();
  const li = linkedinReady();
  const token = (process.env.AUTOMATION_TOKEN?.trim().length ?? 0) >= 24;
  const Dot = ({ on }: { on: boolean }) => <span className={`inline-block h-2.5 w-2.5 rounded-full ${on ? "bg-lime ring-1 ring-ink/30" : "bg-line"}`} />;
  return (
    <section className="mb-8 rounded-[22px] border border-line bg-card p-5">
      <h2 className="text-[15px] font-extrabold">Pilota automatico</h2>
      <p className="mt-1 text-[14px] text-ink-2">{AUTOPILOT_MODES[mode]}.</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
        <li className="flex items-center gap-2"><Dot on={token} /> Collegamento con il runner {token ? "attivo" : "da configurare"}</li>
        <li className="flex items-center gap-2"><Dot on={ig} /> Instagram {ig ? "collegato" : "non collegato"}</li>
        <li className="flex items-center gap-2"><Dot on={li} /> LinkedIn {li ? "collegato" : "non collegato"}</li>
        <li className="flex items-center gap-2"><Dot on={dispatch} /> Preparazione file avviata dal sito {dispatch ? "attiva" : "da configurare (GITHUB_DISPATCH_TOKEN)"}</li>
      </ul>
      {mode !== "off" && ig && (missing.length
        ? <p className="mt-3 rounded-xl bg-bad-soft p-3 text-[13.5px]"><b>Attenzione:</b> {missing.length} post approvati escono nelle prossime 30 ore e non hanno ancora i file ({missing.join(", ")}). Se restano così a meno di un&apos;ora dall&apos;uscita, avvia a mano GitHub → Actions → Social autopilot → Run workflow.</p>
        : <p className="mt-3 text-[13.5px] font-semibold">Tutti i post approvati delle prossime 30 ore hanno i file pronti.</p>)}
      <p className="mt-3 text-[13px] text-muted">
        Orari di uscita: Instagram {SLOT_TIME.ig} e {SLOT_TIME.ig2}, LinkedIn {SLOT_TIME.li}; il post esce tra mezz&apos;ora prima e mezz&apos;ora dopo. I file si preparano in anticipo (GitHub), la pubblicazione la fa il sito (Vercel Cron). Senza Instagram o LinkedIn collegati prepara solo i file, per prova.
        Come si accende: <code>docs/social-autopilot.md</code>.
      </p>
    </section>
  );
}
