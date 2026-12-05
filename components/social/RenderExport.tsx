"use client";
import { useEffect, useRef } from "react";
import { toJpeg } from "html-to-image";
import type { SocialPost } from "@/lib/social/types";
import { isReel } from "@/lib/social/formats";
import { H, W, slidesFor } from "./Slides";
import { ReelPlayer } from "./ReelPlayer";

// The autopilot's renderer: the same slides and reel the Studio shows, at full size, with two
// functions the runner calls from a headless browser. window.__etReady says when they exist.

declare global {
  interface Window {
    __etReady?: boolean;
    __etExport?: () => Promise<{ jpegs: string[]; pdf: string }>;
    __etRecord?: () => Promise<{ base64: string; mime: string }>;
  }
}

const toBase64 = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

export function RenderExport({ post }: { post: SocialPost }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const reel = isReel(post.format);

  useEffect(() => {
    if (reel) return;
    window.__etExport = async () => {
      await document.fonts.ready;
      const jpegs: string[] = [];
      for (const node of refs.current) if (node) jpegs.push(await toJpeg(node, { width: W, height: H, pixelRatio: 1, quality: 0.92, cacheBust: true, backgroundColor: "#ffffff" }));
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const url of jpegs) {
        const img = await doc.embedJpg(url);
        doc.addPage([W, H]).drawImage(img, { x: 0, y: 0, width: W, height: H });
      }
      return { jpegs: jpegs.map((u) => u.split(",")[1]), pdf: toBase64(await doc.save()) };
    };
    document.fonts.ready.then(() => { window.__etReady = true; });
  }, [reel]);

  if (reel) {
    return (
      <main style={{ padding: 0 }}>
        <ReelPlayer
          post={post}
          onRecorderReady={(record) => {
            window.__etRecord = async () => {
              const blob = await record();
              return { base64: toBase64(await blob.arrayBuffer()), mime: blob.type };
            };
            window.__etReady = true;
          }}
        />
      </main>
    );
  }
  return (
    <main style={{ display: "flex", flexDirection: "column", gap: 24, padding: 0 }}>
      {slidesFor(post).map((s, i) => (
        <div key={i} ref={(el) => { refs.current[i] = el; }} style={{ width: W, height: H, flex: "none" }}>{s}</div>
      ))}
    </main>
  );
}
