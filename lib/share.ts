/** Sharing helpers used by the public pages (12 Dec 2026). Client-safe: no secrets. */

/** Evenings offered when people say which one suits them (the founders fix the real ones in Studio → Sessioni). */
export const SESSION_DAYS_CHOICES = ["Martedì", "Mercoledì", "Giovedì", "Una vale l'altra"] as const;

const SITE = "https://www.englishtalks.it";

/** wa.me link to the club's WhatsApp, if NEXT_PUBLIC_WHATSAPP_NUMBER is set (digits with country code, e.g. 393331234567). */
export function whatsappUrl(text: string): string | null {
  const n = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return n.length >= 8 ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}

/** WhatsApp share sheet with a ready message and a link tagged ?da=amico. */
export function inviteFriendUrl(): string {
  const text = `Ho trovato un club dove una sera a settimana si parla inglese online, in piccoli gruppi di italiani dello stesso livello. La prima serata è gratis, e se vieni anche tu la prossima è gratis per tutti e due. Fai il test di 3 minuti: ${SITE}/?da=amico`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
