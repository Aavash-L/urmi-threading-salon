import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase-server";
import { clientIp, rateLimit, tooMany } from "@/lib/security";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
  const rl = rateLimit(`avail:${clientIp(req)}`, 60, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  const date = req.nextUrl.searchParams.get("date");
  if (!date || !DATE.test(date)) return NextResponse.json({ bookedSlots: [] });

  // Only booked times are returned, never names or contact details.
  const { data } = await db()
    .from("bookings")
    .select("time")
    .eq("date", date)
    .neq("status", "cancelled");

  const bookedSlots = (data ?? []).map((b: { time: string }) => b.time);
  return NextResponse.json({ bookedSlots }, { headers: { "Cache-Control": "no-store" } });
}
