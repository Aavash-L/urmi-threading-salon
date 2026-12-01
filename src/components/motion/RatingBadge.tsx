"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import { BUSINESS, RATING_LABEL } from "@/lib/constants";

/** Google rating: stars fill in one by one and the review count counts up. */
export default function RatingBadge() {
  const ref = useRef<HTMLAnchorElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const target: number = BUSINESS.reviewCount;
  const [n, setN] = useState<number>(target);

  useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now(), dur = 1600;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setN(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target]);

  return (
    <a
      ref={ref}
      href={BUSINESS.reviewsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 rounded-full border border-lavender-100 bg-white/80 py-2 pl-2 pr-4 shadow-sm transition-shadow hover:shadow-md"
      aria-label={`Rated ${RATING_LABEL} out of 5 from ${target}+ Google reviews`}
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
      </span>
      <span className="flex flex-col leading-tight" aria-hidden="true">
        <span className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.span
              key={i}
              initial={reduce ? false : { scale: 0, rotate: -40, opacity: 0 }}
              animate={inView ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
              transition={{ delay: 0.15 + i * 0.09, type: "spring", stiffness: 420, damping: 16 }}
            >
              <Star size={13} className="fill-amber-400 text-amber-400" />
            </motion.span>
          ))}
          <span className="ml-1.5 text-sm font-semibold text-charcoal">{RATING_LABEL}</span>
        </span>
        <span className="text-xs text-gray-600 tabular-nums">
          <strong className="text-charcoal">{n}+</strong> Google reviews <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
        </span>
      </span>
    </a>
  );
}
