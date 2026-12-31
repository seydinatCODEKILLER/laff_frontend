"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BrandMark } from "@/components/layout/brand";

const NAVY = "#0f1b2d";

export function DeliveryScene() {
  const reduce = useReducedMotion();
  const loop = (duration: number) => ({ duration, repeat: Infinity, ease: "linear" as const });

  return (
    <svg viewBox="0 0 600 500" aria-hidden="true" className="size-full">
      <circle cx="310" cy="240" r="180" fill="var(--brand)" />

      {/* Ville */}
      <path
        d="M40 425V300H95V350H140V270H190V425ZM420 425V310H465V255H520V340H565V425Z"
        fill={NAVY}
        opacity="0.12"
      />

      {/* Boutique de départ */}
      <rect
        x="40"
        y="335"
        width="110"
        height="90"
        rx="6"
        fill="#fff"
        stroke={NAVY}
        strokeWidth="3"
      />
      <path d="M32 335L48 305H142L158 335Z" fill={NAVY} />
      <rect x="60" y="365" width="32" height="60" rx="4" fill={NAVY} />
      <rect x="103" y="365" width="32" height="28" rx="4" fill="var(--brand)" />

      {/* Trajet avec deux adresses */}
      <path
        d="M96 290C140 90 300 60 390 110S500 150 540 230"
        fill="none"
        stroke={NAVY}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="1 13"
      />
      {[
        [390, 110],
        [540, 230],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0C-6-12-22-22-22-40a22 22 0 1 1 44 0C22-22 6-12 0 0Z" fill={NAVY} />
          <circle cy="-40" r="8" fill="var(--brand)" />
        </g>
      ))}

      {/* Route qui défile */}
      <rect x="10" y="425" width="580" height="48" rx="24" fill={NAVY} />
      <motion.path
        d="M40 449H560"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="28 24"
        animate={reduce ? undefined : { strokeDashoffset: [0, 52] }}
        transition={loop(0.5)}
      />

      {/* Moto et livreur */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 0.6, repeat: Infinity }}
      >
        <path
          d="M208 370Q232 335 290 345L305 385H345L372 320H390L408 385L386 390L374 362L355 405H265Q255 372 208 370Z"
          fill={NAVY}
          stroke="#fff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Coffre LAFF */}
        <rect
          x="182"
          y="265"
          width="92"
          height="84"
          rx="14"
          fill="#fff"
          stroke={NAVY}
          strokeWidth="4"
        />
        {/* La taille est fixée par ce <svg> : BrandMark ne peut plus déborder */}
        <svg x="206" y="285" width="44" height="44">
          <BrandMark className="size-full" />
        </svg>
        {/* Livreur */}
        <g fill="none" stroke={NAVY} strokeLinecap="round" strokeLinejoin="round">
          <path d="M295 338L346 345L348 388" strokeWidth="22" />
          <path d="M294 332L320 272" strokeWidth="38" />
          <path d="M320 288L342 318L376 316" strokeWidth="14" />
          <path d="M384 326L374 304" strokeWidth="7" />
        </g>
        <circle cx="332" cy="237" r="28" fill="#fff" stroke={NAVY} strokeWidth="5" />
        <path d="M336 228H360V244H340Z" fill={NAVY} />

        {[230, 392].map((x) => (
          <g key={x}>
            <circle cx={x} cy="400" r="30" fill={NAVY} stroke="#fff" strokeWidth="4" />
            <motion.g animate={reduce ? undefined : { rotate: 360 }} transition={loop(0.8)}>
              <circle cx={x} cy="400" r="13" fill="#fff" />
              <path d={`M${x - 13} 400H${x + 13}M${x} 387V413`} stroke={NAVY} strokeWidth="3" />
            </motion.g>
          </g>
        ))}
      </motion.g>

      {/* La promesse de LAFF */}
      <g transform="translate(150 70)">
        <rect width="170" height="48" rx="24" fill="#fff" stroke={NAVY} strokeWidth="3" />
        <text x="85" y="30" textAnchor="middle" fontSize="17" fontWeight="700" fill={NAVY}>
          2 colis, 1 trajet
        </text>
      </g>
    </svg>
  );
}