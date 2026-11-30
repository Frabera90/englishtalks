"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { CarouselSlide, Topic } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";
import { AREA_HEX, BRAND } from "@/lib/brand";

// Instagram carousel in the English Talks editorial system (brand board):
//   cover    → deep green, lime organic shape, wordmark, lime italic subline, "Swipe to explore"
//   point    → warm white, small-caps kicker, Fraunces regular headline, page count
//   vocab    → lilac, "Word to steal", italic expression
//   question → lime with a coral shape, "Let's talk about it", "What's your take?"
// Designed at 1080×1350, shown scaled down, exported at full size.

const W = 1080;
const H = 1350;
const SCALE = 0.26;
const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Manrope Variable", system-ui, sans-serif';
const POINT_KICKERS = ["The bigger picture", "What we know", "Why it matters", "The twist", "Zoom out"];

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
        const url = await toPng(node, { width: W, height: H, pixelRatio: 1 });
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

  let pointIndex = 0;
  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0">
        <ol className="flex gap-4">
          {slides.map((s, i) => {
            const kicker = s.kind === "point" ? POINT_KICKERS[pointIndex++ % POINT_KICKERS.length] : undefined;
            return (
              <li key={i} className="shrink-0 overflow-hidden rounded-xl ring-1 ring-line" style={{ width: W * SCALE, height: H * SCALE }}>
                <div style={{ transform: `scale(${SCALE})`, transformOrigin: "top left", width: W, height: H }}>
                  <Slide ref={(el) => { refs.current[i] = el; }} slide={s} index={i} total={slides.length} topic={topic} kicker={kicker} />
                </div>
              </li>
            );
          })}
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

function Kicker({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <p style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1.25, color, margin: 0 }}>
      {children}
    </p>
  );
}

function Wordmark({ light, size = 60 }: { light: boolean; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={light ? "/brand/logo-light.png" : "/brand/logo.png"} alt="English Talks" style={{ height: size * 1.75, width: (size * 1.75 * 824) / 430, maxWidth: "none", alignSelf: "flex-start", display: "block" }} />;
}

function Slide(props: { slide: CarouselSlide; index: number; total: number; topic: Topic; kicker?: string; ref: React.Ref<HTMLDivElement> }) {
  const { slide, index, total, topic, kicker, ref } = props;
  const n = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const base: React.CSSProperties = { width: W, height: H, position: "relative", overflow: "hidden", padding: 80, display: "flex", flexDirection: "column", fontFamily: SANS };
  const headline = (size: number, weight: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
    fontFamily: SERIF, fontWeight: weight, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.02em", color, margin: 0,
    fontVariationSettings: '"SOFT" 50, "opsz" 144', ...extra,
  });
  const footer = (text: string, color: string) => (
    <p style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", textTransform: "uppercase", color, margin: 0 }}>{text} →</p>
  );

  if (slide.kind === "cover") {
    return (
      <div ref={ref} style={{ ...base, background: BRAND.deepGreen }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }} aria-hidden>
          <path d="M790 0H1080V1350H900C760 1280 700 1120 770 960C840 800 1010 720 930 500C870 330 730 200 790 0Z" fill={BRAND.lime} />
        </svg>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <Wordmark light size={66} />
          <div style={{ marginTop: "auto", maxWidth: 720, display: "flex", flexDirection: "column", gap: 36 }}>
            <Kicker color={BRAND.lime}>Ideas worth talking about · {AREA_LABEL[topic.area]}</Kicker>
            <h2 style={headline(slide.title.length > 40 ? 96 : 112, 800, BRAND.warmWhite)}>{slide.title}</h2>
            {slide.body && <p style={headline(64, 600, BRAND.lime, { fontStyle: "italic", lineHeight: 1.08 })}>{slide.body}</p>}
          </div>
          <div style={{ marginTop: 72 }}>{footer("Swipe to explore", BRAND.warmWhite)}</div>
        </div>
      </div>
    );
  }

  if (slide.kind === "question") {
    return (
      <div ref={ref} style={{ ...base, background: BRAND.lime }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }} aria-hidden>
          
        </svg>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <img src="/brand/comma-coral.png" alt="" style={{ position: "absolute", right: -40, top: -60, width: 300, height: "auto" }} />
          <Kicker color={BRAND.deepGreen}>Let&apos;s talk<br />about it</Kicker>
          <h2 style={{ ...headline(slide.title.length > 50 ? 92 : 108, 400, BRAND.deepGreen), marginTop: 140, maxWidth: 900 }}>{slide.title}</h2>
          <div style={{ marginTop: "auto" }}>{footer("What's your take?", BRAND.deepGreen)}</div>
        </div>
      </div>
    );
  }

  if (slide.kind === "vocab") {
    return (
      <div ref={ref} style={{ ...base, background: BRAND.lilac }}>
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Kicker color={BRAND.deepGreen}>Word to steal</Kicker>
          <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 40 }}>
            <img src="/brand/comma-green.png" alt="" style={{ width: 70, height: "auto" }} />
            <h2 style={headline(slide.title.length > 22 ? 108 : 136, 700, BRAND.deepGreen, { fontStyle: "italic" })}>{slide.title}</h2>
            {slide.body && <p style={{ fontFamily: SANS, fontSize: 42, lineHeight: 1.35, fontWeight: 600, color: BRAND.deepGreen, margin: 0, maxWidth: 860 }}>{slide.body}</p>}
          </div>
          <p style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: BRAND.deepGreen, margin: 0 }}>{n}</p>
        </div>
      </div>
    );
  }

  // point
  return (
    <div ref={ref} style={{ ...base, background: BRAND.warmWhite }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }} aria-hidden>
        <circle cx="1020" cy="1300" r="300" fill={AREA_HEX[topic.area]} />
      </svg>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <Kicker color={BRAND.deepGreen}>{kicker}</Kicker>
        <h2 style={{ ...headline(slide.title.length > 40 ? 92 : 112, 400, BRAND.deepGreen), marginTop: 120, maxWidth: 900 }}>{slide.title}</h2>
        {slide.body && (
          <p style={{ fontFamily: SANS, fontSize: 40, lineHeight: 1.4, fontWeight: 500, color: BRAND.muted, marginTop: 48, maxWidth: 820 }}>{slide.body}</p>
        )}
        <p style={{ marginTop: "auto", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: BRAND.deepGreen }}>{n}</p>
      </div>
    </div>
  );
}
