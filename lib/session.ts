// Studio session: a signed, expiring token in an httpOnly cookie.
// Works in both the Edge middleware and Node route handlers (Web Crypto only).

export const SESSION_COOKIE = "et_studio";
const MAX_AGE_DAYS = 30;

function secret() {
  return (process.env.STUDIO_SECRET || process.env.STUDIO_PASSWORD || "").trim();
}

export function authEnabled() {
  return Boolean(process.env.STUDIO_PASSWORD);
}

async function hmac(value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken() {
  const expires = Date.now() + MAX_AGE_DAYS * 864e5;
  return { token: `${expires}.${await hmac(String(expires))}`, maxAge: MAX_AGE_DAYS * 86400 };
}

export async function verifySessionToken(token: string | undefined) {
  if (!token || !secret()) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  return safeEqual(sig, await hmac(expires));
}

export async function passwordMatches(input: string) {
  // Spaces or line breaks pasted by mistake into Vercel (or typed) don't count.
  const expected = process.env.STUDIO_PASSWORD?.trim();
  if (!expected) return false;
  input = input.trim();
  // Compare HMACs so timing doesn't leak the password length or content.
  return safeEqual(await hmac(`pw:${input}`), await hmac(`pw:${expected}`));
}
