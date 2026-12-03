import { NextResponse } from "next/server";
import { MEMBER_COOKIE, memberCookieMaxAge, readMemberToken } from "@/lib/memberSession";

// The access link: checks the token, leaves the member cookie, opens the area.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("t") ?? "";
  const id = await readMemberToken(token);
  const res = NextResponse.redirect(new URL(id ? "/area" : "/area?scaduto=1", url));
  if (id) res.cookies.set(MEMBER_COOKIE, token, { httpOnly: true, secure: url.protocol === "https:", sameSite: "lax", path: "/", maxAge: memberCookieMaxAge });
  return res;
}
