import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, clientIp, createSessionToken, forbidden, rateLimit, sameOrigin, sessionCookieOptions, timingSafeEqual, tooMany } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  // 5 attempts per 15 minutes per IP slows password guessing to a crawl.
  const rl = rateLimit(`login:${clientIp(req)}`, 5, 15 * 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  const expected = process.env.ADMIN_PASSWORD ?? "";

  if (!expected || !timingSafeEqual(password, expected)) {
    await new Promise((r) => setTimeout(r, 400)); // uniform delay on failure
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, await createSessionToken(), sessionCookieOptions);
  res.cookies.set("admin_auth", "", { maxAge: 0, path: "/" }); // clear the old insecure cookie
  return res;
}
