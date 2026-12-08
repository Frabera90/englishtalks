/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import type { Mark, SocialPost } from "@/lib/social/types";
import { formatById } from "@/lib/social/formats";
import { BRAND } from "@/lib/brand";

// Carousel slides, 1080×1350 (Instagram 4:5, also LinkedIn document pages).
// Art direction: docs/art-direction-social.md — a contemporary cultural brand, designed like posters.
//   Fraunces ExtraBold headlines, Fraunces Italic only as an accent (*between asterisks*),
//   Manrope for explanations, labels, numbering and CTAs. Solid fills, oversize commas,
//   gestural marks that belong to a word. One grid, many compositions.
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

// The grid: same margins on every slide.
const MX = 84; // left/right
const TOP = 70; // header line
const BOTTOM = 104; // bottom margin for the last line of text
const LOGO_H = 106; // ~30% larger than the first version

type Bg = { bg: string; fg: string; mark: string; dark?: boolean };
const PAPER_BG: Bg = { bg: PAPER, fg: INK, mark: LIME };
const LILAC_BG: Bg = { bg: LILAC, fg: INK, mark: LIME };
const LIME_BG: Bg = { bg: LIME, fg: INK, mark: INK };
const INK_BG: Bg = { bg: INK, fg: PAPER, mark: LIME, dark: true };
const CORAL_BG: Bg = { bg: CORAL, fg: INK, mark: INK };
const RHYTHM: Bg[] = [PAPER_BG, LILAC_BG, INK_BG, LIME_BG, PAPER_BG, INK_BG, LILAC_BG, LIME_BG];

function fit(text: string, steps: [number, number][], fallback: number) {
  const len = text.replace(/\*/g, "").length;
  for (const [max, size] of steps) if (len <= max) return size;
  return fallback;
}
/** The big false-friend word on a cover: as large as fits in ~940 px of the italic display serif
 *  (about 0.48 em per letter; m and w count one and a half). */
const wordSize = (t: string) => {
  const len = t.length + (t.match(/[mwMW]/g) ?? []).length * 0.5;
  return Math.max(110, Math.min(280, Math.floor(940 / (len * 0.48))));
};
const smart = (t: string) => t.replace(/(\w)'(\w)/g, "$1’$2").replace(/'/g, "’");

/* ---------- type styles: three clearly different voices ---------- */

/** Titles and quotes: Fraunces ExtraBold, tight. */
const headline = (size: number, color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SERIF, fontSize: size, lineHeight: 0.96, letterSpacing: "-0.03em", fontWeight: 820,
  fontVariationSettings: '"SOFT" 20, "opsz" 144, "WONK" 1', color, margin: 0, textWrap: "balance", ...extra,
});
/** Letters and long quotes in the "before/after" format: Fraunces Regular, readable. */
const letter = (size: number, color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SERIF, fontSize: size, lineHeight: 1.38, fontWeight: 420, letterSpacing: "-0.005em",
  fontVariationSettings: '"SOFT" 50, "opsz" 36', color, margin: 0, ...extra,
});
/** Explanations: Manrope, generous and legible on a phone. */
const text = (size: number, color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SANS, fontSize: size, lineHeight: 1.34, fontWeight: 500, letterSpacing: "-0.005em", color, margin: 0, textWrap: "pretty", ...extra,
});
/** Small typographic labels. */
const label = (color: string, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: SANS, fontSize: 26, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", lineHeight: 1.25, color, margin: 0, ...extra,
});

/* ---------- gestural marks, sized in em so they belong to the word they mark ---------- */

function MarkSvg({ mark, color }: { mark: Mark; color: string }) {
  if (mark === "swash")
    return (
      <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden
        style={{ position: "absolute", left: "-2%", width: "104%", bottom: "-0.2em", height: "0.24em", overflow: "visible" }}>
        <path d="M4 24 C 90 10, 230 6, 396 12" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 12 }} />
        <path d="M44 34 C 150 24, 260 22, 340 26" fill="none" stroke={color} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 7 }} />
      </svg>
    );
  if (mark === "circle")
    return (
      <svg viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden
        style={{ position: "absolute", left: "-9%", width: "118%", top: "-0.16em", height: "1.32em", overflow: "visible" }}>
        <path d="M60 22 C 160 -6, 330 0, 386 46 C 420 92, 300 136, 170 132 C 50 128, -4 92, 16 54 C 30 28, 110 12, 210 10" fill="none" stroke={color} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 8 }} />
      </svg>
    );
  if (mark === "sparks")
    return (
      <svg viewBox="0 0 100 100" aria-hidden style={{ position: "absolute", right: "-0.62em", top: "-0.5em", width: "0.62em", height: "0.62em", overflow: "visible" }}>
        <path d="M18 72 L8 30" stroke={color} strokeWidth="10" strokeLinecap="round" />
        <path d="M42 64 L64 14" stroke={color} strokeWidth="10" strokeLinecap="round" />
        <path d="M60 84 L98 66" stroke={color} strokeWidth="10" strokeLinecap="round" />
      </svg>
    );
  // loop: an arrow that goes round and comes back to the word
  return (
    <svg viewBox="0 0 300 240" aria-hidden style={{ position: "absolute", right: "-1.5em", top: "-0.45em", width: "1.35em", height: "1.08em", overflow: "visible" }}>
      <path d="M40 150 C 10 70, 110 10, 200 30 C 290 50, 300 150, 220 200 C 170 230, 110 215, 90 195" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" />
      <path d="M232 40 L 294 62 L 262 2 Z" fill={color} />
    </svg>
  );
}

