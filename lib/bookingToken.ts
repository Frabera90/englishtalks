import "server-only";

// The personal booking link sent after the level test: "<leadId>.<expires>.<signature>".
// It opens /prenota with the person's name, email and level already known (no form to fill again).

const DAYS = 90;

function secret() {
  return `book:${(process.env.STUDIO_SECRET || process.env.STUDIO_PASSWORD || "dev-only").trim()}`;
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Buffer.from(sig).toString("base64url");
}

export async function bookingToken(leadId: string, days = DAYS) {
  const expires = Date.now() + days * 864e5;
  return `${leadId}.${expires}.${await sign(`${leadId}.${expires}`)}`;
}

/** The lead id inside a valid, unexpired token, or null. */
export async function readBookingToken(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  const j = token.lastIndexOf(".", i - 1);
  if (i < 0 || j < 0) return null;
  const id = token.slice(0, j), expires = token.slice(j + 1, i), sig = token.slice(i + 1);
  if (!id || !(Number(expires) > Date.now())) return null;
  const good = await sign(`${id}.${expires}`);
  if (good.length !== sig.length) return null;
  let diff = 0;
  for (let k = 0; k < good.length; k++) diff |= good.charCodeAt(k) ^ sig.charCodeAt(k);
  return diff === 0 ? id : null;
}

export const bookingUrl = (site: string, token: string) => `${site}/prenota?t=${encodeURIComponent(token)}`;
