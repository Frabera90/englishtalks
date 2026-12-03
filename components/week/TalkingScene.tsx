"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WeekPack } from "@/lib/types";
import { Controls, Transcript } from "@/components/topic/PodcastPlayer";
import { alignLines, wordsSpoken, type Alignment } from "@/lib/audioAlign";
import { readJSON, writeJSON } from "@/lib/clientStore";

type Episode = WeekPack["episode"];

// The week's audio as a small animated scene: two people talking, the one who speaks
// leans in and the line appears in a bubble, word by word. Faces are cut-out photos
// on the site's colour blobs; everything else is CSS motion, nothing heavy.

const SPEAKERS = {
  host: { photo: "/photos/speaker-host.webp", blob: "bg-lilac", ring: "ring-lilac-deep", bar: "bg-ink", shape: "58% 42% 55% 45% / 52% 48% 52% 48%" },
  guest: { photo: "/photos/speaker-guest.webp", blob: "bg-lime", ring: "ring-lime", bar: "bg-ink", shape: "45% 55% 42% 58% / 48% 55% 45% 52%" },
} as const;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Start time of each line: the real ones recorded with the voices, or an estimate from text length. */
function useStarts(ep: Episode, duration: number) {
  return useMemo(() => {
    if (ep.timings && ep.timings.length === ep.lines.length) return ep.timings;
    const total = ep.lines.reduce((n, l) => n + l.text.length, 0) || 1;
    let acc = 0;
    return ep.lines.map((l) => { const t = (acc / total) * duration; acc += l.text.length; return t; });
  }, [ep, duration]);
}