/** Roman text with the *starred* words in italic; the first italic words can carry a mark. */
function Em({ value, color, mark, markColor }: { value: string; color?: string; mark?: Mark; markColor?: string }) {
  let marked = false;
  return (
    <>
      {smart(value).split(/(\*[^*]+\*)/g).map((p, i) => {
        if (!(p.startsWith("*") && p.endsWith("*") && p.length > 2)) return <span key={i}>{p}</span>;
        const inner = p.slice(1, -1);
        const fitsMark = mark && inner.length <= (mark === "circle" ? 14 : 30);
        const withMark = fitsMark && !marked;
        marked = marked || Boolean(fitsMark);
        return (
          <span key={i} style={{ fontStyle: "italic", fontWeight: 640, color, position: "relative", display: withMark ? "inline-block" : "inline" }}>
            {inner}
            {withMark && mark && <MarkSvg mark={mark} color={markColor ?? LIME} />}
          </span>
        );
      })}
    </>
  );
}

/* ---------- shapes ---------- */

function Comma({ color, size, style, flip }: { color: "green" | "lime" | "coral" | "lilac"; size: number; style: CSSProperties; flip?: boolean }) {
  return <img src={`/brand/comma-${color}.png`} alt="" style={{ position: "absolute", width: size, height: size * 1.34, transform: flip ? "rotate(180deg)" : undefined, zIndex: 0, ...style }} />;
}
const commaFor = (t: Bg): "green" | "lime" | "coral" | "lilac" => (t.dark ? "lime" : t.bg === LIME ? "green" : t.bg === CORAL ? "green" : t.bg === LILAC ? "green" : "coral");

function BigLetter({ t }: { t: Bg }) {
  return <span aria-hidden style={{ position: "absolute", right: -30, bottom: -120, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 640, lineHeight: 1, color: t.bg === LILAC ? PAPER : LILAC, fontVariationSettings: '"SOFT" 100, "opsz" 144', zIndex: 0 }}>?</span>;
}

/* ---------- frame: same header and margins everywhere ---------- */

