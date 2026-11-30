"use client";
import type { Area, SocialPack } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";

// Renders a reel to video entirely in the browser: frames are drawn on a 1080×1920
// canvas and recorded in real time with MediaRecorder, together with the generated
// voice track when there is one. H.264 MP4 (what Instagram expects) where the browser
// supports it, e.g. recent desktop Chrome; WebM otherwise.

type Reel = SocialPack["reel"];

const W = 1080;
const H = 1920;
const FPS = 30;
const AREA_HEX: Record<Area, string> = { work: "#7f9cc0", design: "#d98a63", culture: "#a3b17a" };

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

export function drawFrame(ctx: CanvasRenderingContext2D, reel: Reel, area: Area, t: number) {
  const total = reel.beats.at(-1)?.end ?? 30;
  const idx = Math.max(0, reel.beats.findIndex((b) => t >= b.start && t < b.end));
  const beat = t >= total ? reel.beats.at(-1)! : reel.beats[idx];
  const local = t - beat.start;

  ctx.fillStyle = "#1d1b18";
  ctx.fillRect(0, 0, W, H);

  // Progress segments
  const segW = (W - 96 - (reel.beats.length - 1) * 12) / reel.beats.length;
  reel.beats.forEach((b, i) => {
    const x = 48 + i * (segW + 12);
    ctx.fillStyle = "rgba(246,242,234,0.22)";
    ctx.fillRect(x, 60, segW, 6);
    const p = Math.min(1, Math.max(0, (t - b.start) / (b.end - b.start)));
    ctx.fillStyle = "#f6f2ea";
    ctx.fillRect(x, 60, segW * p, 6);
  });

  // Area label
  ctx.fillStyle = AREA_HEX[area];
  ctx.beginPath();
  ctx.arc(84, 150, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(246,242,234,0.7)";
  ctx.font = '600 30px "Inter Variable", sans-serif';
  ctx.letterSpacing = "4px";
  ctx.fillText(AREA_LABEL[area].toUpperCase(), 110, 161);
  ctx.letterSpacing = "0px";

  // Main text: fades and rises in at the start of each beat
  const a = ease(local / 0.45);
  const size = beat.onScreen.length < 30 ? 120 : beat.onScreen.length < 60 ? 96 : 78;
  ctx.font = `500 ${size}px "Newsreader Variable", Georgia, serif`;
  const lines = wrap(ctx, beat.onScreen, W - 160);
  const lh = size * 1.08;
  const blockH = lines.length * lh;
  const y0 = H / 2 - blockH / 2 + size * 0.8 + (1 - a) * 30;
  ctx.globalAlpha = a;
  ctx.fillStyle = "#f6f2ea";
  lines.forEach((l, i) => ctx.fillText(l, 80, y0 + i * lh));

  // Accent rule
  ctx.fillStyle = "#8a2e1e";
  ctx.fillRect(80, y0 - size - 40, 120 * a, 8);
  ctx.globalAlpha = 1;

  // Subtitle of the spoken line
  if (beat.voice) {
    ctx.font = '500 40px "Inter Variable", sans-serif';
    const sub = wrap(ctx, beat.voice, W - 200);
    const boxH = sub.length * 54 + 48;
    const by = H - 330 - boxH;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.roundRect(60, by, W - 120, boxH, 24);
    ctx.fill();
    ctx.fillStyle = "#f6f2ea";
    ctx.textAlign = "center";
    sub.forEach((l, i) => ctx.fillText(l, W / 2, by + 64 + i * 54));
    ctx.textAlign = "left";
  }

  // Brand
  ctx.fillStyle = "rgba(246,242,234,0.75)";
  ctx.font = 'italic 500 52px "Newsreader Variable", Georgia, serif';
  ctx.fillText("English Talks", 80, H - 140);
  ctx.font = '500 30px "Inter Variable", sans-serif';
  ctx.fillStyle = "rgba(246,242,234,0.5)";
  ctx.fillText("Talk about it in English", 80, H - 90);
}

export async function recordReel(opts: {
  reel: Reel;
  area: Area;
  onProgress?: (p: number) => void;
  signal?: AbortSignal;
}): Promise<{ blob: Blob; mimeType: string }> {
  const mimeType = pickMimeType();
  if (!mimeType) throw new Error("Questo browser non supporta la registrazione video. Usa Chrome aggiornato.");
  await document.fonts.load('500 100px "Newsreader Variable"');
  await document.fonts.load('italic 500 52px "Newsreader Variable"');
  await document.fonts.load('600 30px "Inter Variable"');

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
