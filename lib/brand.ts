import type { Area } from "./types";

// Raw brand values for places CSS variables can't reach (canvas video, PNG export).
export const BRAND = {
  warmWhite: "#F8F7F1",
  deepGreen: "#183C36",
  lime: "#B9ED72",
  coral: "#FF806D",
  lilac: "#E4DFFF",
  muted: "#56665F",
} as const;

export const AREA_HEX: Record<Area, string> = {
  design: BRAND.lime,
  work: BRAND.lilac,
  culture: BRAND.coral,
  innovation: BRAND.deepGreen,
};

/** The lime comma, as an SVG path in a 60×90 box. */
export const COMMA_PATH = "M30 2C46 2 58 14 58 32C58 58 40 80 10 88L6 80C22 72 30 62 32 52C14 52 2 42 2 28C2 13 14 2 30 2Z";
