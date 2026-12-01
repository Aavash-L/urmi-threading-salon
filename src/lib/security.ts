import { NextRequest, NextResponse } from "next/server";

/* ─── HTML escaping for anything user-supplied that goes into an email ─── */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ─── Client IP (Vercel sets x-forwarded-for) ─── */
export function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/* ─── Rate limiting ───
 * In-memory sliding window per server instance. On Vercel each instance keeps its own
 * counts, so this stops casual abuse and bursts; for hard global limits use Vercel's
 * firewall rate-limit rules or Upstash Redis. */
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return { ok: true, retryAfter: 0 };
}

export function tooMany(retryAfter: number) {
  return NextResponse.json(
    { error: "Too many requests. Please wait a moment and try again, or call us." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

/* ─── CSRF: state-changing requests must come from our own pages ─── */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

/* ─── Admin session ───
 * The cookie holds "<expiry>.<HMAC signature>", never the password itself.
 * Signed with ADMIN_SESSION_SECRET (falls back to a key derived from ADMIN_PASSWORD,
 * so changing the password logs every device out). Uses Web Crypto so it runs in the proxy too. */
export const ADMIN_COOKIE = "admin_session";
const SESSION_TTL_S = 60 * 60 * 12; // 12 hours

const enc = new TextEncoder();
async function hmacKey() {
  const secret = process.env.ADMIN_SESSION_SECRET || `session:${process.env.ADMIN_PASSWORD ?? ""}`;
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export function timingSafeEqual(a: string, b: string): boolean {
  const ab = enc.encode(a), bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_S;
  const sig = toHex(await crypto.subtle.sign("HMAC", await hmacKey(), enc.encode(`admin.${exp}`)));
  return `${exp}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  const expected = toHex(await crypto.subtle.sign("HMAC", await hmacKey(), enc.encode(`admin.${exp}`)));
  return timingSafeEqual(sig, expected);
}

export async function isAdmin(req: NextRequest): Promise<boolean> {
  return verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_TTL_S,
};
