"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Topic } from "@/lib/types";
import { AREA_LABEL } from "@/lib/types";
import { pickVoices, speakLine, speechSupported, stopSpeech } from "@/lib/speech";
import { recordReel } from "@/lib/reelVideo";

// Live 9:16 preview with timed on-screen text and voice, plus in-browser video export.

export function ReelPreview({ topic, ttsReady }: { topic: Topic; ttsReady: boolean }) {
  const reel = topic.social!.reel;
  const router = useRouter();
  const total = reel.beats.at(-1)?.end ?? 30;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const raf = useRef(0);
  const audio = useRef<HTMLAudioElement>(null);
  const spoken = useRef(new Set<number>());
  const [rec, setRec] = useState<{ progress: number; abort: AbortController } | null>(null);
  const [video, setVideo] = useState<{ url: string; ext: string; size: number } | null>(null);

  async function exportVideo() {
    stop();
    setError(null);
    if (video) URL.revokeObjectURL(video.url);
    setVideo(null);
    const abort = new AbortController();
    setRec({ progress: 0, abort });
    try {
      const { blob, mimeType } = await recordReel({
        reel,
        area: topic.area,
        signal: abort.signal,
        onProgress: (p) => setRec((r) => (r ? { ...r, progress: p } : r)),
      });
      setVideo({ url: URL.createObjectURL(blob), ext: mimeType.startsWith("video/mp4") ? "mp4" : "webm", size: blob.size });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setError(e instanceof Error ? e.message : "Esportazione non riuscita");
    }
    setRec(null);
  }

  const beatIndex = reel.beats.findIndex((b) => t >= b.start && t < b.end);
  const beat = reel.beats[beatIndex] ?? reel.beats.at(-1)!;

  useEffect(() => () => { cancelAnimationFrame(raf.current); stopSpeech(); }, []);

  function play() {
    stopSpeech();
    spoken.current.clear();
    setPlaying(true);
    const startAt = performance.now();
    if (reel.audioUrl && audio.current) { audio.current.currentTime = 0; audio.current.play(); }
    const [voice] = speechSupported() ? pickVoices() : [undefined];
    const tick = () => {
      const now = (performance.now() - startAt) / 1000;
      setT(now);
      if (!reel.audioUrl && speechSupported()) {
        const i = reel.beats.findIndex((b) => now >= b.start && now < b.end);
        if (i >= 0 && !spoken.current.has(i)) { spoken.current.add(i); speakLine(reel.beats[i].voice, voice); }
      }
      if (now < total) raf.current = requestAnimationFrame(tick);
      else { setPlaying(false); setT(0); }
    };
    raf.current = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(raf.current);
    stopSpeech();
    audio.current?.pause();
    setPlaying(false);
    setT(0);
  }

  async function generateVoice() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/topics/${topic.id}/audio`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "reel" }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Errore");
    router.refresh();
  }

  return (
    <div className="grid gap-10 md:grid-cols-[300px_1fr]">
      <div>
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[22px] bg-ink text-paper shadow-[0_30px_60px_-30px_rgba(29,27,24,0.6)]">
          <div className="absolute inset-x-0 top-0 flex gap-1 p-3">
            {reel.beats.map((b, i) => (
              <span key={i} className="h-0.5 flex-1 overflow-hidden rounded bg-paper/25">
                <span className="block h-full bg-paper" style={{ width: `${Math.min(1, Math.max(0, (t - b.start) / (b.end - b.start))) * 100}%` }} />
              </span>
            ))}
          </div>
          <p className="eyebrow absolute left-5 top-8 !text-paper/60">{AREA_LABEL[topic.area]}</p>
          <div className="absolute inset-0 flex items-center px-6">
            <p key={beatIndex} className="display animate-rise text-[30px] leading-[1.08]">{playing ? beat.onScreen : reel.hook}</p>
          </div>
          {playing && beat.voice && (
            <p className="absolute inset-x-4 bottom-16 rounded-lg bg-black/40 px-3 py-2 text-center text-[13px] leading-snug">{beat.voice}</p>
          )}
          <p className="absolute bottom-5 left-5 font-serif text-[15px] italic text-paper/70">English Talks</p>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn btn-primary" onClick={playing ? stop : play}>{playing ? "Stop" : "Guarda l'anteprima"}</button>
          <span className="text-[12px] tabular-nums text-muted">{t.toFixed(1)}s / {total}s</span>
        </div>
        {reel.audioUrl && <audio ref={audio} src={reel.audioUrl} preload="auto" />}
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-dashed border-line-2 px-2.5 py-1 text-[11px] text-muted">
            {reel.audioUrl ? "Voce reale generata" : "Anteprima con voce del browser"}
          </span>
          <button className="btn btn-ghost !py-1.5" onClick={generateVoice} disabled={!ttsReady || busy} title={ttsReady ? "" : "Configura ElevenLabs nelle Impostazioni"}>
            {busy ? "Genero…" : reel.audioUrl ? "Rigenera voce" : "Genera voce reale"}
          </button>
          {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
        </div>
        <div className="mb-6 rounded-xl border border-line bg-card p-4">
          <div className="flex flex-wrap items-center gap-3">
            {rec ? (
              <>
                <div className="h-1 w-40 overflow-hidden rounded-full bg-line">
                  <div className="h-full bg-accent" style={{ width: `${rec.progress * 100}%` }} />
                </div>
                <span className="text-[12px] tabular-nums text-muted">Registro il video… {Math.round(rec.progress * 100)}%</span>
                <button className="text-[12px] text-muted underline" onClick={() => rec.abort.abort()}>Annulla</button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={exportVideo}>Esporta video 1080×1920</button>
            )}
            {video && (
              <a className="btn btn-ghost" href={video.url} download={`${topic.id}-reel.${video.ext}`}>
                Scarica {video.ext.toUpperCase()} · {(video.size / 1_000_000).toFixed(1)} MB
              </a>
            )}
          </div>
          {video?.ext === "webm" && (
            <p className="mt-2 text-[12px] text-warn">Questo browser registra solo in WebM: per Instagram serve MP4. Usa Chrome aggiornato su computer.</p>
          )}
          <p className="mt-2 text-[12px] text-muted">
            {reel.audioUrl
              ? "Il video include la voce generata. La registrazione dura quanto il reel: tieni aperta la pagina."
              : "Senza voce reale il video è muto, con testi e sottotitoli: puoi aggiungere musica nell'app di Instagram. La registrazione dura quanto il reel."}
          </p>
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {reel.beats.map((b, i) => (
            <li key={i} className={`grid grid-cols-[72px_1fr] gap-4 py-3 ${i === beatIndex && playing ? "bg-accent-soft/50" : ""}`}>
              <span className="text-[12px] tabular-nums text-muted">{b.start}–{b.end}s</span>
              <div>
                <p className="font-serif text-[17px] leading-snug">{b.onScreen}</p>
                {b.voice && <p className="mt-1 text-[13px] text-ink-2">🎙 {b.voice}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
