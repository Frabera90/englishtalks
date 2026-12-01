/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import type { SocialPost } from "@/lib/social/types";
import { formatById, TINT_HEX } from "@/lib/social/formats";
import { BRAND } from "@/lib/brand";

// Slides for the content machine, designed at 1080×1350 (Instagram 4:5, also fine as a LinkedIn document).
// Inline styles only, so html-to-image exports exactly what the Studio shows.

export const W = 1080;
export const H = 1350;
const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Manrope Variable", system-ui, sans-serif';
const INK = BRAND.deepGreen;
const PAPER = BRAND.warmWhite;
const SOFT = '"SOFT" 50, "opsz" 144';

/** Picks a font size from the text length: [[maxChars, size], …, fallback]. */
function fit(text: string, steps: [number, number][], fallback: number) {
  for (const [max, size] of steps) if (text.length <= max) return size;
  return fallback;
}

const serif = (size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SERIF, fontSize: size, lineHeight: 1.06, letterSpacing: "-0.02em", fontWeight: 600,
  fontVariationSettings: SOFT, margin: 0, ...extra,
});
const sans = (size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SANS, fontSize: size, lineHeight: 1.38, fontWeight: 500, margin: 0, ...extra,
});
const kicker = (color: string): CSSProperties => ({
  fontFamily: SANS, fontSize: 26, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color, margin: 0,
});

