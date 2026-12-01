"use client";

import { useEffect, useState } from "react";
import { WEEKLY_HOURS } from "@/lib/constants";

type Status = { open: boolean; label: string };

const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
};

/** Computes open/closed from the salon's real hours in New Jersey time. */
function getStatus(now = new Date()): Status {
  const ny = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = ny.getDay();
  const mins = ny.getHours() * 60 + ny.getMinutes();
  const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const [open, close] = WEEKLY_HOURS[day];
  if (mins >= toMin(open) && mins < toMin(close)) return { open: true, label: `Open now · until ${fmt(close)}` };
  if (mins < toMin(open)) return { open: false, label: `Closed · opens ${fmt(open)}` };
  const next = WEEKLY_HOURS[(day + 1) % 7][0];
  return { open: false, label: `Closed · opens ${fmt(next)} tomorrow` };
}

export default function OpenStatus({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    setStatus(getStatus());
    const id = setInterval(() => setStatus(getStatus()), 60_000);
    return () => clearInterval(id);
  }, []);
  const label = status?.label ?? "Walk-ins welcome";
  const open = status?.open ?? true;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-live="polite">
      <span className="relative flex h-2.5 w-2.5">
        {open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${open ? "bg-emerald-500" : "bg-gray-400"}`} />
      </span>
      <span className={tone === "light" ? "text-white" : "text-charcoal"}>{label}</span>
    </span>
  );
}
