import { NextResponse } from "next/server";
import { MEMBER_COOKIE } from "@/lib/memberSession";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/area", req.url), 303);
  res.cookies.delete(MEMBER_COOKIE);
  return res;
}
