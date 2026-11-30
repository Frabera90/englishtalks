"use client";
import type { Area, SocialPack } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";
import { AREA_HEX, BRAND, COMMA_PATH } from "@/lib/brand";

// Renders a reel to video entirely in the browser: frames are drawn on a 1080×1920
// canvas and recorded in real time with MediaRecorder, together with the generated
// voice track when there is one. H.264 MP4 (what Instagram expects) where the browser
// supports it, e.g. recent desktop Chrome; WebM otherwise.

type Reel = SocialPack["reel"];

const W = 1080;
const H = 1920;
const FPS = 30;
const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Manrope Variable", system-ui, sans-serif';

export function pickMimeType() {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4;codecs=avc1",
    "video/webm;codecs=vp9,opus",
    "video/webm",
  ];
  return candidates.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

const commaPath = typeof Path2D !== "undefined" ? new Path2D(COMMA_PATH) : null;

/** One frame in the Instagram-story style of the brand board. */
export function drawFrame(ctx: CanvasRenderingContext2D, reel: Reel, area: Area, t: number) {
  const total = reel.beats.at(-1)?.end ?? 30;
  const idx = Math.max(0, reel.beats.findIndex((b) => t >= b.start && t < b.end));
  const last = t >= total;
  const beat = last ? reel.beats.at(-1)! : reel.beats[idx];
  const isFinal = beat === reel.beats.at(-1);
  const local = t - beat.start;

  ctx.fillStyle = BRAND.deepGreen;
  ctx.fillRect(0, 0, W, H);

  // Organic lime shape, bottom right
  ctx.fillStyle = BRAND.lime;
  ctx.beginPath();
  ctx.moveTo(W, H * 0.62);
  ctx.bezierCurveTo(W - 260, H * 0.66, W - 360, H * 0.78, W - 250, H * 0.9);
  ctx.bezierCurveTo(W - 170, H * 0.98, W - 260, H, W - 300, H);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Progress segments
  const segW = (W - 96 - (reel.beats.length - 1) * 10) / reel.beats.length;
  reel.beats.forEach((b, i) => {
    const x = 48 + i * (segW + 10);
    ctx.fillStyle = "rgba(248,247,241,0.25)";
    ctx.fillRect(x, 56, segW, 6);
    ctx.fillStyle = BRAND.warmWhite;
    ctx.fillRect(x, 56, segW * Math.min(1, Math.max(0, (t - b.start) / (b.end - b.start))), 6);
  });

  // Story header: avatar + name
  ctx.fillStyle = BRAND.warmWhite;
  ctx.beginPath();
  ctx.arc(96, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  if (commaPath) {
    ctx.save();
    ctx.translate(84, 110);
    ctx.scale(0.42, 0.42);
    ctx.fillStyle = BRAND.deepGreen;
    ctx.fill(commaPath);
    ctx.restore();
  }
  ctx.fillStyle = BRAND.warmWhite;
  ctx.font = `700 32px ${SANS}`;
  ctx.fillText("English Talks", 150, 141);
  // Vertical pill
  ctx.font = `800 24px ${SANS}`;
  const label = AREA_LABEL[area].toUpperCase();
  const lw = ctx.measureText(label).width + 40;
  ctx.fillStyle = area === "innovation" ? BRAND.lime : AREA_HEX[area];
  ctx.beginPath();
  ctx.roundRect(80, 220, lw, 48, 24);
  ctx.fill();
  ctx.fillStyle = BRAND.deepGreen;
  ctx.fillText(label, 100, 253);

  // Main text: rises in at each beat; the final question turns lime
  const a = ease(local / 0.45);
  const size = beat.onScreen.length < 28 ? 124 : beat.onScreen.length < 60 ? 100 : 80;
  ctx.font = `700 ${size}px ${SERIF}`;
  const lines = wrap(ctx, beat.onScreen, W - 170);
  const lh = size * 1.06;
  const y0 = H * 0.42 - (lines.length * lh) / 2 + size * 0.8 + (1 - a) * 30;
  ctx.globalAlpha = a;
  ctx.fillStyle = isFinal ? BRAND.lime : BRAND.warmWhite;
  lines.forEach((l, i) => ctx.fillText(l, 80, y0 + i * lh));
  ctx.globalAlpha = 1;

  // Spoken line as a white card, like the story poll
  if (beat.voice) {
    ctx.font = `600 38px ${SANS}`;
    const sub = wrap(ctx, beat.voice, W - 260);
    const boxH = sub.length * 52 + 56;
    const by = H - 300 - boxH;
    ctx.fillStyle = BRAND.warmWhite;
    ctx.beginPath();
    ctx.roundRect(80, by, W - 220, boxH, 28);
    ctx.fill();
    ctx.fillStyle = BRAND.deepGreen;
    sub.forEach((l, i) => ctx.fillText(l, 120, by + 66 + i * 52));
  }

  // Sign-off
  ctx.fillStyle = BRAND.warmWhite;
  ctx.font = `800 30px ${SANS}`;
  ctx.fillText(isFinal ? "JOIN THE CONVERSATION →" : "TALK ABOUT IT IN ENGLISH", 80, H - 120);
}

export async function recordReel(opts: {
  reel: Reel;
  area: Area;
  onProgress?: (p: number) => void;
  signal?: AbortSignal;
}): Promise<{ blob: Blob; mimeType: string }> {
  const mimeType = pickMimeType();
  if (!mimeType) throw new Error("Questo browser non supporta la registrazione video. Usa Chrome aggiornato.");
  await document.fonts.load('700 100px "Fraunces Variable"');
  await document.fonts.load('700 32px "Manrope Variable"');

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const total = opts.reel.beats.at(-1)?.end ?? 30;
  drawFrame(ctx, opts.reel, opts.area, 0);

  const stream = canvas.captureStream(FPS);
  let audioCtx: AudioContext | null = null;
  let source: AudioBufferSourceNode | null = null;
  if (opts.reel.audioUrl) {
    audioCtx = new AudioContext();
    const data = await (await fetch(opts.reel.audioUrl)).arrayBuffer();
    const buffer = await audioCtx.decodeAudioData(data);
    source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const dest = audioCtx.createMediaStreamDestination();
    source.connect(dest);
    dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  }

  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

  recorder.start(250);
  source?.start();
  const start = performance.now();
  await new Promise<void>((resolve, reject) => {
    // setInterval keeps ticking even if the tab loses focus (rAF would pause).
    const timer = setInterval(() => {
      if (opts.signal?.aborted) {
        clearInterval(timer);
        reject(new DOMException("Annullato", "AbortError"));
        return;
      }
      const t = (performance.now() - start) / 1000;
      drawFrame(ctx, opts.reel, opts.area, Math.min(t, total));
      opts.onProgress?.(Math.min(1, t / total));
      if (t >= total + 0.3) {
        clearInterval(timer);
        resolve();
      }
    }, 1000 / FPS);
  }).finally(() => {
    if (recorder.state !== "inactive") recorder.stop();
    source?.stop();
  });
  await stopped;
  await audioCtx?.close();
  stream.getTracks().forEach((tr) => tr.stop());
  return { blob: new Blob(chunks, { type: mimeType.split(";")[0] }), mimeType };
}