function Frame({ t, corner, children, band }: { t: Bg; corner: ReactNode; children: ReactNode; band?: ReactNode }) {
  return (
    <div style={{ width: W, height: H, background: t.bg, color: t.fg, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", zIndex: 3, display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: `${TOP}px ${MX}px 0`, height: TOP + LOGO_H }}>
        <div style={{ paddingTop: 10 }}>{corner}</div>
        <img src={t.dark ? "/brand/logo-light.png" : "/brand/logo.png"} alt="English Talks" style={{ height: LOGO_H, width: (LOGO_H * 824) / 430 }} />
      </div>
      <div style={{ position: "relative", zIndex: 2, flex: 1, display: "flex", flexDirection: "column", padding: `0 ${MX}px ${band ? 56 : BOTTOM}px` }}>{children}</div>
      {band}
    </div>
  );
}
const num = (n: number, total: number, color: string) => (
  <span style={{ fontFamily: SANS, fontSize: 26, fontWeight: 700, letterSpacing: "0.06em", color }}>{String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</span>
);
const tag = (s: string, color: string) => <span style={label(color)}>{s}</span>;

/** The closing slide: an invitation to the club, not a sales line. */
function Closing({ post, page, total, head, t = INK_BG }: { post: SocialPost; page: number; total: number; head: string; t?: Bg }) {
  return (
    <Frame t={t} corner={num(page, total, t.fg)}>
      <Comma color={commaFor(t)} size={250} style={{ right: -70, top: 40 }} />
      <div style={{ marginTop: 190, position: "relative", maxWidth: 760 }}>
        <p style={headline(fit(head, [[34, 150], [60, 124]], 104), t.fg)}><Em value={head} color={t.dark ? LIME : undefined} mark="swash" markColor={t.mark} /></p>
      </div>
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 26, maxWidth: 820 }}>
        <p style={text(40, t.fg, { fontWeight: 600 })}>
          English Talks è un club online: ogni settimana parli inglese su un tema nuovo, in piccoli gruppi di 3–5 persone con un tutor.
          La prima sessione è gratis. {post.platform === "linkedin" ? "Trovi il link nel nostro profilo." : "Link in bio."}
        </p>
        <div style={{ height: 3, background: t.dark ? LIME : INK, width: 120 }} />
        <p style={text(30, t.fg, { opacity: 0.85 })}>Salvalo per {post.format === "prima-dopo" ? "il prossimo messaggio" : "la prossima volta"} e mandalo a chi ne ha bisogno.</p>
      </div>
    </Frame>
  );
}

/* ---------- formats ---------- */

export function slidesFor(post: SocialPost): ReactNode[] {
  const f = formatById(post.format);

  /* Cosa intendono davvero: one office phrase per slide, the comma is the quote mark. */
  if (post.format === "cosa-intendono") {
    const c = post.content;
    const total = c.items.length + 2;
    const defaultMarks: Mark[] = ["swash", "sparks", "loop", "circle", "swash", "sparks"];
    return [
      <Frame key="cover" t={LILAC_BG} corner={tag(f.name, INK)}
        band={
          <div style={{ background: INK, color: PAPER, padding: `34px ${MX}px 40px`, display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 3 }}>
            <p style={text(36, PAPER, { fontWeight: 600 })}>Cosa dicono <span style={{ color: LIME }}>→</span> <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600 }}>cosa intendono</span></p>
            {num(1, total, PAPER)}
          </div>
        }>
        <Comma color="lime" size={470} style={{ right: -170, bottom: -110 }} />
        <p style={{ ...headline(fit(post.hook, [[50, 160], [80, 140]], 120), INK), marginTop: 70, maxWidth: 850, position: "relative" }}>
          <Em value={post.hook} mark="swash" markColor={INK} />
        </p>
      </Frame>,
      ...c.items.map((it, i) => {
        const t = RHYTHM[i % RHYTHM.length];
        const mark = it.mark ?? (/circle back|back to/i.test(it.phrase) ? "loop" : defaultMarks[i % defaultMarks.length]);
        const low = i % 2 === 1; // alternate: quote high / quote low
        return (
          <Frame key={it.phrase} t={t} corner={num(i + 2, total, t.fg)}>
            {low && <div style={{ flex: 1 }} />}
            {/* the brand comma, turned round, is the opening quote mark */}
            <img src={`/brand/comma-${commaFor(t)}.png`} alt="" style={{ width: 150, height: 201, transform: "rotate(180deg)", marginTop: low ? 0 : 120, marginLeft: -6, marginBottom: 28 }} />
            <p style={{ ...headline(fit(it.phrase, [[18, 168], [30, 146], [46, 124]], 108), t.fg), maxWidth: 900, position: "relative" }}>
              <Em value={it.phrase} color={t.dark ? LIME : undefined} mark={mark} markColor={t.mark} />
            </p>
            <div style={{ marginTop: low ? 70 : "auto", maxWidth: 760, display: "flex", flexDirection: "column", gap: 16, position: "relative" }}>
              {tag("Cosa intendono", t.fg)}
              <p style={text(fit(it.means, [[60, 50], [110, 46]], 42), t.fg, { fontWeight: 600 })}><Em value={it.means} /></p>
            </div>
          </Frame>
        );
      }),
      <Closing key="cta" post={post} page={total} total={total} head="Quale ti è già capitato? *Raccontalo nei commenti.*" />,
    ];
  }

  /* Ti suona familiare?: a selfie, a first-person line the viewer recognises. Not a testimonial. */
  if (post.format === "ti-suona-familiare") {
    const c = post.content;
    return [
      <div key="photo" style={{ width: W, height: H, position: "relative", overflow: "hidden", background: INK }}>
        <img src={c.photo} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,60,54,0.55) 0%, rgba(24,60,54,0) 24%, rgba(24,60,54,0) 44%, rgba(24,60,54,0.92) 78%, rgba(24,60,54,0.97) 100%)" }} />
        <div style={{ position: "absolute", left: MX, right: MX, top: TOP, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span style={{ ...label(INK), background: LIME, padding: "14px 24px", borderRadius: 999 }}>{f.name}</span>
          <img src="/brand/logo-light.png" alt="English Talks" style={{ height: LOGO_H, width: (LOGO_H * 824) / 430 }} />
        </div>
        <div style={{ position: "absolute", left: MX, right: MX, bottom: BOTTOM }}>
          <img src="/brand/comma-lime.png" alt="" style={{ width: 92, height: 123, transform: "rotate(180deg)", marginBottom: 18, marginLeft: -4 }} />
          <p style={headline(fit(c.quote, [[60, 92], [80, 80]], 70), PAPER, { lineHeight: 1.02 })}><Em value={c.quote} color={LIME} /></p>
        </div>
      </div>,
      <Closing key="cta" post={post} page={2} total={2} head="Ti suona familiare? *Vieni a provare.*" />,
    ];
  }

  /* Il momento: the line you hear is the hero; then three answers, each a poster. */
  if (post.format === "momento") {
    const c = post.content;
    const total = 3 + c.answers.length + 1;
    const answerBg = [PAPER_BG, LILAC_BG, LIME_BG];
    const answerMarks: Mark[] = ["swash", "swash", "sparks"];
    return [
      <Frame key="cover" t={INK_BG} corner={tag(f.name, LIME)}>
        <p style={{ ...headline(fit(post.hook, [[60, 66]], 58), PAPER, { fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.015em" }), marginTop: 80, maxWidth: 780 }}><Em value={post.hook} /></p>
        <div style={{ marginTop: "auto", marginBottom: 40, position: "relative" }}>
          <p style={headline(fit(c.trigger, [[14, 226], [24, 186]], 140), LIME, { fontStyle: "italic", fontWeight: 760, lineHeight: 0.9 })}>
            <span style={{ position: "relative", display: "inline-block" }}>
              “{smart(c.trigger.replace(/\*/g, ""))}”
              <MarkSvg mark="sparks" color={PAPER} />
            </span>
          </p>
        </div>
        <p style={text(32, PAPER, { fontWeight: 700 })}>Tre modi per rispondere <span style={{ color: LIME }}>→</span></p>
      </Frame>,
      <Frame key="situation" t={LILAC_BG} corner={num(2, total, INK)}>
        <Comma color="green" size={260} style={{ right: -60, top: 170 }} />
        <div style={{ marginTop: "auto", marginBottom: "auto", maxWidth: 760, display: "flex", flexDirection: "column", gap: 34, position: "relative" }}>
          {tag("La situazione", INK)}
          <p style={headline(fit(c.situation, [[110, 84], [170, 72]], 62), INK, { fontWeight: 700, lineHeight: 1.04 })}><Em value={c.situation} mark="swash" markColor={INK} /></p>
        </div>
      </Frame>,
      ...c.answers.map((a, i) => {
        const t = answerBg[i] ?? PAPER_BG;
        return (
          <Frame key={a.level} t={t} corner={num(3 + i, total, INK)}>
            {/* the step number as an oversize shape */}
            <span aria-hidden style={{ position: "absolute", right: -20, bottom: 40, fontFamily: SERIF, fontWeight: 900, fontSize: 600, lineHeight: 1, color: t.bg === PAPER ? LILAC : PAPER, fontVariationSettings: '"SOFT" 100, "opsz" 144', zIndex: 0 }}>{i + 1}</span>
            <div style={{ marginTop: 150, display: "flex", flexDirection: "column", gap: 34, maxWidth: 900, position: "relative" }}>
              {tag(`${i + 1} di 3 · ${a.level}`, INK)}
              <p style={headline(fit(a.en, [[30, 132], [60, 112], [100, 94]], 80), INK)}><Em value={`“${a.en}”`} mark={a.mark ?? answerMarks[i]} markColor={i === 2 ? INK : t.bg === PAPER ? CORAL : INK} /></p>
            </div>
            <p style={{ ...text(fit(a.note, [[110, 42]], 38), INK, { fontWeight: 600 }), marginTop: "auto", maxWidth: 640, position: "relative" }}><Em value={a.note} /></p>
          </Frame>
        );
      }),
      <Frame key="formula" t={PAPER_BG} corner={num(total - 1, total, INK)}>
        <Comma color="lime" size={420} style={{ right: -150, bottom: -170 }} />
        <div style={{ marginTop: 130, display: "flex", flexDirection: "column", gap: 34, maxWidth: 900, position: "relative" }}>
          {tag("La formula", INK)}
          <p style={headline(fit(c.formula, [[60, 132], [100, 110]], 90), INK)}><Em value={c.formula} mark="swash" markColor={CORAL} /></p>
        </div>
        <p style={{ ...text(34, INK, { fontWeight: 600 }), marginTop: "auto", maxWidth: 620 }}>Funziona dal vivo, in chat e al telefono.</p>
      </Frame>,
      <Closing key="cta" post={post} page={total} total={total} head="Allenati *dal vivo,* con un piccolo gruppo." />,
    ];
  }

  /* Prima e dopo: a real message, rewritten; every change is a poster. */
  if (post.format === "prima-dopo") {
    const c = post.content;
    const total = 3 + c.changes.length + 1;
    const plain = (s: string) => s.replace(/\*/g, "");
    const marked = (value: string, marks: string[], style: CSSProperties) => {
      const found = marks.map(plain).filter((m) => m && value.includes(m));
      if (!found.length) return smart(value);
      const re = new RegExp(`(${found.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
      return value.split(re).map((part, i) => (found.includes(part) ? <span key={i} style={style}>{smart(part)}</span> : <span key={i}>{smart(part)}</span>));
    };
    return [
      <Frame key="cover" t={CORAL_BG} corner={tag(f.name, INK)}>
        <Comma color="green" size={430} style={{ right: -120, bottom: -160 }} />
        <p style={{ ...headline(fit(post.hook, [[60, 140], [100, 118]], 100), INK), marginTop: 90, maxWidth: 860, position: "relative" }}><Em value={post.hook} mark="swash" markColor={PAPER} /></p>
        <p style={{ ...text(32, INK, { fontWeight: 700 }), marginTop: "auto" }}>Prima, dopo, e perché <span>→</span></p>
      </Frame>,
      <Frame key="before" t={PAPER_BG} corner={num(2, total, INK)}>
        <div style={{ marginTop: 90, display: "flex", flexDirection: "column", gap: 18 }}>
          {tag("Prima · scritta da un italiano", INK)}
          <p style={text(32, INK, { opacity: 0.8 })}>{c.context}</p>
        </div>
        <p style={{ ...letter(fit(c.before, [[200, 50], [300, 44]], 40), INK, { whiteSpace: "pre-line" }), marginTop: "auto", marginBottom: "auto" }}>
          {marked(c.before, c.changes.map((x) => x.from), { textDecoration: "underline wavy", textDecorationColor: CORAL, textDecorationThickness: 4, textUnderlineOffset: 12 })}
        </p>
      </Frame>,
      <Frame key="after" t={LIME_BG} corner={num(3, total, INK)}>
        <div style={{ marginTop: 90 }}>{tag("Dopo · come la scrive un madrelingua", INK)}</div>
        <p style={{ ...letter(fit(c.after, [[200, 50], [300, 44]], 40), INK, { whiteSpace: "pre-line" }), marginTop: "auto", marginBottom: "auto" }}>
          {marked(c.after, c.changes.map((x) => x.to), { background: PAPER, padding: "0 4px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" })}
        </p>
      </Frame>,
      ...c.changes.map((ch, i) => {
        const t = RHYTHM[(i + 2) % RHYTHM.length];
        return (
          <Frame key={ch.from} t={t} corner={num(4 + i, total, t.fg)}>
            <Comma color={commaFor(t)} size={260} style={{ right: -90, bottom: -150 }} />
            <div style={{ marginTop: 140, display: "flex", flexDirection: "column", gap: 30, maxWidth: 900, position: "relative" }}>
              <p style={text(fit(ch.from, [[40, 40], [80, 34]], 30), t.fg, { textDecoration: "line-through", textDecorationColor: CORAL, textDecorationThickness: 4, opacity: 0.75 })}>{smart(plain(ch.from))}</p>
              <div>
                <p style={headline(fit(ch.to, [[24, 140], [50, 116], [80, 96]], 84), t.fg)}>{smart(plain(ch.to))}</p>
                <svg viewBox="0 0 400 40" width={360} height={36} aria-hidden style={{ display: "block", marginTop: 18, overflow: "visible" }}>
                  <path d="M4 24 C 90 10, 230 6, 396 12" fill="none" stroke={t.dark ? LIME : t.bg === LIME ? INK : CORAL} strokeWidth="12" strokeLinecap="round" />
                  <path d="M44 34 C 150 24, 260 22, 340 26" fill="none" stroke={t.dark ? LIME : t.bg === LIME ? INK : CORAL} strokeWidth="7" strokeLinecap="round" />
                </svg>
              </div>
            </div>
            <p style={{ ...text(fit(ch.why, [[120, 42]], 38), t.fg, { fontWeight: 600 }), marginTop: "auto", maxWidth: 760, position: "relative" }}><Em value={ch.why} /></p>
          </Frame>
        );
      }),
      <Closing key="cta" post={post} page={total} total={total} head="Scrivere bene aiuta. *Parlare* aiuta di più." />,
    ];
  }

  /* Come suoni: what you say, what they hear, what to say instead. */
  if (post.format === "come-suoni") {
    const c = post.content;
    const total = 6;
    return [
      <Frame key="cover" t={CORAL_BG} corner={tag(f.name, INK)}>
        <Comma color="green" size={420} style={{ right: -130, bottom: -150 }} />
        <p style={{ ...headline(fit(post.hook, [[50, 146], [90, 120]], 100), INK), marginTop: 90, maxWidth: 860, position: "relative" }}><Em value={post.hook} mark="swash" markColor={PAPER} /></p>
        <p style={{ ...text(32, INK, { fontWeight: 700 }), marginTop: "auto" }}>Cosa dici, cosa sentono, cosa dire <span>→</span></p>
      </Frame>,
      <Frame key="say" t={PAPER_BG} corner={num(2, total, INK)}>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 36 }}>
          {tag("Tu dici", INK)}
          <p style={headline(fit(c.wrong, [[16, 176], [30, 146]], 120), INK, { textDecoration: "underline wavy", textDecorationColor: CORAL, textDecorationThickness: 8, textUnderlineOffset: 26 })}>“{smart(c.wrong.replace(/\*/g, ""))}”</p>
        </div>
      </Frame>,
      <Frame key="hear" t={INK_BG} corner={num(3, total, PAPER)}>
        <Comma color="lime" size={300} style={{ right: -60, top: 40 }} />
        <div style={{ marginTop: 200, display: "flex", flexDirection: "column", gap: 36, maxWidth: 820, position: "relative" }}>
          {tag("Loro sentono", LIME)}
          <p style={headline(fit(c.heard, [[60, 104], [110, 86]], 72), PAPER, { fontWeight: 700, lineHeight: 1.02 })}><Em value={c.heard} color={LIME} /></p>
        </div>
      </Frame>,
      <Frame key="right" t={LIME_BG} corner={num(4, total, INK)}>
        <div style={{ marginTop: 170, display: "flex", flexDirection: "column", gap: 36, maxWidth: 920 }}>
          {tag("Si dice", INK)}
          <p style={headline(fit(c.right, [[16, 176], [30, 146]], 120), INK)}><Em value={`*${smart(c.right.replace(/\*/g, ""))}*`} mark="swash" markColor={INK} /></p>
        </div>
        <p style={{ ...text(fit(c.why, [[110, 44]], 40), INK, { fontWeight: 600 }), marginTop: "auto", maxWidth: 760 }}><Em value={c.why} /></p>
      </Frame>,
      <Frame key="family" t={LILAC_BG} corner={num(5, total, INK)}>
        <div style={{ marginTop: 110 }}>{tag("Stessa famiglia", INK)}</div>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column" }}>
          {c.more.map((m, i) => (
            <div key={m.wrong} style={{ padding: "34px 0", borderTop: i ? `3px solid ${INK}` : "none", display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={text(34, INK, { textDecoration: "line-through", textDecorationColor: CORAL, textDecorationThickness: 4, opacity: 0.75 })}>{smart(m.wrong)}</p>
              <p style={headline(fit(m.right, [[24, 84], [40, 70]], 60), INK)}>{smart(m.right)}</p>
            </div>
          ))}
        </div>
      </Frame>,
      <Closing key="cta" post={post} page={total} total={total} head="Allenati *dal vivo,* con un piccolo gruppo." />,
    ];
  }

  /* Il termometro: six ways to make the same move, from relaxed to formal. */
  if (post.format === "termometro") {
    const c = post.content;
    const ps = c.phrases.slice(0, 6);
    const pairs = [ps.slice(0, 2), ps.slice(2, 4), ps.slice(4, 6)];
    const total = 3 + pairs.length;
    const pairBg = [PAPER_BG, LILAC_BG, INK_BG];
    const where = ["Tra amici", "Quasi ovunque", "Nei contesti formali"];
    return [
      <Frame key="cover" t={LIME_BG} corner={tag(f.name, INK)}>
        <p style={{ ...headline(fit(post.hook, [[50, 146], [90, 120]], 100), INK), marginTop: 90, maxWidth: 760, position: "relative" }}><Em value={post.hook} mark="swash" markColor={INK} /></p>
        {/* the thermometer: a hand-drawn scale on the right edge */}
        <svg width="150" height="760" viewBox="0 0 150 760" aria-hidden style={{ position: "absolute", right: -10, bottom: 0 }}>
          <path d="M70 20 C 74 220, 66 480, 72 660" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
          {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${44 + (k % 2) * 6} ${80 + k * 105} L ${98 - (k % 2) * 4} ${76 + k * 105}`} stroke={INK} strokeWidth="9" strokeLinecap="round" />)}
          <circle cx="72" cy="700" r="52" fill={CORAL} />
        </svg>
        <p style={{ ...text(32, INK, { fontWeight: 700 }), marginTop: "auto" }}>{smart(c.move)} · da informale a formale <span>→</span></p>
      </Frame>,
      <Frame key="scale" t={INK_BG} corner={num(2, total, PAPER)}>
        <div style={{ marginTop: 60, display: "flex", justifyContent: "space-between" }}>
          {tag("Formale", LIME)}
        </div>
        <div style={{ marginTop: 24, marginBottom: 24, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", borderLeft: `6px solid ${LIME}`, paddingLeft: 36 }}>
          {[...ps].reverse().map((p) => (
            <p key={p.en} style={headline(fit(p.en, [[24, 62], [40, 52]], 44), PAPER, { fontWeight: 700 })}>{smart(p.en.replace(/\*/g, ""))}</p>
          ))}
        </div>
        {tag("Informale", LIME)}
      </Frame>,
      ...pairs.map((pair, i) => {
        const t = pairBg[i];
        return (
          <Frame key={i} t={t} corner={num(3 + i, total, t.fg)}>
            <div style={{ marginTop: 100 }}>{tag(`${where[i]} · ${i * 2 + 1}–${i * 2 + 2} di 6`, t.dark ? LIME : INK)}</div>
            <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 70 }}>
              {pair.map((p, k) => (
                <div key={p.en} style={{ display: "flex", flexDirection: "column", gap: 16, alignSelf: k ? "flex-end" : "flex-start", maxWidth: 860, textAlign: k ? "right" : "left" }}>
                  <p style={headline(fit(p.en, [[22, 116], [40, 96]], 80), t.fg)}><Em value={p.en} color={t.dark ? LIME : undefined} /></p>
                  <p style={text(36, t.fg, { opacity: 0.85 })}>{smart(p.it)}</p>
                </div>
              ))}
            </div>
          </Frame>
        );
      }),
      <Closing key="cta" post={post} page={total} total={total} head="Allenati *dal vivo,* con un piccolo gruppo." />,
    ];
  }

  /* Rispondi tu: a situation, three options, the answer at the end. */
  if (post.format === "rispondi-tu") {
    const c = post.content;
    const total = 5;
    const letters = ["A", "B", "C"];
    return [
      <Frame key="cover" t={LILAC_BG} corner={tag(f.name, INK)}>
        <BigLetter t={LILAC_BG} />
        <p style={{ ...headline(fit(post.hook, [[50, 146], [90, 120]], 100), INK), marginTop: 90, maxWidth: 820, position: "relative" }}><Em value={post.hook} mark="sparks" markColor={CORAL} /></p>
        <p style={{ ...text(32, INK, { fontWeight: 700 }), marginTop: "auto", position: "relative" }}>A, B o C? La risposta è nell&apos;ultima slide <span>→</span></p>
      </Frame>,
      <Frame key="situation" t={PAPER_BG} corner={num(2, total, INK)}>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 40, maxWidth: 880 }}>
          {tag("La situazione", INK)}
          <p style={headline(fit(c.situation, [[110, 80], [170, 68]], 58), INK, { fontWeight: 700, lineHeight: 1.05 })}><Em value={c.situation} /></p>
          <p style={text(44, INK, { fontWeight: 700 })}>{smart(c.question)}</p>
        </div>
      </Frame>,
      <Frame key="options" t={INK_BG} corner={num(3, total, PAPER)}>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 56 }}>
          {c.options.slice(0, 3).map((o, i) => (
            <div key={i} style={{ display: "flex", gap: 34, alignItems: "baseline" }}>
              <span style={headline(120, LIME, { fontStyle: "italic", width: 96, flexShrink: 0 })}>{letters[i]}</span>
              <p style={headline(fit(o, [[30, 70], [60, 58]], 50), PAPER, { fontWeight: 700, lineHeight: 1.06 })}>“{smart(o)}”</p>
            </div>
          ))}
        </div>
        <p style={text(36, PAPER, { fontWeight: 700 })}>Scrivi nei commenti la tua lettera.</p>
      </Frame>,
      <Frame key="answer" t={LIME_BG} corner={num(4, total, INK)}>
        <div style={{ marginTop: 100, display: "flex", alignItems: "flex-end", gap: 40 }}>
          <p style={headline(330, INK, { fontStyle: "italic", lineHeight: 0.8 })}>
            <span style={{ position: "relative", display: "inline-block" }}>{letters[c.answer] ?? "A"}<MarkSvg mark="circle" color={CORAL} /></span>
          </p>
          <p style={{ ...text(40, INK, { fontWeight: 800 }), marginBottom: 30 }}>è la risposta<br />più naturale.</p>
        </div>
        <p style={{ ...headline(fit(c.options[c.answer] ?? "", [[30, 80], [60, 66]], 56), INK, { fontWeight: 700 }), marginTop: 110, maxWidth: 900 }}>“{smart(c.options[c.answer] ?? "")}”</p>
        <p style={{ ...text(fit(c.why, [[120, 42]], 38), INK, { fontWeight: 600 }), marginTop: "auto", maxWidth: 780 }}><Em value={c.why} /></p>
      </Frame>,
      <Closing key="cta" post={post} page={total} total={total} head="Avevi indovinato? *Scrivilo nei commenti.*" />,
    ];
  }

  /* Parola trappola: a false friend, unmasked. */
  if (post.format === "parola-trappola") {
    const c = post.content;
    const total = 6;
    return [
      <Frame key="cover" t={INK_BG} corner={tag(f.name, LIME)}>
        <p style={{ ...headline(fit(post.hook, [[60, 66]], 56), PAPER, { fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.015em" }), marginTop: 80, maxWidth: 760 }}><Em value={post.hook} /></p>
        <p style={{ ...headline(wordSize(c.word), LIME, { fontStyle: "italic", fontWeight: 760 }), marginTop: "auto", marginBottom: 50 }}>
          <span style={{ position: "relative", display: "inline-block" }}>{smart(c.word)}<MarkSvg mark="sparks" color={PAPER} /></span>
        </p>
        <p style={text(32, PAPER, { fontWeight: 700 })}>Sembra facile. Non lo è <span style={{ color: LIME }}>→</span></p>
      </Frame>,
      <Frame key="looks" t={PAPER_BG} corner={num(2, total, INK)}>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 36 }}>
          {tag(`Sembra che “${smart(c.word)}” voglia dire`, INK)}
          <p style={{ ...headline(fit(c.looksLike, [[20, 150], [40, 118]], 96), INK), position: "relative", alignSelf: "flex-start" }}>
            {smart(c.looksLike)}
            <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", left: "-3%", width: "106%", top: "36%", height: "0.4em", overflow: "visible" }}>
              <path d="M6 44 C 120 30, 260 18, 394 10" fill="none" stroke={CORAL} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 14 }} />
            </svg>
          </p>
        </div>
      </Frame>,
      <Frame key="means" t={LILAC_BG} corner={num(3, total, INK)}>
        <Comma color="green" size={280} style={{ right: -70, bottom: -110 }} />
        <div style={{ marginTop: 180, display: "flex", flexDirection: "column", gap: 36, maxWidth: 860, position: "relative" }}>
          {tag("Invece vuol dire", INK)}
          <p style={headline(fit(c.means, [[20, 150], [40, 118]], 96), INK)}><Em value={c.means} mark="swash" markColor={INK} /></p>
        </div>
      </Frame>,
      <Frame key="examples" t={PAPER_BG} corner={num(4, total, INK)}>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 70 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {tag("Come lo usiamo noi", INK)}
            <p style={text(46, INK, { fontWeight: 600, textDecoration: "line-through", textDecorationColor: CORAL, textDecorationThickness: 5 })}>{smart(c.wrongExample)}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {tag("Come lo usano loro", INK)}
            <p style={headline(fit(c.rightExample, [[40, 92], [70, 76]], 64), INK)}><Em value={c.rightExample} mark="swash" markColor={LIME} /></p>
          </div>
        </div>
      </Frame>,
      <Frame key="instead" t={LIME_BG} corner={num(5, total, INK)}>
        <div style={{ marginTop: 160, display: "flex", flexDirection: "column", gap: 30 }}>
          {tag(`Se intendi “${smart(c.looksLike)}”, usa`, INK)}
          <p style={headline(fit(c.instead, [[10, 250], [18, 190]], 140), INK, { fontStyle: "italic", fontWeight: 760 })}>
            <span style={{ position: "relative", display: "inline-block" }}>{smart(c.instead)}<MarkSvg mark="circle" color={INK} /></span>
          </p>
        </div>
      </Frame>,
      <Closing key="cta" post={post} page={total} total={total} head="Allenati *dal vivo,* con un piccolo gruppo." />,
    ];
  }

  /* 30 secondi per…: the script to say, then the phrases to keep. */
  if (post.format === "trenta-secondi") {
    const c = post.content;
    const lines = c.script.slice(0, 6);
    const chunks = [lines.slice(0, Math.ceil(lines.length / 2)), lines.slice(Math.ceil(lines.length / 2))].filter((x) => x.length);
    const total = 2 + chunks.length + 1;
    return [
      <Frame key="cover" t={LILAC_BG} corner={tag(f.name, INK)}>
        <span aria-hidden style={{ position: "absolute", right: -40, bottom: -90, fontFamily: SERIF, fontWeight: 900, fontSize: 520, lineHeight: 1, color: PAPER, fontVariationSettings: '"SOFT" 100, "opsz" 144', zIndex: 0 }}>30″</span>
        <p style={{ ...headline(fit(post.hook, [[50, 146], [90, 120]], 100), INK), marginTop: 90, maxWidth: 860, position: "relative" }}><Em value={post.hook} mark="swash" markColor={INK} /></p>
        <p style={{ ...text(32, INK, { fontWeight: 700 }), marginTop: "auto", position: "relative" }}>Il copione, pronto da dire <span>→</span></p>
      </Frame>,
      ...chunks.map((chunk, i) => (
        <Frame key={i} t={INK_BG} corner={num(2 + i, total, PAPER)}>
          <div style={{ marginTop: 100 }}>{tag(i === 0 ? smart(c.moment) : "E poi", LIME)}</div>
          <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 64 }}>
            {chunk.map((l, k) => (
              <p key={k} style={headline(fit(l, [[40, 92], [70, 78], [100, 66]], 58), PAPER, { fontWeight: 680, lineHeight: 1.06, letterSpacing: "-0.02em" })}><Em value={l} color={LIME} /></p>
            ))}
          </div>
        </Frame>
      )),
      <Frame key="steal" t={LIME_BG} corner={num(total - 1, total, INK)}>
        <div style={{ marginTop: 110 }}>{tag("Le frasi da rubare", INK)}</div>
        <div style={{ marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "column", gap: 56 }}>
          {c.steal.slice(0, 3).map((p, i) => (
            <p key={p} style={headline(fit(p, [[24, 92], [44, 76]], 64), INK)}><Em value={i === 0 ? `*${p.replace(/\*/g, "")}*` : p} mark={i === 0 ? "swash" : undefined} markColor={INK} /></p>
          ))}
        </div>
      </Frame>,
      <Closing key="cta" post={post} page={total} total={total} head="Provalo *dal vivo,* prima di farlo davvero." />,
    ];
  }

  // Unknown format (older data): one slide so the Studio still shows something.
  const fallback = post as SocialPost;
  return [
    <Frame key="todo" t={PAPER_BG} corner={tag(f.name, INK)}>
      <p style={{ ...headline(110, INK), marginTop: 120 }}><Em value={fallback.hook} /></p>
      <p style={{ ...text(36, INK, { opacity: 0.7 }), marginTop: 30 }}>Rubrica sconosciuta.</p>
    </Frame>,
  ];
}
