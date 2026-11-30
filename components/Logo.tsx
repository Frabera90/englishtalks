import { COMMA_PATH } from "@/lib/brand";
// English Talks wordmark: stacked Fraunces with the lime comma — the "talk" mark.
export function CommaMark({ className = "", color = "var(--color-lime)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 60 90" className={className} aria-hidden fill={color}>
      <path d={COMMA_PATH} />
    </svg>
  );
}

export function Logo({ size = 28, tone = "ink" }: { size?: number; tone?: "ink" | "paper" }) {
  return (
    <span
      role="img"
      aria-label="English Talks"
      className="inline-block font-serif leading-[0.84]"
      style={{
        fontSize: size,
        fontWeight: 800,
        letterSpacing: "-0.045em",
        fontVariationSettings: '"SOFT" 100, "opsz" 144',
        color: tone === "ink" ? "var(--color-ink)" : "var(--color-paper)",
      }}
    >
      <span className="block">English</span>
      <span className="block whitespace-nowrap">
        Talks
        <CommaMark className="ml-[0.05em] inline-block align-baseline" />
      </span>
      <style>{`[aria-label="English Talks"] svg{width:0.34em;height:0.5em;transform:translateY(0.12em)}`}</style>
    </span>
  );
}
