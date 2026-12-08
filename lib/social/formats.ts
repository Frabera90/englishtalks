import type { FormatId, Platform } from "./types";

// The format library. Each one has a mechanic, a colour, and the platforms it suits.
// The weekly plan rotates them so the feed never repeats itself.

export type FormatInfo = {
  id: FormatId;
  name: string;
  tint: "lime" | "lilac" | "coral";
  mechanic: string; // it, shown in the Studio
  platforms: Platform[];
  kind?: "carousel" | "reel";
  /** Added by hand only: the weekly plan never picks it. */
  manual?: boolean;
  /** Uses photorealistic AI-generated images: published with Instagram's AI label (required since 2 Dec 2026). */
  aiImages?: boolean;
};

export const FORMATS: FormatInfo[] = [
  { id: "momento", name: "Il momento", tint: "lime", platforms: ["instagram", "linkedin"],
    mechanic: "Una situazione (lavoro, viaggio, vita all'estero) e tre risposte: sicura, naturale, da madrelingua." },
  { id: "cosa-intendono", name: "Cosa intendono davvero", tint: "lilac", platforms: ["instagram", "linkedin"],
    mechanic: "Frasi che senti in inglese, decodificate: cosa dicono e cosa vogliono dire." },
  { id: "prima-dopo", name: "Prima e dopo", tint: "coral", platforms: ["linkedin", "instagram"],
    mechanic: "Un messaggio scritto da un italiano, riscritto da un madrelingua, con le modifiche spiegate." },
  { id: "come-suoni", name: "Come suoni", tint: "coral", platforms: ["instagram"],
    mechanic: "Un errore tipico e cosa capisce davvero chi ti ascolta." },
  { id: "termometro", name: "Il termometro", tint: "lime", platforms: ["instagram", "linkedin"],
    mechanic: "Sei frasi per la stessa mossa, dalla più informale alla più formale." },
  { id: "rispondi-tu", name: "Rispondi tu", tint: "lilac", platforms: ["instagram", "linkedin"],
    mechanic: "Una situazione, tre opzioni: si risponde nei commenti, la soluzione è nell'ultima slide." },
  { id: "parola-trappola", name: "Parola trappola", tint: "lime", platforms: ["instagram"],
    mechanic: "Un falso amico: cosa sembra, cosa vuol dire, cosa usare invece." },
  { id: "trenta-secondi", name: "30 secondi per…", tint: "lilac", platforms: ["instagram", "linkedin"],
    mechanic: "Il copione pronto da dire in un momento preciso, con le frasi da rubare." },
  { id: "ripeti-con-me", name: "Ripeti con me", tint: "lime", platforms: ["instagram"], kind: "reel",
    mechanic: "Reel: una voce madrelingua dice 4–5 frasi per un momento preciso, le parole si colorano mentre le dice, poi tocca a te ripeterle." },
  { id: "pronuncia-trappola", name: "Pronuncia trappola", tint: "coral", platforms: ["instagram"], kind: "reel",
    mechanic: "Reel: una parola che pronunciamo male, sillaba per sillaba, poi dentro una frase." },
  { id: "ti-suona-familiare", name: "Ti suona familiare?", tint: "lilac", platforms: ["instagram"], manual: true, aiImages: true,
    mechanic: "Un selfie e una frase in prima persona in cui chi guarda si riconosce. Non è una testimonianza: niente nomi, niente «sono iscritto»." },
];

export const isReel = (id: FormatId) => FORMATS.find((f) => f.id === id)?.kind === "reel";

export const formatById = (id: FormatId) => FORMATS.find((f) => f.id === id)!;

export const TINT_HEX = { lime: "#B9ED72", lilac: "#E4DFFF", coral: "#FF806D" } as const;
