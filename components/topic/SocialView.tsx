"use client";
import { useState } from "react";
import type { Topic } from "@/lib/types";
import { Empty } from "./BriefView";
import { Carousel } from "./Carousel";
import { ReelPreview } from "./ReelPreview";

export function SocialView({ topic, ttsReady }: { topic: Topic; ttsReady: boolean }) {
  const s = topic.social;
  if (!s) return <Empty text="I contenuti social non sono ancora stati generati. Dalla stessa ricerca il motore scrive post LinkedIn, carosello, reel e la sezione della newsletter." />;
  return (
    <div className="space-y-20">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,560px)_1fr]">
        <div>
          <Heading label="LinkedIn" meta={`${s.linkedin.length} caratteri`} copy={s.linkedin} />
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-ink font-serif text-[15px] italic text-paper">ET</div>
              <div>
                <p className="text-[14px] font-semibold">English Talks</p>
                <p className="text-[12px] text-muted">Anteprima del post</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2">{s.linkedin}</p>
          </div>
        </div>
        <div>
          <Heading label="Newsletter · The English Brief" copy={`${s.newsletter.heading}\n\n${s.newsletter.body}`} />
          <div className="rounded-2xl bg-card p-6 ring-1 ring-line">
            <p className="display mb-3 text-2xl">{s.newsletter.heading}</p>
            <div className="prose-ed !text-[17px]">
              {s.newsletter.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </div>
      </section>

      <section>
        <Heading label="Instagram · carosello" meta={`${s.carousel.slides.length} slide · 1080×1350`} copy={s.carousel.caption} copyLabel="Copia caption" />
        <Carousel topic={topic} slides={s.carousel.slides} />
        <p className="mt-4 max-w-2xl whitespace-pre-wrap text-[13px] text-muted">{s.carousel.caption}</p>
      </section>

      <section>
        <Heading label="Instagram · reel" meta={`${Math.round(s.reel.beats.at(-1)?.end ?? 0)} secondi · 9:16`} copy={s.reel.caption} copyLabel="Copia caption" />
        <ReelPreview topic={topic} ttsReady={ttsReady} />
      </section>
    </div>
  );
}

function Heading({ label, meta, copy, copyLabel = "Copia testo" }: { label: string; meta?: string; copy?: string; copyLabel?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <p className="eyebrow">{label}</p>
        {meta && <p className="mt-1 text-[12px] text-muted">{meta}</p>}
      </div>
      {copy && (
        <button className="btn btn-ghost !py-1.5" onClick={async () => { await navigator.clipboard.writeText(copy); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
          {copied ? "Copiato" : copyLabel}
        </button>
      )}
    </div>
  );
}
