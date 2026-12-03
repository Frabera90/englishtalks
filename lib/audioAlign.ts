// Aligns the lines of a dialogue to the real audio, in the browser and for free:
// the MP3 is decoded at low resolution, pauses are found from the loudness, and each line's
// estimated start is snapped to the nearest moment a voice begins. Also returns when each
// line's speech ends, so the words can light up over the speech and not over the silence.

export type Alignment = { starts: number[]; ends: number[]; duration: number };

const RATE = 8000;          // enough for speech loudness, light on memory
const FRAME = 0.02;         // 20 ms frames
const MIN_PAUSE = 0.16;     // a pause between lines is at least this long

function loudness(data: Float32Array) {
  const step = Math.round(RATE * FRAME);
  const out = new Float32Array(Math.floor(data.length / step));
  for (let f = 0; f < out.length; f++) {
    let sum = 0;
    for (let i = f * step; i < (f + 1) * step; i++) sum += data[i] * data[i];
    out[f] = Math.sqrt(sum / step);
  }
  return out;
}

/** Speech onsets and offsets: [start, end] of every voiced stretch, in seconds. */
function voicedStretches(env: Float32Array) {
  const sorted = Array.from(env).sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const threshold = Math.max(0.004, loud * 0.08);
  const minGap = Math.round(MIN_PAUSE / FRAME);
  const out: [number, number][] = [];
  let start = -1, quiet = 0;
  for (let f = 0; f < env.length; f++) {
    if (env[f] > threshold) {
      if (start < 0) start = f;
      quiet = 0;
    } else if (start >= 0 && ++quiet >= minGap) {
      out.push([start * FRAME, (f - quiet + 1) * FRAME]);
      start = -1; quiet = 0;
    }
  }
  if (start >= 0) out.push([start * FRAME, env.length * FRAME]);
  return out;
}

/**
 * Splits the voiced stretches into one run per line, in order, so that each run's length matches
 * the line's expected length (from its number of characters) and line changes fall on real pauses.
 * Dynamic programming over (line, first stretch): robust to pauses inside a sentence.
 */
function segment(stretches: [number, number][], chars: number[]) {
  const K = stretches.length, N = chars.length;
  if (K < N) return null;
  const span = stretches[K - 1][1] - stretches[0][0];
  const perChar = span / chars.reduce((a, c) => a + c + 12, 0); // +12: a short pause per line
  const gapBefore = (k: number) => (k === 0 ? 1 : stretches[k][0] - stretches[k - 1][1]);
  const INF = 1e18;
  const dp = Array.from({ length: N + 1 }, () => new Float64Array(K + 1).fill(INF));
  const from = Array.from({ length: N + 1 }, () => new Int32Array(K + 1).fill(-1));
  dp[0][0] = 0;
  for (let i = 0; i < N; i++) {
    const expected = Math.max(0.6, chars[i] * perChar);
    for (let k = i; k < K; k++) {
      if (dp[i][k] >= INF) continue;
      for (let j = k + 1; j <= K - (N - i - 1); j++) {
        const len = stretches[j - 1][1] - stretches[k][0];
        if (len > expected * 2.6 + 2) break;
        const fit = Math.abs(len - expected) / expected;
        const pause = j === K ? 0 : 0.35 / Math.max(0.05, gapBefore(j));
        const c = dp[i][k] + fit * fit * 4 + pause;
        if (c < dp[i + 1][j]) { dp[i + 1][j] = c; from[i + 1][j] = k; }
      }
    }
  }
  if (dp[N][K] >= INF) return null;
  const firsts: number[] = new Array(N);
  let j = K;
  for (let i = N; i > 0; i--) { const k = from[i][j]; firsts[i - 1] = k; j = k; }
  return firsts.map((k, i) => {
    const last = (firsts[i + 1] ?? K) - 1;
    return [stretches[k][0], stretches[last][1]] as [number, number];
  });
}

export async function alignLines(url: string, chars: number[], signal?: AbortSignal): Promise<Alignment | null> {
  if (typeof window === "undefined" || !("OfflineAudioContext" in window) || chars.length === 0) return null;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const buf = await res.arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, RATE);
  const audio = await ctx.decodeAudioData(buf);
  const runs = segment(voicedStretches(loudness(audio.getChannelData(0))), chars);
  if (!runs) return null;
  return { starts: runs.map((r) => Math.max(0, r[0] - 0.05)), ends: runs.map((r) => r[1]), duration: audio.duration };
}

/** How many of a line's words have been said at time t, weighting words by their length. */
export function wordsSpoken(words: string[], start: number, end: number, t: number) {
  if (t <= start) return 0;
  if (t >= end) return words.length;
  const total = words.reduce((n, w) => n + w.length + 1, 0);
  const target = ((t - start) / Math.max(0.3, end - start)) * total;
  let acc = 0;
  for (let i = 0; i < words.length; i++) { acc += words[i].length + 1; if (acc > target) return i + 1; }
  return words.length;
}