function Frame(props: { bg: string; dark?: boolean; chip: string; chipBg: string; page: number; total: number; children: ReactNode; foot?: string }) {
  const { bg, dark, chip, chipBg, page, total, children, foot } = props;
  const fg = dark ? PAPER : INK;
  return (
    <div style={{ width: W, height: H, background: bg, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", padding: "76px 84px 70px", color: fg }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
        <span style={{ ...kicker(INK), background: chipBg, borderRadius: 999, padding: "14px 26px 13px" }}>{chip}</span>
        <img src={dark ? "/brand/logo-light.png" : "/brand/logo.png"} alt="English Talks" style={{ height: 92, width: (92 * 824) / 430 }} />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>{children}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
        <span style={sans(26, { fontWeight: 700, color: fg, opacity: 0.75 })}>{String(page).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
        <span style={sans(26, { fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: fg })}>{foot ?? (page < total ? "Scorri →" : "")}</span>
      </div>
    </div>
  );
}

function Bubble({ children, bg, color = INK, tail = "left", size }: { children: ReactNode; bg: string; color?: string; tail?: "left" | "right"; size: number }) {
  return (
    <div style={{ position: "relative", alignSelf: tail === "left" ? "flex-start" : "flex-end", maxWidth: "100%" }}>
      <div style={{ background: bg, color, borderRadius: 44, [tail === "left" ? "borderTopLeftRadius" : "borderTopRightRadius"]: 10, padding: "36px 46px 40px", boxShadow: "0 24px 60px -30px rgba(24,60,54,0.45)" }}>
        <p style={serif(size, { fontStyle: "italic", fontWeight: 500, color })}>{children}</p>
      </div>
    </div>
  );
}

function Comma({ color, style }: { color: "green" | "lime" | "coral" | "lilac"; style: CSSProperties }) {
  return <img src={`/brand/comma-${color}.png`} alt="" style={{ position: "absolute", height: "auto", zIndex: 0, ...style }} />;
}

/** Marks every occurrence of the given snippets inside a text. */
function Marked({ text, marks, style }: { text: string; marks: string[]; style: CSSProperties }) {
  const found = marks.filter((m) => m && text.includes(m));
  if (!found.length) return <>{text}</>;
  const re = new RegExp(`(${found.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return <>{text.split(re).map((part, i) => (found.includes(part) ? <span key={i} style={style}>{part}</span> : <span key={i}>{part}</span>))}</>;
}

function Cta({ post, page, total, line }: { post: SocialPost; page: number; total: number; line: string }) {
  const f = formatById(post.format);
  return (
    <Frame bg={TINT_HEX[f.tint]} chip={f.name} chipBg={PAPER} page={page} total={total} foot="English Talks">
      <Comma color={f.tint === "lime" ? "coral" : "green"} style={{ right: 0, top: 70, width: 170 }} />
      <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 44, position: "relative", zIndex: 1, maxWidth: 860 }}>
        <p style={serif(fit(line, [[40, 104], [70, 88]], 74), { fontWeight: 700 })}>{line}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <p style={sans(40, { fontWeight: 700 })}>Salvalo per quando ti serve.</p>
          <p style={sans(40, { fontWeight: 700 })}>Mandalo al collega che ne ha bisogno.</p>
        </div>
      </div>
      <p style={sans(30, { fontWeight: 600, maxWidth: 820, marginBottom: 36 })}>
        English Talks è il club dove ogni settimana parli inglese con lo stesso piccolo gruppo.
      </p>
    </Frame>
  );
}

export function slidesFor(post: SocialPost): ReactNode[] {
  const f = formatById(post.format);
  const tint = TINT_HEX[f.tint];

  if (post.format === "momento") {
    const c = post.content;
    const total = 3 + c.answers.length + 1;
    const fills = [PAPER, BRAND.lilac, "#e7f8cf"];
    return [
      <Frame key="cover" bg={INK} dark chip={f.name} chipBg={tint} page={1} total={total} foot="Tre modi per rispondere →">
        <Comma color="lime" style={{ right: 0, top: 80, width: 190 }} />
        <div style={{ marginTop: "auto", marginBottom: 70, display: "flex", flexDirection: "column", gap: 54, position: "relative", zIndex: 1 }}>
          <p style={serif(fit(post.hook, [[50, 96], [90, 82]], 68), { color: PAPER, fontWeight: 700, maxWidth: 880 })}>{post.hook}</p>
          <Bubble bg={tint} size={fit(c.trigger, [[20, 104], [40, 84]], 68)}>“{c.trigger}”</Bubble>
        </div>
      </Frame>,
      <Frame key="situation" bg={PAPER} chip="La situazione" chipBg={tint} page={2} total={total}>
        <div style={{ marginTop: "auto", marginBottom: "auto" }}>
          <p style={serif(fit(c.situation, [[110, 76], [180, 64]], 54), { fontWeight: 500 })}>{c.situation}</p>
        </div>
      </Frame>,
      ...c.answers.map((a, i) => (
        <Frame key={a.level} bg={fills[i] ?? PAPER} chip={`${i + 1} · ${a.level}`} chipBg={i === 2 ? tint : PAPER} page={3 + i} total={total}>
          <div style={{ display: "flex", gap: 14, marginTop: 64 }}>
            {[0, 1, 2].map((d) => <span key={d} style={{ width: 120, height: 14, borderRadius: 99, background: d <= i ? INK : "rgba(24,60,54,0.15)" }} />)}
          </div>
          <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 56 }}>
            <Bubble bg={i === 2 ? INK : "#fffefa"} color={i === 2 ? PAPER : INK} size={fit(a.en, [[40, 78], [80, 66], [130, 56]], 48)}>“{a.en}”</Bubble>
            <p style={sans(fit(a.note, [[110, 40]], 35), { fontWeight: 500, maxWidth: 860 })}>{a.note}</p>
          </div>
        </Frame>
      )),
      <Frame key="formula" bg={INK} dark chip="La formula" chipBg={tint} page={total - 1} total={total}>
        <div style={{ marginTop: "auto", marginBottom: "auto" }}>
          <p style={serif(fit(c.formula, [[90, 80], [150, 66]], 56), { color: PAPER, fontWeight: 500 })}>{c.formula}</p>
        </div>
      </Frame>,
      <Cta key="cta" post={post} page={total} total={total} line="La prossima call è tua." />,
    ];
  }

  if (post.format === "cosa-intendono") {
    const c = post.content;
    const total = c.items.length + 2;
    return [
      <Frame key="cover" bg={tint} chip={f.name} chipBg={PAPER} page={1} total={total}>
        <div style={{ marginTop: "auto", marginBottom: 60, display: "flex", flexDirection: "column", gap: 48 }}>
          <p style={serif(fit(post.hook, [[50, 104], [90, 86]], 72), { fontWeight: 700 })}>{post.hook}</p>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <span style={{ ...kicker(INK), background: PAPER, borderRadius: 999, padding: "14px 24px" }}>Cosa dicono</span>
            <span style={sans(44, { fontWeight: 800 })}>→</span>
            <span style={{ ...kicker(PAPER), background: INK, borderRadius: 999, padding: "14px 24px" }}>Cosa intendono</span>
          </div>
        </div>
      </Frame>,
      ...c.items.map((it, i) => (
        <Frame key={it.phrase} bg={i % 2 ? BRAND.lilac : PAPER} chip={`${i + 1} di ${c.items.length}`} chipBg={i % 2 ? PAPER : tint} page={i + 2} total={total}>
          <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 54 }}>
            <Bubble bg="#fffefa" size={fit(it.phrase, [[24, 92], [44, 76]], 62)}>“{it.phrase}”</Bubble>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, paddingLeft: 8 }}>
              <p style={kicker(INK)}>Cosa intendono</p>
              <p style={serif(fit(it.means, [[70, 64], [120, 54]], 46), { fontWeight: 500 })}>{it.means}</p>
            </div>
          </div>
        </Frame>
      )),
      <Cta key="cta" post={post} page={total} total={total} line="Quale ti è già capitato? Dillo nei commenti." />,
    ];
  }

  if (post.format === "prima-dopo") {
    const c = post.content;
    const total = 3 + c.changes.length + 1;
    const card = (label: string, labelBg: string, text: string, marks: string[], markStyle: CSSProperties) => (
      <div style={{ background: "#fffefa", borderRadius: 36, padding: "44px 48px", boxShadow: "0 24px 60px -34px rgba(24,60,54,0.5)", display: "flex", flexDirection: "column", gap: 24 }}>
        <span style={{ ...kicker(INK), alignSelf: "flex-start", background: labelBg, borderRadius: 999, padding: "10px 20px" }}>{label}</span>
        <p style={sans(fit(text, [[220, 40], [320, 36]], 32), { whiteSpace: "pre-line", fontWeight: 500, lineHeight: 1.5 })}>
          <Marked text={text} marks={marks} style={markStyle} />
        </p>
      </div>
    );
    return [
      <Frame key="cover" bg={tint} chip={f.name} chipBg={PAPER} page={1} total={total}>
        <Comma color="green" style={{ right: 0, top: 80, width: 190 }} />
        <div style={{ marginTop: "auto", marginBottom: 60, position: "relative", zIndex: 1, maxWidth: 880 }}>
          <p style={serif(fit(post.hook, [[60, 96], [100, 80]], 66), { fontWeight: 700 })}>{post.hook}</p>
        </div>
      </Frame>,
      <Frame key="before" bg={PAPER} chip="Prima" chipBg={tint} page={2} total={total}>
        <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 36 }}>
          <p style={sans(34, { fontWeight: 600, color: BRAND.muted })}>{c.context}</p>
          {card("Scritta da un italiano", "#ffe4de", c.before, c.changes.map((x) => x.from), { textDecoration: "underline wavy", textDecorationColor: BRAND.coral, textDecorationThickness: 4, textUnderlineOffset: 10 })}
        </div>
      </Frame>,
      <Frame key="after" bg="#e7f8cf" chip="Dopo" chipBg={TINT_HEX.lime} page={3} total={total}>
        <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 36 }}>
          <p style={sans(34, { fontWeight: 600, color: BRAND.muted })}>Come la scriverebbe un madrelingua:</p>
          {card("Versione naturale", TINT_HEX.lime, c.after, c.changes.map((x) => x.to), { background: TINT_HEX.lime, borderRadius: 8, padding: "0 6px", fontWeight: 700 })}
        </div>
      </Frame>,
      ...c.changes.map((ch, i) => (
        <Frame key={ch.from} bg={i % 2 ? BRAND.lilac : PAPER} chip={`Cosa è cambiato · ${i + 1}`} chipBg={i % 2 ? PAPER : tint} page={4 + i} total={total}>
          <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 40 }}>
            <p style={serif(fit(ch.from, [[40, 60], [80, 50]], 42), { fontWeight: 500, textDecoration: "line-through", textDecorationColor: BRAND.coral, textDecorationThickness: 5, opacity: 0.6 })}>{ch.from}</p>
            <p style={serif(fit(ch.to, [[40, 76], [80, 62]], 50), { fontWeight: 700 })}>{ch.to}</p>
            <p style={sans(fit(ch.why, [[120, 40]], 35), { maxWidth: 880 })}>{ch.why}</p>
          </div>
        </Frame>
      )),
      <Cta key="cta" post={post} page={total} total={total} line="Riscrivi la tua prossima email così." />,
    ];
  }

  // Formats not designed yet: a single placeholder so the Studio still shows something.
  return [
    <Frame key="todo" bg={PAPER} chip={f.name} chipBg={tint} page={1} total={1}>
      <div style={{ marginTop: "auto", marginBottom: "auto" }}>
        <p style={serif(80, { fontWeight: 700 })}>{post.hook}</p>
        <p style={sans(34, { marginTop: 30, color: BRAND.muted })}>Grafica di questa rubrica in arrivo.</p>
      </div>
    </Frame>,
  ];
}
