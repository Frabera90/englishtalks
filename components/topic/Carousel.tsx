"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { CarouselSlide, Topic } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";

// Slides are designed at 1080×1350 (Instagram portrait) and shown scaled down.
// Export renders each slide at full size to PNG.

const AREA_HEX = { work: "#2f4a6b", design: "#a9532f", culture: "#5b6838" } as const;
const W = 1080;
const H = 1350;
const SCALE = 0.26;

export function Carousel({ topic, slides }: { topic: Topic; slides: CarouselSlide[] }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function exportAll() {
    setExporting(true);
    setError(null);
    try {
      await document.fonts.ready;
      for (let i = 0; i < slides.length; i++) {
        const node = refs.current[i];
        if (!node) continue;
        const url = await toPng(node, { width: W, height: H, pixelRatio: 1, style: { transform: "none" } });
        const a = document.createElement("a");
        a.href = url;
        a.download = `${topic.id}-slide-${String(i + 1).padStart(2, "0")}.png`;
        a.click();
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Esportazione non riuscita");
    }
    setExporting(false);
  }

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0">
        <ol className="flex gap-4">
          {slides.map((s, i) => (
            <li key={i} className="shrink-0 overflow-hidden rounded-lg ring-1 ring-line" style={{ width: W * SCALE, height: H * SCALE }}>
              <div style={{ transform: `scale(${SCALE})`, transformOrigin: "top left", width: W, height: H }}>
                <Slide ref={(el) => { refs.current[i] = el; }} slide={s} index={i} total={slides.length} area={topic.area} />
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button className="btn btn-primary" onClick={exportAll} disabled={exporting}>
          {exporting ? "Esporto…" : `Scarica ${slides.length} PNG`}
        </button>
        {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
      </div>
    </div>
  );
}

function Slide({ slide, index, total, area, ref }: { slide: CarouselSlide; index: number; total: number; area: Topic["area"]; ref: React.Ref<HTMLDivElement> }) {
  const dark = slide.kind === "cover" || slide.kind === "question";
  const accent = AREA_HEX[area];
  const bg = dark ? "#1d1b18" : slide.kind === "vocab" ? "#f1e1da" : "#f6f2ea";
  const fg = dark ? "#f6f2ea" : "#1d1b18";

  return (
    <div ref={ref} style={{ width: W, height: H, background: bg, color: fg, padding: 96, display: "flex", flexDirection: "column", fontFamily: "var(--font-sans)", position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, opacity: 0.7 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 18, height: 18, borderRadius: 99, background: accent }} />
          {AREA_LABEL[area]}
        </span>
        <span>{index + 1} / {total}</span>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: slide.kind === "point" ? "center" : "flex-end", gap: 40 }}>
        {slide.kind === "vocab" && <span style={{ fontSize: 28, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: "#8a2e1e" }}>Word to steal</span>}
        <h2 style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          fontStyle: slide.kind === "vocab" ? "italic" : "normal",
          fontSize: slide.kind === "cover" ? 118 : slide.kind === "question" ? 92 : slide.title.length < 14 ? 150 : 88,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          margin: 0,
        }}>
          {slide.title}
        </h2>
        {slide.body && (
          <p style={{ fontFamily: slide.kind === "point" ? "var(--font-serif)" : "var(--font-sans)", fontSize: slide.kind === "point" ? 46 : 38, lineHeight: 1.3, margin: 0, opacity: 0.85, maxWidth: 860 }}>
            {slide.body}
          </p>
        )}
      </div>

      <div style={{ marginTop: 72, display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2px solid ${dark ? "rgba(246,242,234,0.2)" : "rgba(29,27,24,0.15)"}`, paddingTop: 32 }}>
        <span style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 40 }}>English Talks</span>
        <span style={{ fontSize: 24, opacity: 0.6 }}>{index === total - 1 ? "Talk about it in English" : "Swipe →"}</span>
      </div>
    </div>
  );
}
