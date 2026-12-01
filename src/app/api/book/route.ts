import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import webpush from "web-push";
import { z } from "zod";
import { db } from "@/lib/supabase-server";
import { bookingServices } from "@/lib/services";
import { clientIp, escapeHtml, forbidden, rateLimit, sameOrigin, tooMany } from "@/lib/security";

const resend = new Resend(process.env.RESEND_API_KEY);
const SERVICE_NAMES = new Set(bookingServices.map((s) => s.name));

// Every field is checked on the server too; the browser form can be bypassed.
const bookingSchema = z.object({
  name: z.string().trim().min(2).max(80).regex(/^[\p{L}\p{M}' .-]+$/u, "Please use letters only in your name"),
  phone: z.string().trim().regex(/^\(\d{3}\) \d{3}-\d{4}$/, "Enter your 10-digit phone number"),
  email: z.string().trim().toLowerCase().max(120).email("Enter a valid email address"),
  service: z.string().refine((v) => SERVICE_NAMES.has(v), "Please choose a service from the list"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/),
  notes: z.string().trim().max(500).optional().default(""),
  // Honeypot: hidden from people, bots tend to fill it in.
  website: z.string().max(0).optional().default(""),
});

function dateInRange(iso: string) {
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" }));
  today.setHours(0, 0, 0, 0);
  const max = new Date(today); max.setDate(max.getDate() + 90);
  return d >= today && d <= max;
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();

  const ip = clientIp(req);
  const burst = rateLimit(`book:min:${ip}`, 3, 60_000);
  const hourly = rateLimit(`book:hr:${ip}`, 6, 60 * 60_000);
  if (!burst.ok || !hourly.ok) return tooMany(Math.max(burst.retryAfter, hourly.retryAfter));

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    // Bots that filled the honeypot get a fake success so they don't adapt.
    const issue = parsed.error.issues[0];
    if (issue?.path[0] === "website") return NextResponse.json({ success: true });
    return NextResponse.json({ error: issue?.message && issue.message !== "Invalid input" ? issue.message : "Please check the form and try again." }, { status: 400 });
  }
  const body = parsed.data;
  if (!dateInRange(body.date)) {
    return NextResponse.json({ error: "Please pick a date within the next 90 days." }, { status: 400 });
  }
  // Only one booking per email per day, so a single address can't fill the calendar.
  const perEmail = rateLimit(`book:email:${body.email}`, 2, 24 * 60 * 60_000);
  if (!perEmail.ok) return tooMany(perEmail.retryAfter);

  const formattedDate = new Date(body.date + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const e = {
    name: escapeHtml(body.name), phone: escapeHtml(body.phone), email: escapeHtml(body.email),
    service: escapeHtml(body.service), time: escapeHtml(body.time), notes: escapeHtml(body.notes), date: escapeHtml(formattedDate),
  };

  // Check for double booking
  const { data: existing } = await db()
    .from("bookings")
    .select("id")
    .eq("date", body.date)
    .eq("time", body.time)
    .neq("status", "cancelled")
    .limit(1);

  if (existing && existing.length > 0) {
    return NextResponse.json(
      { error: "That time slot is already booked. Please choose another time." },
      { status: 409 }
    );
  }

  // Save to Supabase
  const { error: insertError } = await db().from("bookings").insert({
    name: body.name,
    phone: body.phone,
    email: body.email,
    service: body.service,
    date: body.date,
    time: body.time,
    notes: body.notes || null,
    status: "confirmed",
  });
  if (insertError) {
    return NextResponse.json({ error: "We couldn't save your booking. Please call us to book." }, { status: 500 });
  }

  // Send Telegram notification
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const msg = `New Booking!\n${body.name} - ${body.service}\n${formattedDate} at ${body.time}\nPhone: ${body.phone}${body.notes ? `\nNotes: ${body.notes}` : ""}`;
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ chat_id: tgChatId, text: msg }),
    }).catch(() => {});
  }

  // Send web push to all subscribed admin devices
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  if (vapidPublic && vapidPrivate) {
    webpush.setVapidDetails(
      "mailto:urmithreadingandbeautysalon@gmail.com",
      vapidPublic,
      vapidPrivate
    );
    const { data: subs } = await db().from("push_subscriptions").select("*");
    if (subs && subs.length > 0) {
      const payload = JSON.stringify({
        title: "New Appointment Booked!",
        body: `${body.name} — ${body.service} on ${formattedDate} at ${body.time}`,
        url: "/admin",
      });
      await Promise.allSettled(
        subs.map((s) =>
          webpush
            .sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { urgency: "high", TTL: 60 })
            .catch(async (err: { statusCode?: number; message?: string }) => {
                            if (err.statusCode === 410 || err.statusCode === 404) {
                await db().from("push_subscriptions").delete().eq("endpoint", s.endpoint);
              }
            })
        )
      );
    }
  }

  // Notify the salon
  await resend.emails.send({
    from: "Urmi Threading Salon <bookings@urmithreadingsalon.com>",
    to: "urmithreadingandbeautysalon@gmail.com",
    subject: `New Booking — ${body.service} on ${formattedDate}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
        <h2 style="color:#7E3A6C;">New Appointment Booked!</h2>
        <p style="color:#444;line-height:1.6;">You have a new confirmed booking for <strong>${e.service}</strong> on <strong>${e.date} at ${e.time}</strong>.</p>
        <div style="background:#F4EEF8;border-radius:12px;padding:16px;margin:20px 0;">
          <p style="margin:0 0 8px;font-weight:600;color:#1A1A1A;">Client Details</p>
          <p style="margin:0 0 4px;color:#444;font-size:13px;"><strong>Name:</strong> ${e.name}</p>
          <p style="margin:0 0 4px;color:#444;font-size:13px;"><strong>Phone:</strong> <a href="tel:${e.phone}" style="color:#7E3A6C;">${e.phone}</a></p>
          <p style="margin:0 0 4px;color:#444;font-size:13px;"><strong>Email:</strong> <a href="mailto:${e.email}" style="color:#7E3A6C;">${e.email}</a></p>
          ${body.notes ? `<p style="margin:8px 0 0;color:#666;font-size:13px;"><strong>Notes:</strong> ${e.notes}</p>` : ""}
        </div>
        <p style="font-size:13px;margin-top:16px;">
          <a href="https://www.urmithreadingsalon.com/admin" style="color:#7E3A6C;">View all bookings in the admin dashboard →</a>
        </p>
        <p style="color:#999;font-size:12px;margin-top:8px;">Sent from urmithreadingsalon.com booking form</p>
      </div>
    `,
  });

  // Send confirmation to the client
  await resend.emails.send({
    from: "Urmi Threading Salon <bookings@urmithreadingsalon.com>",
    to: body.email,
    subject: "Your appointment is confirmed!",
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
        <h2 style="color:#7E3A6C;">You're all set, ${e.name}!</h2>
        <p style="color:#444;line-height:1.6;">Your appointment for <strong>${e.service}</strong> on <strong>${e.date} at ${e.time}</strong> is confirmed.</p>
        <p style="color:#444;line-height:1.6;">We look forward to seeing you! If you need to cancel or reschedule, please call us.</p>
        <div style="background:#F4EEF8;border-radius:12px;padding:16px;margin:20px 0;">
          <p style="margin:0 0 6px;font-weight:600;color:#1A1A1A;">Urmi Threading Salon</p>
          <p style="margin:0;color:#666;font-size:13px;">150 Hinchman Ave, Wayne, NJ 07470</p>
          <p style="margin:4px 0 0;color:#666;font-size:13px;">(973) 653-9322</p>
        </div>
        <p style="color:#999;font-size:12px;">Questions? Just reply to this email or call us directly.</p>
      </div>
    `,
  });

  return NextResponse.json({ success: true }, { status: 200 });
}
