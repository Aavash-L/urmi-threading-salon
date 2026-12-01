"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  centered = true,
  light = false,
}: SectionHeadingProps) {
  const shouldReduce = useReducedMotion();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: shouldReduce ? 0 : 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: shouldReduce ? 0 : 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-100px" }}
      className={`${centered ? "text-center" : ""} max-w-3xl ${centered ? "mx-auto" : ""}`}
    >
      {eyebrow && (
        <motion.p
          variants={item}
          className={`text-sm font-semibold uppercase tracking-widest mb-3 ${
            light ? "text-lavender-100" : "text-brand-purple"
          }`}
        >
          {eyebrow}
        </motion.p>
      )}
      <motion.h2
        variants={item}
        className={`font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4 ${
          light ? "text-white" : "text-charcoal"
        }`}
      >
        {title}
      </motion.h2>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 120 12"
        className={`h-3 w-28 mb-5 -mt-1 ${centered ? "mx-auto" : ""}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
      >
        <motion.path
          d="M2 8 C 30 1, 50 1, 60 6 S 95 11, 118 4"
          fill="none"
          stroke={light ? "#F7F0F1" : "#B83A6B"}
          strokeWidth="1.8"
          strokeLinecap="round"
          variants={{ hidden: { pathLength: shouldReduce ? 1 : 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 1.1, delay: 0.25, ease: [0.65, 0, 0.35, 1] } } }}
        />
      </motion.svg>
      {subtitle && (
        <motion.p
          variants={item}
          className={`text-lg leading-relaxed ${
            light ? "text-lavender-100" : "text-gray-600"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
