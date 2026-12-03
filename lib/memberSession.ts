import "server-only";
import { cookies } from "next/headers";
import { getMember } from "@/lib/store";
import type { Member } from "@/lib/types";

// Member access without passwords: a signed link (sent by email or copied from the Studio) opens
// the member area and leaves a signed cookie. Tokens: "<memberId>.<expires>.<signature>".

export const MEMBER_COOKIE = "et_member";
const DAYS = 30;

function secret() {
  return `member:${(process.env.STUDIO_SECRET || process.env.STUDIO_PASSWORD || "dev-only").trim()}`;
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Buffer.from(sig).toString("base64url");
}

export async function memberToken(memberId: string, days = DAYS) {
  const expires = Date.now() + days * 864e5;
  return `${memberId}.${expires}.${await sign(`${memberId}.${expires}`)}`;
}

export async function readMemberToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  const j = token.lastIndexOf(".", i - 1);
  if (i < 0 || j < 0) return null;
  const id = token.slice(0, j), expires = token.slice(j + 1, i), sig = token.slice(i + 1);
  if (!id || Number(expires) < Date.now()) return null;
  const good = await sign(`${id}.${expires}`);
  if (good.length !== sig.length) return null;
  let diff = 0;
  for (let k = 0; k < good.length; k++) diff |= good.charCodeAt(k) ^ sig.charCodeAt(k);
  return diff === 0 ? id : null;
}

export const memberCookieMaxAge = DAYS * 86400;

/** The member signed in on this browser, if any (and still active). */
export async function currentMember(): Promise<Member | null> {
  const id = await readMemberToken((await cookies()).get(MEMBER_COOKIE)?.value);
  if (!id) return null;
  const m = await getMember(id).catch(() => undefined);
  return m && m.active ? m : null;
}

/** Week n of the member's path opens on the Monday of that week (week 1 is open from the start). */
export function openWeeks(m: Member, now = new Date()) {
  const start = new Date(`${m.startDate}T00:00:00`);
  const days = Math.floor((now.getTime() - start.getTime()) / 864e5);
  return Math.max(1, Math.min(8, Math.floor(days / 7) + 1));
}

export function weekOpensOn(m: Member, n: number) {
  const d = new Date(`${m.startDate}T12:00:00`);
  d.setDate(d.getDate() + (n - 1) * 7);
  return d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
}