export function TalkingScene({ episode }: { episode: Episode }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [showText, setShowText] = useState(true);
  const estimated = useStarts(episode, duration);
  const [aligned, setAligned] = useState<Alignment | null>(null);
  // Where the listener stopped, saved on this device and offered back next time.
  const posKey = episode.audioUrl ? `et-pos:${episode.audioUrl}` : null;
  const lastSaved = useRef(0);
  const [resumed, setResumed] = useState<number | null>(null);
  function savePos(t: number, force = false) {
    if (!posKey || (!force && Math.abs(t - lastSaved.current) < 5)) return;
    lastSaved.current = t;
    writeJSON(posKey, Math.floor(t));
  }
  function restorePos(a: HTMLAudioElement) {
    if (!posKey || resumed !== null) return;
    const t = readJSON<number>(posKey, 0);
    if (t > 5 && Number.isFinite(a.duration) && t < a.duration - 10) { a.currentTime = t; setTime(t); setResumed(t); }
    else setResumed(0);
  }

  // Exact line starts saved when the voices were made (byte offsets of each line in the MP3).
  // Checked on 3 Dec 2026: every saved start falls right after the pause before a line, while the
  // in-browser alignment drifted by up to 12 s on the slower voices. So the saved starts always win.
  const exact = episode.timings && episode.timings.length === episode.lines.length ? episode.timings : null;

  // Older episodes without saved starts: measure them on the audio itself (pauses between voices).
  useEffect(() => {
    if (exact || !episode.audioUrl || !duration) return;
    const ctrl = new AbortController();
    alignLines(episode.audioUrl, episode.lines.map((l) => l.text.length), ctrl.signal).then((a) => { if (a) setAligned(a); }).catch(() => { /* keep the estimate */ });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.audioUrl, duration > 0]);
  const starts = exact ?? aligned?.starts ?? estimated;
  // Some browsers misread the length of joined MP3s: trust the decoded audio when it is longer.
  const total = Math.max(duration, aligned?.duration ?? 0);

  // While playing, read the audio clock every frame: "timeupdate" comes only ~4 times a second
  // (less on iPhone), which makes the words light up late and in jumps.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // ~12 updates a second: smooth enough for the words, light enough for phones.
      if (now - last > 80 && ref.current) { last = now; setTime(ref.current.currentTime); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // The metadata can arrive before hydration, when onLoadedMetadata isn't wired yet.
  useEffect(() => {
    const d = ref.current?.duration;
    if (d && Number.isFinite(d) && ref.current) { setDuration(d); restorePos(ref.current); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let current = -1;
  if (time > 0 || playing) for (let i = 0; i < starts.length; i++) if (time >= starts[i]) current = i;
  const line = current >= 0 ? episode.lines[current] : null;
  // Each line ends ~0.3 s before the next one starts (the pause between voices).
  const end = current < 0 ? 0 : exact ? Math.max(starts[current] + 0.3, (starts[current + 1] ?? total) - 0.3) : (aligned?.ends[current] ?? starts[current + 1] ?? total);
  const words = line ? line.text.split(/\s+/) : [];
  const spoken = line ? wordsSpoken(words, starts[current], end, time) : 0;
  const active = line?.speaker ?? null;

  const startsRef = useRef(starts);
  startsRef.current = starts;
  // Stable, so the memoised transcript doesn't re-render on every tick.
  const seek = useCallback((i: number) => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = startsRef.current[i] + 0.01;
    void a.play();
  }, []);

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-card">
      <audio ref={ref} src={episode.audioUrl} preload="metadata"
        onTimeUpdate={(e) => { setTime(e.currentTarget.currentTime); savePos(e.currentTarget.currentTime); }}
        onLoadedMetadata={(e) => { setDuration(e.currentTarget.duration); restorePos(e.currentTarget); }}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onSeeked={(e) => setTime(e.currentTarget.currentTime)}
        onPause={(e) => { setPlaying(false); setTime(e.currentTarget.currentTime); savePos(e.currentTarget.currentTime, true); }}
        onEnded={() => { setPlaying(false); if (posKey) writeJSON(posKey, 0); }} />

      {/* Stage */}
      <div className="relative bg-paper-2 px-4 pb-6 pt-6 sm:px-8 sm:pt-8">
        <span aria-hidden className="pointer-events-none absolute -left-10 top-6 h-28 w-28 rounded-full bg-coral/25 blur-2xl" />
        <span aria-hidden className="pointer-events-none absolute -right-8 bottom-4 h-32 w-32 rounded-full bg-lilac-deep/50 blur-2xl" />

        <div className="relative mx-auto grid max-w-[640px] grid-cols-2 items-end gap-4 sm:gap-10">
          {(["host", "guest"] as const).map((who) => (
            <Person key={who} who={who} name={who === "host" ? episode.hostName : episode.guestName}
              speaking={playing && active === who} dimmed={active !== null && active !== who} />
          ))}
        </div>

        {/* Bubble */}
        <div className="relative mx-auto mt-5 min-h-[118px] max-w-[720px] sm:min-h-[104px]" aria-live="polite">
          {line ? (
            <div key={current}
              className={`animate-bubble relative max-w-[92%] rounded-[22px] px-5 py-4 shadow-[0_10px_30px_-18px_rgba(24,60,54,0.45)] sm:max-w-[78%] ${line.speaker === "host" ? "mr-auto rounded-tl-md bg-card" : "ml-auto rounded-tr-md bg-ink text-paper"}`}>
              <span aria-hidden className={`absolute -top-2 h-4 w-4 rotate-45 ${line.speaker === "host" ? "left-8 bg-card" : "right-8 bg-ink"}`} />
              <p className={`mb-1 text-[11px] font-extrabold uppercase tracking-[0.08em] ${line.speaker === "host" ? "text-muted" : "text-lime"}`}>
                {line.speaker === "host" ? episode.hostName : episode.guestName}
              </p>
              <p className="font-serif text-[18px] leading-snug sm:text-[20px]">
                {words.map((w, i) => (
                  <span key={i} className={`transition-opacity duration-200 ${i < spoken ? "opacity-100" : "opacity-30"}`}>{w} </span>
                ))}
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-[520px] rounded-[22px] border border-dashed border-line-2 bg-card/70 px-5 py-4 text-center">
              <p className="display text-[19px] leading-snug">{episode.title}</p>
              <p className="mt-1 text-[13.5px] text-ink-2">Premi play: {episode.hostName} e {episode.guestName} ne parlano. Il testo compare mentre parlano.</p>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="border-t border-line p-5 sm:p-6">
        <Controls playing={playing} onToggle={() => (playing ? ref.current?.pause() : ref.current?.play())}
          progress={total ? time / total : 0} label={`${fmt(time)} / ${fmt(total)}`}
          rate={rate} onRate={(r) => { setRate(r); if (ref.current) ref.current.playbackRate = r; }} />
        {resumed ? (
          <p className="mt-3 text-[13px] text-ink-2">
            Riprendi da dove eri rimasto ({fmt(resumed)}).{" "}
            <button className="font-semibold underline underline-offset-4" onClick={() => { if (ref.current) ref.current.currentTime = 0; setTime(0); setResumed(0); }}>Ricomincia dall&apos;inizio</button>
          </p>
        ) : null}
        <button onClick={() => setShowText((v) => !v)} aria-expanded={showText}
          className="mt-4 text-[13px] font-semibold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">
          {showText ? "Nascondi il testo completo" : "Leggi il testo completo"}
        </button>
        {showText && <Transcript podcast={episode} current={current} onPick={seek} />}
      </div>
    </div>
  );
}

function Person({ who, name, speaking, dimmed }: { who: "host" | "guest"; name: string; speaking: boolean; dimmed: boolean }) {
  const s = SPEAKERS[who];
  return (
    <figure className={`flex flex-col items-center transition-all duration-500 ease-out ${speaking ? "-translate-y-1.5 scale-[1.04]" : dimmed ? "scale-[0.95] opacity-70" : ""}`}>
      <div className={`relative aspect-square w-full max-w-[220px] ${who === "host" ? "animate-bob" : "animate-bob-late"}`}>
        {/* colour blob that breathes while speaking */}
        <span aria-hidden style={{ borderRadius: s.shape }}
          className={`absolute inset-[6%] ${s.blob} transition-transform duration-500 ${speaking ? "scale-105 animate-breathe" : ""}`} />
        {speaking && <span aria-hidden style={{ borderRadius: s.shape }} className={`absolute inset-[6%] ring-4 ${s.ring} animate-ping-soft`} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.photo} alt="" className={`relative h-full w-full object-contain transition-[filter] duration-500 ${dimmed ? "saturate-[0.6]" : ""}`}
          style={{ borderBottomLeftRadius: "40%", borderBottomRightRadius: "40%" }} />
      </div>
      <figcaption className="mt-2 flex items-center gap-2">
        <span className="text-[14px] font-bold">{name}</span>
        <span aria-hidden className="flex h-3.5 items-end gap-[3px]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`w-[3px] rounded-full ${s.bar} ${speaking ? "animate-eq" : "h-[3px] opacity-30"}`}
              style={speaking ? { animationDelay: `${i * 0.12}s` } : undefined} />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
