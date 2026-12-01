import { NextResponse, type NextRequest } from "next/server";
import { authEnabled, SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// The public site (/) and its public endpoints stay open; the Studio and every
// other API route need a valid session.
const PUBLIC_API = ["/api/leads", "/api/auth/login"];
// The participant's speaking practice, from the public weekly page.
const PUBLIC_API_PATTERNS = [/^\/api\/weeks\/[a-z0-9-]+\/speak$/];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_API.some((p) => pathname === p) || PUBLIC_API_PATTERNS.some((r) => r.test(pathname))) return NextResponse.next();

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

export const config = { matcher: ["/studio/:path*", "/api/:path*"] };
