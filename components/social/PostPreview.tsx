"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { SocialPost } from "@/lib/social/types";
import { formatById, isReel } from "@/lib/social/formats";
import { ReelPlayer } from "./ReelPlayer";
import { H, W, slidesFor } from "./Slides";

// One post in the Studio: the slides scaled down, the caption, and the downloads
// (PNG per slide for Instagram, one PDF document for LinkedIn). Everything is made in the browser.

const SCALE = 0.25;

async function renderAll(nodes: (HTMLDivElement | null)[]) {
  await document.fonts.ready;
  const urls: string[] = [];
  for (const node of nodes) if (node) urls.push(await toPng(node, { width: W, height: H, pixelRatio: 1, cacheBust: true }));
  return urls;
}

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

export function PostPreview({ post, onVoice, voiceBusy }: { post: SocialPost; onVoice?: () => void; voiceBusy?: boolean }) {
  if (isReel(post.format)) return <ReelCard post={post} onVoice={onVoice} voiceBusy={voiceBusy} />;
  return <CarouselCard post={post} />;
}

function ReelCard({ post, onVoice, voiceBusy }: { post: SocialPost; onVoice?: () => void; voiceBusy?: boolean }) {
  const [copied, setCopied] = useState(false);
  const f = formatById(post.format);
  return (
    <article className="min-w-0 rounded-[22px] border border-line bg-card p-5 md:p-6">
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-ink px-3 py-1 text-[12px] font-extrabold text-paper">Instagram · reel</span>
        <span className="rounded-full bg-paper-2 px-3 py-1 text-[12px] font-extrabold">{f.name}</span>
        {post.isSample && <span className="text-[12px] text-muted">· esempio scritto a mano</span>}
      </header>
      <ReelPlayer post={post} onVoice={onVoice} voiceBusy={voiceBusy} />
      <details className="mt-3">
        <summary className="cursor-pointer text-[14px] font-semibold">Didascalia</summary>
        <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-2">{post.caption}</p>
      </details>
      <button className="btn btn-ghost mt-3" onClick={async () => { await navigator.clipboard.writeText(post.caption); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
        {copied ? "Copiato" : "Copia la didascalia"}
      </button>
    </article>
  );
}

function CarouselCard({ post }: { post: SocialPost }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slides = slidesFor(post);
  const f = formatById(post.format);

  async function pngs() {
    setBusy("png"); setError(null);
    try {
      const urls = await renderAll(refs.current);
      for (let i = 0; i < urls.length; i++) {
        download(urls[i], `${post.id}-${String(i + 1).padStart(2, "0")}.png`);
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Esportazione non riuscita"); }
    setBusy(null);
  }

  async function pdf() {
    setBusy("pdf"); setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const url of await renderAll(refs.current)) {
        const img = await doc.embedPng(url);
        doc.addPage([W, H]).drawImage(img, { x: 0, y: 0, width: W, height: H });
      }
      const bytes = await doc.save();
      const blobUrl = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      download(blobUrl, `${post.id}.pdf`);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch (e) { setError(e instanceof Error ? e.message : "Esportazione non riuscita"); }
    setBusy(null);
  }

  async function copy() {
    await navigator.clipboard.writeText(post.caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article className="min-w-0 rounded-[22px] border border-line bg-card p-5 md:p-6">
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-ink px-3 py-1 text-[12px] font-extrabold text-paper">{post.platform === "linkedin" ? "LinkedIn" : "Instagram"}</span>
        <span className="rounded-full bg-paper-2 px-3 py-1 text-[12px] font-extrabold">{f.name}</span>
        <span className="text-[12px] text-muted">{slides.length} slide</span>
        {post.isSample && <span className="text-[12px] text-muted">· esempio scritto a mano</span>}
      </header>

      <div className="-mx-5 overflow-x-auto px-5 pb-3 md:-mx-6 md:px-6">
        <ol className="flex gap-3">
          {slides.map((s, i) => (
            <li key={i} className="shrink-0 overflow-hidden rounded-xl ring-1 ring-line" style={{ width: W * SCALE, height: H * SCALE }}>
              <div style={{ transform: `scale(${SCALE})`, transformOrigin: "top left", width: W, height: H }}>
                <div ref={(el) => { refs.current[i] = el; }} style={{ width: W, height: H }}>{s}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-[14px] font-semibold">{post.platform === "linkedin" ? "Testo del post" : "Didascalia"}</summary>
        <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-2">{post.caption}</p>
      </details>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className="btn btn-primary" onClick={post.platform === "linkedin" ? pdf : pngs} disabled={busy !== null}>
          {busy ? "Preparo i file…" : post.platform === "linkedin" ? "Scarica il PDF per LinkedIn" : `Scarica ${slides.length} PNG`}
        </button>
        <button className="btn btn-ghost" onClick={post.platform === "linkedin" ? pngs : pdf} disabled={busy !== null}>
          {post.platform === "linkedin" ? "Solo le immagini" : "PDF"}
        </button>
        <button className="btn btn-ghost" onClick={copy}>{copied ? "Copiato" : "Copia il testo"}</button>
        {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
      </div>
      {formatById(post.format).aiImages && (
        <p className="mt-3 rounded-xl bg-[#efecff] px-4 py-2.5 text-[13px]"><strong>Foto generate con l&apos;AI:</strong> se lo pubblicate a mano, attivate l&apos;etichetta IA (Impostazioni avanzate → «Etichetta IA»). Il pubblicatore automatico la mette da solo.</p>
      )}
    </article>
  );
}
