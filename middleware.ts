import { NextResponse, type NextRequest } from "next/server";
import { authEnabled, SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// The public site (/) and its public endpoints stay open; the Studio and every
// other API route need a valid session.
const PUBLIC_API = ["/api/leads", "/api/auth/login", "/api/book"];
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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (AUTOMATION_PREFIX.some((p) => pathname.startsWith(p)) && automationOk(req)) return NextResponse.next();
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
