import { NextResponse, type NextRequest } from "next/server";
import { authEnabled, SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// The public site (/) and its public endpoints stay open; the Studio and every
// other API route need a valid session.
const PUBLIC_API = ["/api/leads", "/api/auth/login", "/api/book", "/api/track"];
// The member area has its own access (signed link + cookie, checked in each route).
const PUBLIC_PREFIX = ["/api/area/"];

/** The scheduled runner (GitHub Actions) signs in with AUTOMATION_TOKEN, only on its own routes. */
const AUTOMATION_PREFIX = ["/api/automation/", "/render/"];
function automationOk(req: NextRequest) {
  const expected = process.env.AUTOMATION_TOKEN?.trim() ?? "";
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (expected.length < 24 || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/**
 * Vercel Cron calls /api/cron/* with "Authorization: Bearer <CRON_SECRET>" when CRON_SECRET is set.
 * Without CRON_SECRET only Vercel's cron user agent is accepted: the route only publishes approved
 * posts whose time has come (or comes within 30 minutes), so an extra call can at most publish them a little early.
 */
function cronOk(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (secret) return given === secret;
  const token = process.env.AUTOMATION_TOKEN?.trim() ?? "";
  if (token.length >= 24 && given === token) return true;
  return (req.headers.get("user-agent") ?? "").startsWith("vercel-cron/");
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (AUTOMATION_PREFIX.some((p) => pathname.startsWith(p)) && automationOk(req)) return NextResponse.next();
  if (pathname.startsWith("/api/cron/") && cronOk(req)) return NextResponse.next();
  if (PUBLIC_API.some((p) => pathname === p) || PUBLIC_PREFIX.some((p) => pathname.startsWith(p))) return NextResponse.next();

  if (!authEnabled()) {
    // Local development without a password: open. In production: closed until configured.
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return pathname.startsWith("/api/")
      ? NextResponse.json({ error: "Studio non configurato: manca STUDIO_PASSWORD." }, { status: 503 })
      : NextResponse.redirect(new URL("/login?config=1", req.url));
  }

  if (await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Accesso richiesto." }, { status: 401 });
  const url = new URL("/login", req.url);
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/studio/:path*", "/api/:path*", "/render/:path*"] };
