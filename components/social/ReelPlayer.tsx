"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SocialPost } from "@/lib/social/types";
import { formatById } from "@/lib/social/formats";
import { RH, RW, plain, reelTimeline, type Scene } from "@/lib/social/reel";
import { BRAND } from "@/lib/brand";

// Reels drawn on a 1080×1920 canvas, frame by frame, in the brand's art direction:
// solid fills, Fraunces headlines with italic accents, words that light up as the voice says them,
// gestural marks that draw themselves. Preview in the Studio, export to MP4 (or WebM) in the browser.

const INK = BRAND.deepGreen, PAPER = BRAND.warmWhite, LIME = BRAND.lime, LILAC = BRAND.lilac, CORAL = BRAND.coral;
const SERIF = '"Fraunces Variable"';
const SANS = '"Manrope Variable"';
const MX = 96;

type Tok = { t: string; it: boolean };
function tokens(text: string): Tok[] {
  const out: Tok[] = [];
  text.replace(/(\w)'(\w)/g, "$1’$2").split(/(\*[^*]+\*)/g).forEach((part) => {
    const it = part.startsWith("*") && part.endsWith("*") && part.length > 2;
    (it ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean).forEach((t) => {
      // punctuation sticks to the previous word, as it does in the voice's word timings
      if (/^[.,!?;:…”"’)]+$/.test(t) && out.length) out[out.length - 1].t += t;
      else out.push({ t, it });
    });
  });
  return out;
}

type Placed = Tok & { x: number; y: number; w: number; i: number };
function layout(ctx: CanvasRenderingContext2D, toks: Tok[], size: number, maxW: number, lh: number, roman = 800, italic = 640) {
  const placed: Placed[] = [];
  let x = 0, y = 0;
  const space = size * 0.26;
  toks.forEach((tk, i) => {
    ctx.font = tk.it ? `italic ${italic} ${size}px ${SERIF}` : `${roman} ${size}px ${SERIF}`;
    const w = ctx.measureText(tk.t).width;
    if (x > 0 && x + w > maxW) { x = 0; y += size * lh; }
    placed.push({ ...tk, x, y, w, i });
    x += w + space;
  });
  return { placed, height: y + size };
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

function swash(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string, progress: number, thick = 10) {
  if (progress <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 10, y - 30, (w + 20) * ease(progress), 70);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = thick;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 6);
  ctx.bezierCurveTo(x + w * 0.25, y - 6, x + w * 0.6, y - 10, x + w + 6, y - 4);
  ctx.stroke();
  ctx.lineWidth = thick * 0.6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, y + 18);
  ctx.bezierCurveTo(x + w * 0.35, y + 10, x + w * 0.65, y + 8, x + w * 0.88, y + 12);
  ctx.stroke();
  ctx.restore();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 30) {
  ctx.save();
  ctx.font = `800 ${size}px ${SANS}`;
  (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${size * 0.12}px`;
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

function paragraph(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, size: number, color: string, weight = 600, lh = 1.34) {
  ctx.font = `${weight} ${size}px ${SANS}`;
  ctx.fillStyle = color;
  let line = "", yy = y;
  for (const w of text.split(/\s+/)) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += size * lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + size * lh;
}

type Assets = { logo: HTMLImageElement; logoLight: HTMLImageElement; commas: Record<string, HTMLImageElement> };
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = src; });
}

/** Draws a headline whose words light up between their start and end times. */
function karaoke(ctx: CanvasRenderingContext2D, text: string, words: { start: number; end: number }[] | undefined, t: number, x: number, y: number, maxW: number, size: number, fg: string, accent: string, markColor: string, dark: boolean) {
  const toks = tokens(text);
  const { placed, height } = layout(ctx, toks, size, maxW, 1.14);
  const map = (i: number) => (words && words.length ? words[Math.min(words.length - 1, Math.floor((i * words.length) / toks.length))] : undefined);
  for (const p of placed) {
    const w = map(p.i);
    const spoken = !w || t >= w.start;
    const current = w && t >= w.start && t < w.end + 0.08;
    ctx.font = p.it ? `italic 640 ${size}px ${SERIF}` : `800 ${size}px ${SERIF}`;
    if (current) {
      ctx.fillStyle = dark ? "rgba(185,237,114,0.22)" : PAPER;
      const pad = size * 0.08;
      ctx.fillRect(x + p.x - pad, y + p.y - size * 0.82, p.w + pad * 2, size * 1.02);
    }
    ctx.globalAlpha = spoken ? 1 : 0.26;
    ctx.fillStyle = p.it && spoken ? accent : fg;
    ctx.fillText(p.t, x + p.x, y + p.y);
    ctx.globalAlpha = 1;
    if (p.it && w && t > w.end) swash(ctx, x + p.x, y + p.y + size * 0.2, p.w, markColor, (t - w.end) / 0.45, size * 0.09);
  }
  return height;
}

function frame(ctx: CanvasRenderingContext2D, post: SocialPost, scenes: Scene[], t: number, a: Assets) {
  const scene = scenes.find((s) => t >= s.start && t < s.end) ?? scenes[scenes.length - 1];
  const local = t - scene.start;
  const enter = ease(local / 0.45);
  const f = formatById(post.format);
  const ripeti = post.format === "ripeti-con-me";
  const c = post.content as never as Record<string, unknown>;

  const bgs: Record<Scene["kind"], string> = {
    intro: ripeti ? INK : CORAL, outro: INK, tip: INK, wrong: PAPER, word: LIME, sentence: LILAC,
    line: [PAPER, LILAC, LIME, PAPER, LILAC][scene.index ?? 0] ?? PAPER,
  };
  const bg = bgs[scene.kind];
  const dark = bg === INK;
  const fg = dark ? PAPER : INK;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, RW, RH);

  // header: label left, logo right — the same on every scene
  const logo = dark ? a.logoLight : a.logo;
  if (logo.width) ctx.drawImage(logo, RW - MX - 230, 96, 230, 230 * (430 / 824));
  const total = scenes.length;
  const n = scenes.indexOf(scene) + 1;
  label(ctx, scene.kind === "intro" ? f.name : `${String(n).padStart(2, "0")}/${String(total).padStart(2, "0")}`, MX, 150, scene.kind === "intro" && dark ? LIME : fg, 30);

  ctx.save();
  ctx.translate(0, (1 - enter) * 40);
  ctx.globalAlpha = enter;
  ctx.textBaseline = "alphabetic";

  if (scene.kind === "intro") {
    const comma = a.commas[ripeti ? "lime" : "green"];
    if (comma.width) ctx.drawImage(comma, RW - 400, 1260, 340, 455);
    const title = ripeti ? `Per *${plain(String(c.moment))}*` : `Come si dice *${String(c.word)}*?`;
    const h = karaoke(ctx, title, undefined, t, MX, 780, RW - MX * 2, 150, fg, ripeti ? LIME : PAPER, ripeti ? LIME : PAPER, dark);
    swash(ctx, MX, 780 + h - 100, 360, ripeti ? LIME : INK, (local - 0.6) / 0.5, 12);
    paragraph(ctx, ripeti ? "Ascolta. Poi ripeti tu, ad alta voce." : "Probabilmente non come pensi.", MX, 780 + h + 90, 760, 50, fg, 600);
  }

  if (scene.kind === "line" && ripeti) {
    const line = (c.lines as { en: string; it: string }[])[scene.index ?? 0];
    label(ctx, `Frase ${(scene.index ?? 0) + 1} di ${(c.lines as unknown[]).length}`, MX, 660, fg, 30);
    const len = plain(line.en).length;
    const size = len > 70 ? 100 : len > 45 ? 112 : 124;
    const h = karaoke(ctx, line.en, scene.words, t, MX, 820, RW - MX * 2, size, fg, fg, bg === LIME ? INK : bg === LILAC ? INK : CORAL, dark);
    const after = scene.speakEnd ? t - scene.speakEnd : 0;
    ctx.globalAlpha = enter * ease(after / 0.4);
    const transEnd = paragraph(ctx, line.it, MX, 820 + h + 70, 820, 48, fg, 500);
    ctx.globalAlpha = enter;
    if (after > 0) {
      // "Your turn" always sits below the subtitles, never on top of them.
      const y = Math.max(1420, transEnd + 70);
      const left = scene.end - scene.speakEnd! - 0.2;
      const p = Math.min(1, after / left);
      label(ctx, "Tocca a te", MX, y, fg, 40);
      ctx.fillStyle = dark ? LIME : INK;
      ctx.fillRect(MX, y + 40, (RW - MX * 2) * (1 - p), 10);
    }
  }

  if (scene.kind === "wrong") {
    label(ctx, "Come la diciamo noi", MX, 720, fg);
    ctx.font = `700 ${String(c.italian).length > 14 ? 120 : 150}px ${SERIF}`;
    ctx.fillStyle = fg;
    ctx.fillText(String(c.italian), MX, 920);
    const w = Math.min(RW - MX * 2, ctx.measureText(String(c.italian)).width);
    const p = ease((local - 0.7) / 0.5);
    if (p > 0) {
      ctx.strokeStyle = CORAL; ctx.lineWidth = 16; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(MX - 10, 895); ctx.lineTo(MX - 10 + (w + 20) * p, 865); ctx.stroke();
    }
    ctx.globalAlpha = enter * ease((local - 1.2) / 0.4);
    paragraph(ctx, "L'accento non è lì.", MX, 1060, 800, 52, fg, 700);
  }

  if (scene.kind === "word") {
    label(ctx, "Come si dice", MX, 720, fg);
    const syl = c.syllables as string[];
    const stress = Number(c.stress);
    const size = syl.join("").length > 10 ? 130 : 160;
    let x = MX;
    const spokenP = scene.speakAt ? (t - scene.speakAt) / Math.max(0.5, (scene.speakEnd! - scene.speakAt) / 2) : 1;
    syl.forEach((s, i) => {
      ctx.font = i === stress ? `italic 700 ${size}px ${SERIF}` : `800 ${size}px ${SERIF}`;
      const lit = spokenP >= i / syl.length;
      ctx.globalAlpha = enter * (lit ? 1 : 0.28);
      ctx.fillStyle = INK;
      ctx.fillText(s, x, 960);
      const w = ctx.measureText(s).width;
      if (i === stress && lit) swash(ctx, x, 1000, w, INK, (spokenP - i / syl.length) * 2, 12);
      x += w;
      if (i < syl.length - 1) { ctx.font = `400 ${size}px ${SERIF}`; ctx.fillStyle = INK; ctx.globalAlpha = enter * 0.5; ctx.fillText("·", x + 8, 960); x += ctx.measureText("·").width + 16; }
    });
    ctx.globalAlpha = enter;
    paragraph(ctx, `Accento su “${syl[stress] ?? ""}”.`, MX, 1140, 800, 52, INK, 700);
  }

  if (scene.kind === "sentence") {
    label(ctx, "In una frase", MX, 720, fg);
    const sl = plain(String(c.sentence)).length;
    const sh = karaoke(ctx, String(c.sentence), scene.words, t, MX, 900, RW - MX * 2, sl > 60 ? 100 : 112, INK, INK, INK, false);
    const after = scene.speakEnd ? t - scene.speakEnd : 0;
    if (after > 0) {
      const y = Math.max(1420, 900 + sh + 140);
      const p = Math.min(1, after / (scene.end - scene.speakEnd! - 0.2));
      label(ctx, "Tocca a te", MX, y, INK, 40);
      ctx.fillStyle = INK;
      ctx.fillRect(MX, y + 40, (RW - MX * 2) * (1 - p), 10);
    }
  }

  if (scene.kind === "tip") {
    label(ctx, "Il trucco", MX, 720, LIME);
    paragraph(ctx, String(c.tip), MX, 840, RW - MX * 2, 64, PAPER, 600, 1.28);
  }

  if (scene.kind === "outro") {
    const comma = a.commas.lime;
    if (comma.width) ctx.drawImage(comma, RW - 330, 400, 240, 322);
    const h = karaoke(ctx, "Allenati *dal vivo,* con un piccolo gruppo.", undefined, t, MX, 820, 860, 120, PAPER, LIME, LIME, true);
    const y = paragraph(ctx, "English Talks è un club online: ogni settimana parli inglese, di lavoro e non solo, con 3–5 persone e un tutor. Si inizia con una Open Talk gratuita, link in bio.", MX, 820 + h + 110, 860, 44, PAPER, 600);
    paragraph(ctx, ripeti ? "Intanto salvalo e ripetilo domani mattina." : "Intanto salvalo e ripetila tre volte ad alta voce.", MX, y + 40, 860, 36, PAPER, 500);
  }

  ctx.restore();
}

export function ReelPlayer({ post, onVoice, voiceBusy, onRecorderReady }: {
  post: SocialPost; onVoice?: () => void; voiceBusy?: boolean;
  /** Autopilot: receives a function that records the whole reel and returns the video. */
  onRecorderReady?: (record: () => Promise<Blob>) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const assets = useRef<Assets | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [t, setT] = useState(1.4);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<() => void>(() => {});
  const { scenes, duration } = useMemo(() => reelTimeline(post, post.voice), [post]);

  useEffect(() => {
    let alive = true;
    (async () => {
      await Promise.all([
        document.fonts.load(`800 100px ${SERIF}`), document.fonts.load(`italic 640 100px ${SERIF}`),
        document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`800 30px ${SANS}`),
      ]).catch(() => {});
      const [logo, logoLight, lime, green] = await Promise.all(["/brand/logo.png", "/brand/logo-light.png", "/brand/comma-lime.png", "/brand/comma-green.png"].map(loadImage));
      if (!alive) return;
      assets.current = { logo, logoLight, commas: { lime, green } };
      setReady(true);
      onRecorderReady?.(() => new Promise<Blob>((resolve, reject) => { run(true, resolve).catch(reject); }));
    })();
    return () => { alive = false; stopRef.current(); };
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ready && ctx && assets.current && !playing) frame(ctx, post, scenes, t, assets.current);
  }, [ready, post, scenes, t, playing]);

  async function run(record: boolean, onBlob?: (b: Blob) => void) {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !assets.current) return;
    setError(null);
    const audio = new AudioContext();
    const dest = audio.createMediaStreamDestination();
    try {
      const buffers = post.voice
        ? await Promise.all(post.voice.segments.map(async (s) => audio.decodeAudioData(await (await fetch(s.url)).arrayBuffer())))
        : [];
      const t0 = audio.currentTime + 0.15;
      for (const sc of scenes) {
        if (sc.seg === undefined || !buffers[sc.seg] || sc.speakAt === undefined) continue;
        const src = audio.createBufferSource();
        src.buffer = buffers[sc.seg];
        src.connect(audio.destination);
        src.connect(dest);
        src.start(t0 + sc.speakAt);
      }
      let recorder: MediaRecorder | null = null;
      const chunks: BlobPart[] = [];
      if (record) {
        const stream = new MediaStream([...canvas.current!.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
        const type = ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
        recorder = new MediaRecorder(stream, { mimeType: type || undefined, videoBitsPerSecond: 8_000_000 });
        recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        recorder.onstop = () => {
          const mime = recorder!.mimeType || "video/webm";
          if (onBlob) { onBlob(new Blob(chunks, { type: mime })); return; }
          const url = URL.createObjectURL(new Blob(chunks, { type: mime }));
          const a = document.createElement("a");
          a.href = url;
          a.download = `${post.id}.${mime.includes("mp4") ? "mp4" : "webm"}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
        };
        recorder.start();
      }
      setPlaying(true);
      setRecording(record);
      let raf = 0;
      let stopped = false;
      const stop = () => {
        if (stopped) return;
        stopped = true;
        cancelAnimationFrame(raf);
        recorder?.state === "recording" && recorder.stop();
        audio.close();
        setPlaying(false);
        setRecording(false);
      };
      stopRef.current = stop;
      const tick = () => {
        const now = Math.max(0, audio.currentTime - t0);
        frame(ctx, post, scenes, now, assets.current!);
        setT(now);
        if (now >= duration) { stop(); setT(1.4); return; }
        raf = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      audio.close();
      setError(e instanceof Error ? e.message : "Riproduzione non riuscita");
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <canvas ref={canvas} width={RW} height={RH} className="w-[240px] shrink-0 rounded-xl ring-1 ring-line" aria-label={`Anteprima del reel: ${plain(post.hook)}`} />
      <div className="flex flex-col gap-3">
        <p className="text-[13px] text-muted">
          Reel verticale · {Math.round(duration)} secondi · {post.voice ? "voce registrata" : "senza voce: anteprima con tempi stimati"}
        </p>
        <div className="flex flex-wrap gap-2">
          {playing ? (
            <button className="btn btn-ghost" onClick={() => stopRef.current()}>{recording ? "Interrompi" : "Ferma"}</button>
          ) : (
            <>
              <button className="btn btn-ghost" disabled={!ready} onClick={() => run(false)}>Guarda</button>
              <button className="btn btn-primary" disabled={!ready || !post.voice} onClick={() => run(true)} title={post.voice ? undefined : "Prima genera la voce"}>
                Registra e scarica il video
              </button>
            </>
          )}
          {onVoice && (
            <button className="btn btn-ghost" disabled={voiceBusy || playing} onClick={onVoice}>
              {voiceBusy ? "Registro la voce…" : post.voice ? "Rigenera la voce" : "Genera la voce"}
            </button>
          )}
        </div>
        {recording && <p className="text-[13px] text-ink-2">Registrazione in tempo reale: lascia aperta questa pagina finché il video non si scarica.</p>}
        {!playing && (
          <input type="range" min={0} max={duration} step={0.05} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Scorri il reel" className="w-full max-w-[360px]" />
        )}
        {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
      </div>
    </div>
  );
}
