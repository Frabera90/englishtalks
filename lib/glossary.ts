import type { WeekPack } from "@/lib/types";
/** Words too basic to need a translation. */
const BASIC = new Set("a an the i you he she it we they me him her us them my your his its our their this that these those is am are was were be been being do does did have has had and or but so if to of in on at for with from by as not no yes oh ok okay".split(" "));

/** Every distinct word form (lowercase) of the texts a participant can tap: dialogue, questions, reading. */
export function packWords(pack: WeekPack) {
  const text = [...pack.episode.lines.map((l) => l.text), ...pack.questions, pack.reading?.title ?? "", pack.reading?.text ?? ""].join(" ");
  const set = new Set<string>();
  for (const m of text.matchAll(/[A-Za-z][A-Za-z'’-]*/g)) {
    const w = m[0].toLowerCase().replace(/’/g, "'").replace(/^-+|-+$/g, "");
    if (w.length > 1 && !BASIC.has(w)) set.add(w);
  }
  return [...set].sort();
}
