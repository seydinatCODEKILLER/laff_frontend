"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ROUTES_MAP = [
  {
    d: "M-10 56 C30 56 55 30 100 34 C140 38 140 66 180 64 C220 62 225 44 255 50 C285 56 300 70 330 66",
    stops: [[100, 34], [180, 64], [255, 50]],
    tilt: -12,
  },
  {
    d: "M-10 34 C40 34 60 62 110 60 C150 58 150 32 190 32 C225 32 230 66 265 62 C295 58 305 42 330 42",
    stops: [[110, 60], [190, 32], [265, 62]],
    tilt: 9,
  },
  {
    d: "M-10 70 C30 70 60 44 105 46 C145 48 150 68 190 62 C225 56 220 34 260 36 C295 38 305 56 330 54",
    stops: [[105, 46], [190, 62], [260, 36]],
    tilt: -6,
  },
];

/** Même boutique, même plan : la variante est déduite de l'identifiant */
function pickRoute(seed: string) {
  const sum = [...seed].reduce((total, char) => total + char.charCodeAt(0), 0);
  return ROUTES_MAP[sum % ROUTES_MAP.length];
}

interface RoutePatternProps {
  seed: string;
  stops: number;
  className?: string;
}

export function RoutePattern({ seed, stops, className }: RoutePatternProps) {
  const route = pickRoute(seed);

  return (
    <svg
      viewBox="0 0 320 96"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      {/* Rues */}
      <g
        transform={`rotate(${route.tilt} 160 48)`}
        stroke="var(--foreground)"
        strokeOpacity="0.07"
        fill="none"
      >
        <path d="M-40 18H360M-40 78H360" strokeWidth="7" />
        <path d="M45 -40V140M140 -40V140M228 -40V140M298 -40V140" strokeWidth="4" />
        <path d="M-40 48H360M92 -40V140M186 -40V140" strokeWidth="1" />
      </g>

      {/* Itinéraire */}
      <path
        d={route.d}
        fill="none"
        stroke="var(--brand)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 7"
      />

      {route.stops.slice(0, stops).map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="5"
          fill="var(--card)"
          stroke="var(--brand)"
          strokeWidth="3"
        />
      ))}

      {/* Livreur : animé par le survol de l'élément parent */}
      {stops > 0 && (
        <motion.g
          style={{ offsetPath: `path("${route.d}")`, offsetRotate: "0deg" }}
          variants={{
            rest: { offsetDistance: "12%" },
            active: { offsetDistance: "88%" },
          }}
          initial="rest"
          transition={{ duration: 1.4, ease: "easeInOut" }}
        >
          <circle r="10" fill="var(--brand)" opacity="0.3" />
          <circle r="5.5" fill="var(--brand)" stroke="var(--card)" strokeWidth="2" />
        </motion.g>
      )}
    </svg>
  );
}