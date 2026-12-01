import { PageHeader } from "@/components/ui";
import { PostPreview } from "@/components/social/PostPreview";
import { FORMATS } from "@/lib/social/formats";
import { SOCIAL_SAMPLES } from "@/data/socialSamples";

export const dynamic = "force-dynamic";

const TINT_CLASS = { lime: "bg-lime", lilac: "bg-lilac", coral: "bg-coral" } as const;

export default function SocialPage() {
  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Social" title={<>Due post al giorno, <em>mai uguali</em>.</>}>
        <p className="max-w-xl text-[15px] text-ink-2">
          Ogni post appartiene a una rubrica con una meccanica fissa. Il lunedì lo Studio scrive la settimana sul tema del club;
          tu rivedi, scarichi i file e pubblichi.
        </p>
      </PageHeader>

      <section className="mb-12">
        <h2 className="display mb-4 text-[24px]">Le rubriche</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FORMATS.map((f) => (
            <li key={f.id} className="rounded-[18px] border border-line bg-card p-4">
              <span className={`mb-2 inline-block h-2.5 w-10 rounded-full ${TINT_CLASS[f.tint]}`} />
              <p className="font-bold">{f.name}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-ink-2">{f.mechanic}</p>
              <p className="mt-2 text-[12px] text-muted">{f.platforms.map((p) => (p === "linkedin" ? "LinkedIn" : "Instagram")).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="display mb-4 text-[24px]">Esempi</h2>
        <div className="space-y-6">
          {SOCIAL_SAMPLES.map((p) => <PostPreview key={p.id} post={p} />)}
        </div>
      </section>
    </div>
  );
}
