import type { Area } from "@/lib/types";

// Sessions shown on the landing page. These are EXAMPLE sessions while the pilot
// calendar is being set: dates are not fixed yet and the page says so.
export interface PublicSession {
  id: string;
  format: Area;
  title: string;
  description: string;
  level: string;
  minutes: number;
  maxSeats: number;
  priceEur: number;
  when?: string; // human-readable date once confirmed
}

export const SESSIONS: PublicSession[] = [
  {
    id: "s-feedback",
    format: "work",
    title: "The art of giving feedback",
    description: "Come dare (e ricevere) feedback in modo chiaro, costruttivo e naturale, nel lavoro e oltre.",
    level: "B1–B2",
    minutes: 60,
    maxSeats: 5,
    priceEur: 10,
  },
  {
    id: "s-tell-me",
    format: "interview",
    title: "“Tell me about yourself”",
    description: "La domanda con cui inizia ogni colloquio. Costruiamo la tua risposta e la proviamo dal vivo.",
    level: "B1–B2",
    minutes: 60,
    maxSeats: 5,
    priceEur: 10,
  },
  {
    id: "s-nostalgia",
    format: "culture",
    title: "Why do we love nostalgia?",
    description: "Dai film alla musica, ai brand: perché il passato ci attrae così tanto, anche oggi?",
    level: "B1–B2",
    minutes: 60,
    maxSeats: 5,
    priceEur: 10,
  },
];
