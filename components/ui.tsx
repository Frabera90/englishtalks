import type { Area, PublishStatus, StepStatus } from "@/lib/types";
import { AREA_LABEL, PUBLISH_LABEL } from "@/lib/types";

// Vertical pills, as in the brand board: solid fill, dark green text (warm white on Innovation).
export const AREA_FILL: Record<Area, string> = {
  design: "bg-lime text-ink",
  work: "bg-lilac text-ink",
  culture: "bg-coral text-ink",
  innovation: "bg-ink text-paper",
};
export const AREA_DOT: Record<Area, string> = {
  design: "bg-lime ring-1 ring-ink/15",
  work: "bg-lilac-deep ring-1 ring-ink/15",
  culture: "bg-coral",
  innovation: "bg-ink",
};

export function AreaTag({ area }: { area: Area }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${AREA_FILL[area]}`}>
      {AREA_LABEL[area]}
    </span>
  );
}

const PUBLISH_STYLE: Record<PublishStatus, string> = {
  draft: "text-muted border-line-2",
  scheduled: "text-ink border-ink/25 bg-card",
  blocked: "text-bad border-bad/30 bg-bad-soft",
  published: "text-ink border-transparent bg-lime",
  failed: "text-warn border-warn/30 bg-warn-soft",
};

export function PublishPill({ status }: { status: PublishStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${PUBLISH_STYLE[status]}`}>
      {PUBLISH_LABEL[status]}
    </span>
  );
}

export function StepDot({ status }: { status: StepStatus }) {
  const cls =
    status === "done" ? "bg-ink" : status === "running" ? "bg-lime animate-pulse ring-1 ring-ink/30" : status === "error" ? "bg-bad" : "bg-line-2";
  return <span className={`inline-block h-2 w-2 rounded-full ${cls}`} aria-hidden />;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="display text-4xl md:text-[56px]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function SampleNotice() {
  return (
    <p className="rounded-xl border border-dashed border-line-2 px-3 py-2 text-[12px] text-muted">
      Contenuto di esempio scritto a mano da fonti verificate, non generato dal motore.
    </p>
  );
}

export function formatRome(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) {
  return new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", ...opts });
}
