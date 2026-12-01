"use client";

import { motion, useReducedMotion } from "framer-motion";

/** A single cotton thread that draws itself across the hero in a brow-arch curve,
 *  with a small bead travelling along it. Decorative only. */
const PATH =
  "M -40 360 C 160 300, 260 120, 520 150 C 760 178, 860 330, 1100 260 C 1260 214, 1360 120, 1500 140";

export default function ThreadLine({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="thread-grad" x1="0" x2="1">
          <stop offset="0%" stopColor="#B83A6B" stopOpacity="0" />
          <stop offset="18%" stopColor="#B83A6B" stopOpacity=".55" />
          <stop offset="82%" stopColor="#7E3A6C" stopOpacity=".55" />
          <stop offset="100%" stopColor="#7E3A6C" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* faint twin strand, like a twisted thread */}
      <motion.path
        d={PATH}
        fill="none"
        stroke="url(#thread-grad)"
        strokeWidth={1}
        strokeOpacity={0.45}
        transform="translate(0 6)"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.6, ease: [0.65, 0, 0.35, 1], delay: 0.35 }}
      />
      <motion.path
        d={PATH}
        fill="none"
        stroke="url(#thread-grad)"
        strokeWidth={1.6}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
      />
      {!reduce && (
        <circle r="4" fill="#B83A6B" className="thread-bead">
          <animateMotion dur="9s" begin="2.4s" repeatCount="indefinite" path={PATH} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
        </circle>
      )}
    </svg>
  );
}
