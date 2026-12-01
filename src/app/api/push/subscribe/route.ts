import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase-server";
import { forbidden, isAdmin, sameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sub = await req.json().catch(() => ({}));
  const { endpoint, keys } = sub;

  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1000 || typeof keys?.p256dh !== "string" || typeof keys?.auth !== "string") {
    return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  }

  await db().from("push_subscriptions").upsert(
    { endpoint, p256dh: keys.p256dh, auth: keys.auth },
    { onConflict: "endpoint" }
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { endpoint } = await req.json().catch(() => ({}));
  if (typeof endpoint !== "string") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  await db().from("push_subscriptions").delete().eq("endpoint", endpoint);

  return NextResponse.json({ success: true });
}
