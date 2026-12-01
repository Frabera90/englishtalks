/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import type { SocialPost } from "@/lib/social/types";
import { formatById } from "@/lib/social/formats";
import { BRAND } from "@/lib/brand";

// Slides for the content machine, 1080×1350 (Instagram 4:5, also used as LinkedIn document pages).
// Art direction: a contemporary cultural brand, not a language school.
//   - Fraunces is the protagonist, very large; *italic* marks the key words (write them between asterisks).
//   - Solid alternating fills. No cards, shadows or gradients.
//   - Oversized commas, organic shapes and hand-drawn marks (swashes, sparks, loops).
//   - Asymmetric layouts: every slide has its own rhythm.
//   - Logo and page number small and always in the same place.
// Inline styles only, so html-to-image exports exactly what the Studio shows.

export const W = 1080;
export const H = 1350;
const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Manrope Variable", system-ui, sans-serif';
const INK = BRAND.deepGreen;
const PAPER = BRAND.warmWhite;
const LIME = BRAND.lime;
const LILAC = BRAND.lilac;
const CORAL = BRAND.coral;
const LILAC_DEEP = "#cfc6ff";

type Bg = { bg: string; fg: string; accent: string; dark?: boolean };
const PAPER_BG: Bg = { bg: PAPER, fg: INK, accent: LIME };
const LILAC_BG: Bg = { bg: LILAC, fg: INK, accent: LIME };
const LIME_BG: Bg = { bg: LIME, fg: INK, accent: CORAL };
const INK_BG: Bg = { bg: INK, fg: PAPER, accent: LIME, dark: true };
const CORAL_BG: Bg = { bg: CORAL, fg: INK, accent: INK };
/** The rhythm of fills for inner slides: never the same twice in a row. */
const RHYTHM: Bg[] = [PAPER_BG, LILAC_BG, INK_BG, PAPER_BG, LIME_BG, LILAC_BG, INK_BG, LIME_BG];

function fit(text: string, steps: [number, number][], fallback: number) {
  const len = text.replace(/\*/g, "").length;
  for (const [max, size] of steps) if (len <= max) return size;
  return fallback;
}

/** "Let's take this *offline*." → roman with the starred words in italic (optionally coloured). */
const smart = (t: string) => t.replace(/(\w)'(\w)/g, "$1’$2").replace(/'/g, "’");

function Em({ text, color }: { text: string; color?: string }) {
  const parts = smart(text).split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") && p.length > 2
          ? <span key={i} style={{ fontStyle: "italic", fontWeight: 600, color }}>{p.slice(1, -1)}</span>
          : <span key={i}>{p}</span>,
      )}
    </>
  );
}

const display = (size: number, color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SERIF, fontSize: size, lineHeight: 0.98, letterSpacing: "-0.028em", fontWeight: 760,
  fontVariationSettings: '"SOFT" 30, "opsz" 144, "WONK" 1', color, margin: 0, ...extra,
});
const body = (size: number, color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SERIF, fontSize: size, lineHeight: 1.16, letterSpacing: "-0.01em", fontWeight: 400,
  fontVariationSettings: '"SOFT" 50, "opsz" 36', color, margin: 0, ...extra,
});
const label = (color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SANS, fontSize: 25, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", lineHeight: 1.3, color, margin: 0, ...extra,
});

/* ---------- hand-drawn marks ---------- */

