import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, forbidden, sameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, "", { maxAge: 0, path: "/" });
  res.cookies.set("admin_auth", "", { maxAge: 0, path: "/" });
  return res;
}
