import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { Tint } from "@/data/sessions";

const EXT = ["webp", "jpg", "jpeg", "png"];
const TINT_BG: Record<Tint, string> = { lime: "bg-[#eefadd]", lilac: "bg-[#efecff]", coral: "bg-[#ffe9e4]" };
const TINT_COMMA: Record<Tint, string> = { lime: "/brand/comma-lime.png", lilac: "/brand/comma-green.png", coral: "/brand/comma-coral.png" };

/** Finds /public/photos/<slug>.<ext> at build time. */
function findPhoto(slug: string): string | null {
  for (const ext of EXT) {
    if (fs.existsSync(path.join(process.cwd(), "public", "photos", `${slug}.${ext}`))) return `/photos/${slug}.${ext}`;
  }
  return null;
}

/**
 * A photo slot. Shows the photo once it exists in /public/photos; until then, a
 * tinted brand panel with a comma, so the layout already reads as finished.
 */
export function Photo({ slug, alt, tint, className = "", sizes = "(min-width: 768px) 33vw, 100vw", priority = false, position = "50% 28%" }: {
  slug: string; alt: string; tint: Tint; className?: string; sizes?: string; priority?: boolean; position?: string;
}) {
  const src = findPhoto(slug);
  return (
    <div className={`relative overflow-hidden ${TINT_BG[tint]} ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" style={{ objectPosition: position }} />
      ) : (
        <Image src={TINT_COMMA[tint]} alt="" width={500} height={670} aria-hidden
          className="absolute left-1/2 top-1/2 h-auto w-[28%] -translate-x-1/2 -translate-y-1/2 opacity-90" />
      )}
    </div>
  );
}
