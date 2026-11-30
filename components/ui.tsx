import type { Area, PublishStatus, StepStatus } from "@/lib/types";
import { AREA_LABEL, PUBLISH_LABEL } from "@/lib/types";

const AREA_STYLE: Record<Area, string> = {
  work: "text-work bg-work-soft",
  design: "text-design bg-design-soft",
  culture: "text-culture bg-culture-soft",
};
export const AREA_DOT: Record<Area, string> = { work: "bg-work", design: "bg-design", culture: "bg-culture" };

export function AreaTag({ area }: { area: Area }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${AREA_STYLE[area]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${AREA_DOT[area]}`} />
      {AREA_LABEL[area]}
    </span>
  );
}

const PUBLISH_STYLE: Record<PublishStatus, string> = {
  draft: "text-muted border-line-2",
  scheduled: "text-work border-work/30",
  blocked: "text-bad border-bad/30 bg-bad-soft",
  published: "text-ok border-ok/30 bg-ok-soft",
  failed: "text-warn border-warn/30 bg-warn-soft",
};

export function PublishPill({ status }: { status: PublishStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${PUBLISH_STYLE[status]}`}>
      {PUBLISH_LABEL[status]}
    </span>
  );
}

export function StepDot({ status }: { status: StepStatus }) {
  const cls =
    status === "done" ? "bg-ok" : status === "running" ? "bg-warn animate-pulse" : status === "error" ? "bg-bad" : "bg-line-2";
  return <span className={`inline-block h-2 w-2 rounded-full ${cls}`} aria-hidden />;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function SampleNotice() {
  return (
    <p className="rounded-lg border border-dashed border-line-2 px-3 py-2 text-[12px] text-muted">
      Contenuto di esempio scritto a mano da fonti verificate, non generato dal motore.
    </p>
  );
}

export function formatRome(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) {
  return new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", ...opts });
}
