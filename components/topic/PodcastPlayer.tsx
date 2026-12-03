"use client";
import { memo, useEffect, useRef, useState } from "react";
import type { LearningPack } from "@/lib/types";
import { TapHint, TapText } from "@/components/week/TapText";
import { pickVoices, speakLine, speechSupported, stopSpeech } from "@/lib/speech";

type Podcast = LearningPack["podcast"];
const RATES = [0.85, 1, 1.15];

/** Real MP3 when generated; otherwise a browser-voice preview, clearly labelled. */
export function PodcastPlayer({ podcast }: { podcast: Podcast }) {
  return podcast.audioUrl ? <AudioPlayer podcast={podcast} /> : <PreviewPlayer podcast={podcast} />;
}

// Memoised: the audio scene re-renders many times a second while playing; the transcript only
// needs to change when the current line does.
export const Transcript = memo(function Transcript({ podcast, current, onPick }: { podcast: Podcast; current: number; onPick?: (i: number) => void }) {
  const list = useRef<HTMLOListElement>(null);
  // Keep the line being spoken in view, scrolling only the transcript box (never the page).
  useEffect(() => {
    const box = list.current;
    const item = box?.children[current] as HTMLElement | undefined;
    if (!box || !item) return;
    const top = item.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, top - 60), behavior: "smooth" });
  }, [current]);
  return (
    <>
    <TapHint className="mt-5" />
    <ol ref={list} className="relative mt-3 max-h-[420px] space-y-3 overflow-y-auto pr-2">
      {podcast.lines.map((l, i) => (
        <li key={i}>
          <button onClick={() => onPick?.(i)}
            className={`grid w-full grid-cols-[64px_1fr] gap-3 rounded-lg px-2 py-1.5 text-left transition-colors ${i === current ? (l.speaker === "host" ? "bg-lilac" : "bg-lime-soft") : "hover:bg-paper-2"}`}>
            <span className={`text-[12px] font-semibold ${l.speaker === "host" ? "text-ink" : "text-muted"}`}>
              {l.speaker === "host" ? podcast.hostName : podcast.guestName}
            </span>
            <span className="font-serif text-[16px] leading-snug"><TapText text={l.text} /></span>
          </button>
        </li>
      ))}
    </ol>
    </>
  );
});

export function Controls(props: { playing: boolean; onToggle: () => void; progress: number; label: string; rate: number; onRate: (r: number) => void; badge?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button onClick={props.onToggle} aria-label={props.playing ? "Pausa" : "Riproduci"}
        className="grid h-12 w-12 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-[#0f2b26]">
        {props.playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="2" y="1" width="3.5" height="12" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 1l10 6-10 6z" fill="currentColor" /></svg>
        )}
      </button>
      <div className="min-w-[180px] flex-1">
        <div className="h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-ink transition-[width] duration-300" style={{ width: `${props.progress * 100}%` }} />
        </div>
        <p className="mt-1.5 text-[12px] tabular-nums text-muted">{props.label}</p>
      </div>
      <div className="flex gap-1" role="group" aria-label="Velocità">
        {RATES.map((r) => (
          <button key={r} onClick={() => props.onRate(r)} aria-pressed={props.rate === r}
            className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${props.rate === r ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>
            {r}×
          </button>
        ))}
      </div>
      {props.badge && <span className="rounded-full border border-dashed border-line-2 px-2.5 py-1 text-[11px] text-muted">{props.badge}</span>}
    </div>
  );
}

function AudioPlayer({ podcast }: { podcast: Podcast }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  // Approximate the active line from elapsed time, weighted by line length.
  const total = podcast.lines.reduce((n, l) => n + l.text.length, 0);
  let acc = 0;
  const current = duration ? podcast.lines.findIndex((l) => (acc += l.text.length) / total >= time / duration) : -1;
  return (
    <div className="rounded-2xl border border-line bg-card p-6">
      <audio ref={ref} src={podcast.audioUrl} preload="metadata"
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <Controls playing={playing} onToggle={() => (playing ? ref.current?.pause() : ref.current?.play())}
        progress={duration ? time / duration : 0} label={`${fmt(time)} / ${fmt(duration)}`}
        rate={rate} onRate={(r) => { setRate(r); if (ref.current) ref.current.playbackRate = r; }} />
      <Transcript podcast={podcast} current={current} />
    </div>
  );
}

function PreviewPlayer({ podcast }: { podcast: Podcast }) {
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [rate, setRate] = useState(1);
  const token = useRef(0);
  // Known only in the browser: decide after hydration so server and client render the same first.
  const [supported, setSupported] = useState(true);
  useEffect(() => setSupported(speechSupported()), []);

  useEffect(() => () => stopSpeech(), []);

  async function playFrom(start: number) {
    stopSpeech();
    const my = ++token.current;
    setPlaying(true);
    const [host, guest] = pickVoices();
    for (let i = start; i < podcast.lines.length; i++) {
      if (token.current !== my) return;
      setCurrent(i);
      const line = podcast.lines[i];
      await speakLine(line.text, line.speaker === "host" ? host : guest, rate);
    }
    if (token.current === my) { setPlaying(false); setCurrent(-1); }
  }
  function toggle() {
    if (playing) { token.current++; stopSpeech(); setPlaying(false); }
    else playFrom(current >= 0 ? current : 0);
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-6">
      {supported ? (
        <Controls playing={playing} onToggle={toggle} progress={current < 0 ? 0 : (current + 1) / podcast.lines.length}
          label={`Battuta ${Math.max(current + 1, 0)} di ${podcast.lines.length}`} rate={rate} onRate={setRate}
          badge="Anteprima con voce del browser" />
      ) : (
        <p className="text-[13px] text-muted">Il browser non supporta l'anteprima vocale. Leggi la trascrizione qui sotto.</p>
      )}
      <Transcript podcast={podcast} current={current} onPick={supported ? playFrom : undefined} />
    </div>
  );
}
