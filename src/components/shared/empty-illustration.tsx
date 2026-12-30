"use client";

import { motion, useReducedMotion } from "framer-motion";

export function EmptyIllustration({ children }: { children?: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="relative h-35 w-60">
      {/* Décor : terrain, itinéraire et colis */}
      <svg viewBox="0 0 240 140" className="absolute inset-0 size-full">
        <path d="M120 58 L226 98 L120 138 L14 98 Z" fill="var(--secondary)" />
        <path
          d="M62 80 L174 120 M174 80 L62 120"
          stroke="var(--card)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M34 100 C55 118 80 92 98 104 S112 96 120 94"
          fill="none"
          stroke="var(--brand)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 9"
        />
        <ellipse cx="120" cy="94" rx="14" ry="5" fill="var(--foreground)" opacity="0.12" />

        {/* Colis */}
        <g stroke="var(--foreground)" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M160 90 L177 82 L194 90 L177 98 Z" fill="var(--card)" />
          <path d="M160 90 L177 98 V116 L160 108 Z" fill="var(--brand)" />
          <path d="M194 90 L177 98 V116 L194 108 Z" fill="var(--muted)" />
          <path d="M168 86 L185 94 V101" fill="none" />
        </g>
      </svg>

      {/* Repère qui se pose une fois, avec l'icône de la page */}
      <motion.div
        className="absolute inset-0"
        initial={reduceMotion ? false : { y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
      >
        <svg viewBox="0 0 240 140" className="absolute inset-0 size-full">
          <path
            d="M120 92 C112 78 90 66 90 40 a30 30 0 1 1 60 0 C150 66 128 78 120 92 Z"
            fill="var(--brand)"
          />
          <circle cx="120" cy="40" r="21" fill="var(--card)" />
        </svg>
        <span className="absolute top-10 left-1/2 flex -translate-x-1/2 -translate-y-1/2">
          {children ?? <span className="size-3 rounded-full bg-foreground" />}
        </span>
      </motion.div>
    </div>
  );
}