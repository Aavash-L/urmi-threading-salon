"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, CalendarDays, MapPin } from "lucide-react";
import { BUSINESS } from "@/lib/constants";
import { useReducedMotion } from "framer-motion";

export default function FloatingCallButton() {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex gap-2 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 bg-white/85 backdrop-blur-md border-t border-lavender-100"
      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, duration: 0.4 }}
    >
      <a
        href={`tel:${BUSINESS.phoneRaw}`}
        aria-label={`Call Urmi Threading Salon at ${BUSINESS.phone}`}
        className="flex-1 flex items-center justify-center gap-1.5 border-2 border-brand-purple text-brand-purple font-semibold py-3.5 rounded-full text-sm active:scale-95 transition-transform"
      >
        <Phone size={16} />
        Call
      </a>
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(BUSINESS.address.full)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get directions to Urmi Threading Salon"
        className="flex-1 flex items-center justify-center gap-1.5 border-2 border-brand-purple text-brand-purple font-semibold py-3.5 rounded-full text-sm active:scale-95 transition-transform"
      >
        <MapPin size={16} />
        Directions
      </a>
      <Link
        href="/book"
        className="flex-1 flex items-center justify-center gap-1.5 bg-brand-gradient text-white font-semibold py-3.5 rounded-full shadow-lg text-sm active:scale-95 transition-transform shine"
      >
        <CalendarDays size={16} />
        Book
      </Link>
    </motion.div>
  );
}