function Swash({ color, width = 420, style }: { color: string; width?: number; style?: CSSProperties }) {
  return (
    <svg width={width} height={width * 0.12} viewBox="0 0 400 48" style={{ display: "block", overflow: "visible", ...style }} aria-hidden>
      <path d="M6 30 C 90 14, 210 8, 392 16" fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" />
      <path d="M40 40 C 140 30, 250 28, 330 32" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}
function DoubleScribble({ color, width = 420, style }: { color: string; width?: number; style?: CSSProperties }) {
  return (
    <svg width={width} height={width * 0.16} viewBox="0 0 400 64" style={{ display: "block", overflow: "visible", ...style }} aria-hidden>
      <path d="M8 40 C 120 14, 260 10, 392 18 C 300 22, 170 34, 30 52 C 140 46, 260 42, 380 44" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function Sparks({ color, size = 120, style }: { color: string; size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", overflow: "visible", ...style }} aria-hidden>
      <path d="M18 70 L8 30" stroke={color} strokeWidth="9" strokeLinecap="round" />
      <path d="M40 62 L62 14" stroke={color} strokeWidth="9" strokeLinecap="round" />
      <path d="M58 82 L96 64" stroke={color} strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}
function Loop({ color, size = 300, style }: { color: string; size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 300 240" style={{ position: "absolute", overflow: "visible", ...style }} aria-hidden>
      <path d="M40 150 C 10 70, 110 10, 200 30 C 290 50, 300 150, 220 200 C 170 230, 110 215, 90 195" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />
      <path d="M232 40 L 292 62 L 262 4 Z" fill={color} />
    </svg>
  );
}
function Leaves({ style }: { style?: CSSProperties }) {
  return (
    <svg width={420} height={420} viewBox="0 0 200 200" style={{ position: "absolute", ...style }} aria-hidden>
      <path d="M30 200 C 20 120, 70 60, 150 40 C 150 120, 110 180, 30 200 Z" fill={LILAC_DEEP} />
      <path d="M110 200 C 120 150, 160 110, 210 100 C 205 160, 170 195, 110 200 Z" fill={LILAC_DEEP} opacity="0.75" />
    </svg>
  );
}
function BigComma({ color, size = 520, style }: { color: "green" | "lime" | "coral" | "lilac"; size?: number; style?: CSSProperties }) {
  return <img src={`/brand/comma-${color}.png`} alt="" style={{ position: "absolute", width: size, height: "auto", ...style }} />;
}
function BigQuestion({ color, style }: { color: string; style?: CSSProperties }) {
  return <span aria-hidden style={{ position: "absolute", fontFamily: SERIF, fontWeight: 800, fontSize: 720, lineHeight: 1, color, fontVariationSettings: '"SOFT" 100, "opsz" 144', ...style }}>?</span>;
}

/* ---------- frame ---------- */

function Frame({ t, children, top, bottomBand }: { t: Bg; children: ReactNode; top: ReactNode; bottomBand?: ReactNode }) {
  return (
    <div style={{ width: W, height: H, background: t.bg, color: t.fg, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", zIndex: 3, display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "64px 72px 0" }}>
        <div>{top}</div>
        <img src={t.dark ? "/brand/logo-light.png" : "/brand/logo.png"} alt="English Talks" style={{ height: 82, width: (82 * 824) / 430 }} />
      </div>
      <div style={{ position: "relative", zIndex: 2, flex: 1, display: "flex", flexDirection: "column", padding: "0 72px 72px" }}>{children}</div>
      {bottomBand}
    </div>
  );
}
const pageNo = (n: number, total: number, color: string) => (
  <span style={{ fontFamily: SANS, fontSize: 25, fontWeight: 700, letterSpacing: "0.06em", color }}>{String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</span>
);
const coverKicker = (text: string, t: Bg) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    <span style={label(t.fg, { maxWidth: 340 })}>{text}</span>
    <Swash color={t.dark ? LIME : t.accent === INK ? INK : LIME} width={170} />
  </div>
);

/** Decorations cycle so consecutive slides never look the same. */
function Deco({ i, t }: { i: number; t: Bg }) {
  const v = i % 4;
  if (v === 0) return <Leaves style={{ right: -60, bottom: -40, zIndex: 0 }} />;
  if (v === 1) return <Sparks color={t.dark ? LIME : t.bg === LIME ? CORAL : t.bg === PAPER ? CORAL : INK} size={150} style={{ right: 110, bottom: 300, zIndex: 0 }} />;
  if (v === 2) return <Loop color={t.dark ? LIME : t.bg === LIME ? INK : LIME} size={300} style={{ right: 70, bottom: 250, zIndex: 0 }} />;
  return <BigComma color={t.bg === PAPER ? "coral" : t.dark ? "lime" : t.bg === LIME ? "green" : "green"} size={300} style={{ right: 40, bottom: -60, zIndex: 0 }} />;
}

function Cta({ post, total, head, page }: { post: SocialPost; total: number; head: string; page: number }) {
  const t = INK_BG;
  return (
    <Frame t={t} top={pageNo(page, total, PAPER)}>
      <Sparks color={LIME} size={110} style={{ right: 60, top: 480 }} />
      <div style={{ marginTop: 170, display: "flex", flexDirection: "column", gap: 30, maxWidth: 900 }}>
        <p style={display(fit(head, [[40, 118], [70, 100]], 86), PAPER)}><Em text={head} color={LIME} /></p>
        <Swash color={LIME} width={360} />
      </div>
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 34 }}>
        <p style={body(42, PAPER)}>Salvalo per quando ti serve.<br />Mandalo al collega che ne ha bisogno.</p>
        <div style={{ height: 2, background: PAPER, opacity: 0.6 }} />
        <p style={{ fontFamily: SANS, fontSize: 25, fontWeight: 600, color: PAPER, margin: 0 }}>
          English Talks · Il club dove parli inglese ogni settimana{post.platform === "linkedin" ? "" : "."}
        </p>
      </div>
    </Frame>
  );
}

/* ---------- formats ---------- */

export function slidesFor(post: SocialPost): ReactNode[] {
  const f = formatById(post.format);

  if (post.format === "cosa-intendono") {
    const c = post.content;
    const total = c.items.length + 2;
    return [
      <Frame key="cover" t={LILAC_BG} top={coverKicker(f.name, LILAC_BG)}
        bottomBand={
          <div style={{ background: INK, color: PAPER, padding: "30px 72px 34px", display: "flex", flexDirection: "column", gap: 12, position: "relative", zIndex: 3 }}>
            <p style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, margin: 0 }}>Cosa dicono <span style={{ color: LIME }}>→</span> <span style={{ fontFamily: SERIF, fontStyle: "italic" }}>Cosa intendono</span></p>
            <span style={{ fontFamily: SANS, fontSize: 24, fontWeight: 700, letterSpacing: "0.06em" }}>01/{String(total).padStart(2, "0")}</span>
          </div>
        }>
        <BigComma color="lime" size={420} style={{ right: -120, top: 330 }} />
        <p style={{ ...display(fit(post.hook, [[50, 156], [80, 134]], 116), INK), marginTop: 110, maxWidth: 780, position: "relative" }}><Em text={post.hook} /></p>
      </Frame>,
      ...c.items.map((it, i) => {
        const t = RHYTHM[i % RHYTHM.length];
        return (
          <Frame key={it.phrase} t={t} top={pageNo(i + 2, total, t.fg)}>
            {/\?/.test(it.phrase) ? <BigQuestion color={t.dark ? LIME : INK} style={{ right: -20, bottom: -170, zIndex: 0 }} /> : <Deco i={i} t={t} />}
            {i % 3 === 1 && <div style={{ flex: 1 }} />}
            <div style={{ marginTop: i % 3 === 1 ? 0 : i % 3 === 2 ? 200 : 120, maxWidth: i % 3 === 2 ? 800 : 920, position: "relative", zIndex: 1 }}>
              <p style={display(fit(it.phrase, [[18, 164], [30, 146], [45, 124]], 106), t.fg)}><Em text={`“${it.phrase}”`} color={t.dark ? LIME : undefined} /></p>
              {i % 2 === 0 && <Swash color={LIME} width={380} style={{ marginTop: 18 }} />}
            </div>
            <div style={{ marginTop: 56, maxWidth: 660, display: "flex", flexDirection: "column", gap: 14, position: "relative", zIndex: 1 }}>
              <p style={label(t.fg)}>Cosa intendono</p>
              <p style={body(fit(it.means, [[70, 58], [110, 52]], 46), t.fg)}><Em text={it.means} /></p>
              {i % 2 === 1 && <DoubleScribble color={t.dark ? LIME : INK} width={300} style={{ marginTop: 26 }} />}
            </div>
          </Frame>
        );
      }),
      <Cta key="cta" post={post} page={total} total={total} head="Quale ti è già capitato? *Dillo nei commenti.*" />,
    ];
  }

  if (post.format === "momento") {
    const c = post.content;
    const total = 3 + c.answers.length + 1;
    const answerBg = [PAPER_BG, LILAC_BG, LIME_BG];
    return [
      <Frame key="cover" t={INK_BG} top={coverKicker(f.name, INK_BG)}>
        <BigComma color="lilac" size={300} style={{ right: 40, bottom: 110 }} />
        <p style={{ ...display(fit(post.hook, [[50, 104], [90, 90]], 78), PAPER, { fontWeight: 650 }), marginTop: 120, maxWidth: 860 }}><Em text={post.hook} color={LIME} /></p>
        <div style={{ marginTop: 70, position: "relative", maxWidth: 820 }}>
          <Sparks color={LIME} size={110} style={{ right: -40, top: -70 }} />
          <p style={display(fit(c.trigger, [[16, 168], [28, 140]], 112), LIME, { fontStyle: "italic", fontWeight: 650 })}>“{c.trigger.replace(/\*/g, "")}”</p>
        </div>
        <p style={{ ...label(PAPER), marginTop: "auto" }}>Tre modi per rispondere →</p>
      </Frame>,
      <Frame key="situation" t={PAPER_BG} top={pageNo(2, total, INK)}>
        <Leaves style={{ right: -50, bottom: -30 }} />
        <p style={{ ...label(INK), marginTop: 120 }}>La situazione</p>
        <p style={{ ...body(fit(c.situation, [[120, 70], [180, 60]], 52), INK), marginTop: 30, maxWidth: 860, position: "relative" }}><Em text={c.situation} /></p>
      </Frame>,
      ...c.answers.map((a, i) => {
        const t = answerBg[i] ?? PAPER_BG;
        return (
          <Frame key={a.level} t={t} top={pageNo(3 + i, total, INK)}>
            <Deco i={i + 1} t={t} />
            <p style={{ ...label(INK), marginTop: 110 }}>{i + 1} di 3 · {a.level}</p>
            <p style={{ ...display(fit(a.en, [[30, 132], [60, 108], [100, 90]], 76), INK), marginTop: 34, maxWidth: i === 1 ? 920 : 840, position: "relative" }}><Em text={`“${a.en}”`} /></p>
            {i === 2 && <Swash color={INK} width={380} style={{ marginTop: 20 }} />}
            <p style={{ ...body(fit(a.note, [[110, 48]], 42), INK), marginTop: "auto", maxWidth: 640, position: "relative" }}><Em text={a.note} /></p>
          </Frame>
        );
      }),
      <Frame key="formula" t={LILAC_BG} top={pageNo(total - 1, total, INK)}>
        <BigComma color="green" size={300} style={{ right: 50, bottom: 60 }} />
        <p style={{ ...label(INK), marginTop: 150 }}>La formula</p>
        <p style={{ ...display(fit(c.formula, [[70, 112], [120, 94]], 78), INK), marginTop: 30, maxWidth: 860, position: "relative" }}><Em text={c.formula} /></p>
        <DoubleScribble color={INK} width={340} style={{ marginTop: 30 }} />
      </Frame>,
      <Cta key="cta" post={post} page={total} total={total} head="La prossima call *è tua.*" />,
    ];
  }

  if (post.format === "prima-dopo") {
    const c = post.content;
    const total = 3 + c.changes.length + 1;
    const plain = (s: string) => s.replace(/\*/g, "");
    const marked = (text: string, marks: string[], style: CSSProperties) => {
      const found = marks.map(plain).filter((m) => m && text.includes(m));
      if (!found.length) return text;
      const re = new RegExp(`(${found.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
      return text.split(re).map((part, i) => (found.includes(part) ? <span key={i} style={style}>{part}</span> : <span key={i}>{part}</span>));
    };
    return [
      <Frame key="cover" t={CORAL_BG} top={coverKicker(f.name, CORAL_BG)}>
        <BigComma color="green" size={340} style={{ right: 50, bottom: 70 }} />
        <p style={{ ...display(fit(post.hook, [[60, 132], [100, 110]], 92), INK), marginTop: 120, maxWidth: 840, position: "relative" }}><Em text={post.hook} /></p>
      </Frame>,
      <Frame key="before" t={LILAC_BG} top={pageNo(2, total, INK)}>
        <p style={{ ...label(INK), marginTop: 96 }}>Prima · scritta da un italiano</p>
        <p style={{ ...body(34, INK, { fontStyle: "italic", opacity: 0.75 }), marginTop: 14 }}>{c.context}</p>
        <p style={{ ...body(fit(c.before, [[220, 46], [320, 40]], 36), INK, { lineHeight: 1.42, whiteSpace: "pre-line" }), marginTop: 50 }}>
          {marked(c.before, c.changes.map((x) => x.from), { textDecoration: "underline wavy", textDecorationColor: CORAL, textDecorationThickness: 4, textUnderlineOffset: 12 })}
        </p>
        <Sparks color={CORAL} size={100} style={{ right: 80, bottom: 120 }} />
      </Frame>,
      <Frame key="after" t={PAPER_BG} top={pageNo(3, total, INK)}>
        <p style={{ ...label(INK), marginTop: 96 }}>Dopo · come la scrive un madrelingua</p>
        <p style={{ ...body(fit(c.after, [[220, 46], [320, 40]], 36), INK, { lineHeight: 1.42, whiteSpace: "pre-line" }), marginTop: 64 }}>
          {marked(c.after, c.changes.map((x) => x.to), { background: LIME, padding: "0 4px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" })}
        </p>
        <Leaves style={{ right: -60, bottom: -40 }} />
      </Frame>,
      ...c.changes.map((ch, i) => {
        const t = RHYTHM[(i + 1) % RHYTHM.length];
        return (
          <Frame key={ch.from} t={t} top={pageNo(4 + i, total, t.fg)}>
            <Deco i={i + 3} t={t} />
            <p style={{ ...body(fit(ch.from, [[40, 50], [80, 42]], 36), t.fg, { fontStyle: "italic", textDecoration: "line-through", textDecorationColor: CORAL, textDecorationThickness: 5, opacity: 0.7 }), marginTop: 120, maxWidth: 860 }}>{plain(ch.from)}</p>
            <p style={{ ...display(fit(ch.to, [[30, 124], [60, 100]], 82), t.fg), marginTop: 30, maxWidth: 900, position: "relative" }}><Em text={ch.to} color={t.dark ? LIME : undefined} /></p>
            <p style={{ ...body(fit(ch.why, [[120, 46]], 40), t.fg), marginTop: "auto", maxWidth: 640, position: "relative" }}><Em text={ch.why} /></p>
          </Frame>
        );
      }),
      <Cta key="cta" post={post} page={total} total={total} head="La tua prossima email, *scritta così.*" />,
    ];
  }

  // Formats not designed yet: one slide so the Studio still shows something.
  return [
    <Frame key="todo" t={PAPER_BG} top={coverKicker(f.name, PAPER_BG)}>
      <p style={{ ...display(96, INK), marginTop: 120 }}><Em text={post.hook} /></p>
      <p style={{ ...body(36, INK, { opacity: 0.7 }), marginTop: 30 }}>Grafica di questa rubrica in arrivo.</p>
    </Frame>,
  ];
}
