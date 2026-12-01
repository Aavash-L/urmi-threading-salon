"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Tag, Clock, MapPin, Phone, ArrowRight } from "lucide-react";
import { BUSINESS, WEEKLY_HOURS } from "@/lib/constants";
import { getBookingServiceByName } from "@/lib/services";
import OpenStatus from "@/components/motion/OpenStatus";

const price = (name: string) => getBookingServiceByName(name)?.price;
const PRICES = [
  { label: "Eyebrows", value: price("Eyebrow Threading") },
  { label: "Upper lip", value: price("Upper Lip") },
  { label: "Full face", value: price("Full Face") },
].filter((p) => p.value !== undefined);

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmt = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h >= 12 ? "pm" : "am"}`;
};
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(BUSINESS.address.full)}`;

/** Four big tap targets with what people open a salon site for: price, hours, directions, call. */
export default function QuickInfo() {
  const reduce = useReducedMotion();
  const [today, setToday] = useState(-1);
  useEffect(() => {
    const update = () => setToday(new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" })).getDay());
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  const tile = "group relative flex flex-col rounded-2xl border border-lavender-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-pink/40 hover:shadow-lg focus-visible:-translate-y-1";
  const icon = "mb-3 grid h-10 w-10 place-items-center rounded-xl bg-lavender-50 text-brand-pink transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6";
  const appear = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-40px" },
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] as const },
  });

  return (
    <section aria-label="Prices, hours, directions and phone" className="bg-blush-50 py-8 sm:py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:gap-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        <motion.div {...appear(0)} className="col-span-2 lg:col-span-1">
          <Link href="/pricing" className={tile + " h-full"}>
            <span className={icon}><Tag size={18} /></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Prices</span>
            <span className="mt-2 grid grid-cols-3 gap-2">
              {PRICES.map((p) => (
                <span key={p.label} className="flex flex-col">
                  <span className="font-serif text-2xl font-bold text-charcoal">${p.value}</span>
                  <span className="text-xs text-gray-500">{p.label}</span>
                </span>
              ))}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-pink">Full price list <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span>
          </Link>
        </motion.div>

        <motion.div {...appear(1)} className="col-span-2 lg:col-span-2">
          <div className={tile + " h-full hover:translate-y-0"}>
            <span className={icon}><Clock size={18} /></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Hours</span>
            <OpenStatus className="mt-1 text-sm font-semibold" />
            <ul className="mt-3 grid grid-cols-7 gap-1 text-center" aria-label="Weekly hours">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <li key={d} className={`rounded-lg px-0.5 py-1.5 text-[11px] leading-tight sm:text-xs ${d === today ? "bg-brand-gradient text-white shadow-sm" : "bg-lavender-50 text-gray-600"}`}>
                  <span className="block font-semibold">{DAYS[d]}</span>
                  <span className="block">{fmt(WEEKLY_HOURS[d][0])}</span>
                  <span className="block">{fmt(WEEKLY_HOURS[d][1])}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <motion.div {...appear(2)}>
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={tile + " h-full"}>
            <span className={icon}><MapPin size={18} /></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Directions</span>
            <span className="mt-1 text-sm font-semibold text-charcoal">{BUSINESS.address.street}</span>
            <span className="text-sm text-gray-600">{BUSINESS.address.city}, {BUSINESS.address.state}</span>
            <span className="mt-auto pt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-pink">Open in Maps <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span>
          </a>
        </motion.div>

        <motion.div {...appear(3)}>
          <a href={`tel:${BUSINESS.phoneRaw}`} className={tile + " h-full"} aria-label={`Call ${BUSINESS.phone}`}>
            <span className={icon + " group-hover:animate-[ring_.6s_ease-in-out]"}><Phone size={18} /></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Call us</span>
            <span className="mt-1 text-sm font-semibold text-charcoal whitespace-nowrap">{BUSINESS.phone}</span>
            <span className="text-sm text-gray-600">Walk-ins welcome</span>
            <span className="mt-auto pt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-pink">Tap to call <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
