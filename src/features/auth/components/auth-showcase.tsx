"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/config/routes";

const MERGE = { x: 310, y: 330 };
const FEEDERS = [
  { id: "a", start: { x: 80, y: 120 }, d: "M80 120 C 200 120, 210 330, 310 330" },
  { id: "b", start: { x: 60, y: 330 }, d: "M60 330 C 160 330, 220 330, 310 330" },
  { id: "c", start: { x: 100, y: 540 }, d: "M100 540 C 210 540, 210 330, 310 330" },
] as const;
const TRUNK = "M310 330 C 400 330, 430 250, 520 250";
const CYCLE = 6.5;

/** Colis posé au départ d'un affluent : boîte claire avec ruban jaune */
function Parcel({
  x,
  y,
  delay,
  animate,
}: {
  x: number;
  y: number;
  delay: number;
  animate: boolean;
}) {
  return (
    <motion.g
      initial={animate ? { opacity: 0, scale: 0.6 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 18 }}
      style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}
    >
      <rect x={x - 22} y={y - 22} width="44" height="44" rx="10" fill="#f3f5f6" />
      <rect x={x - 4} y={y - 22} width="8" height="44" fill="#ffc400" />
    </motion.g>
  );
}

function Rider({
  path,
  size,
  delay,
  duration,
}: {
  path: string;
  size: number;
  delay: number;
  duration: number;
}) {
  return (
    <motion.circle
      r={size}
      fill="#ffc400"
      style={{ offsetPath: `path("${path}")`, offsetRotate: "0deg" }}
      initial={{ offsetDistance: "0%", opacity: 0 }}
      animate={{ offsetDistance: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
      transition={{
        offsetDistance: {
          delay,
          duration,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: CYCLE - duration,
        },
        opacity: {
          delay,
          duration,
          times: [0, 0.1, 0.9, 1],
          repeat: Infinity,
          repeatDelay: CYCLE - duration,
        },
      }}
    />
  );
}

export function AuthShowcase({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const animate = !reduce;

  return (
    <aside
      className={`relative flex-col justify-between overflow-hidden bg-[#0f1b2d] p-10 text-white xl:p-14 ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_72px,rgba(255,255,255,0.035)_72px_73px)]"
      />

      <Link href={ROUTES.home} aria-label="LAFF, accueil" className="relative w-fit rounded-lg">
        <Brand />
      </Link>

      <svg
        viewBox="20 90 560 490"
        aria-hidden="true"
        className="relative mx-auto my-6 block max-h-[62svh] w-full max-w-2xl"
      >
        {FEEDERS.map((f, i) => (
          <motion.path
            key={f.id}
            d={f.d}
            fill="none"
            stroke="#3b5a8a"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={animate ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.25 + i * 0.18, duration: 0.9, ease: "easeOut" }}
          />
        ))}
        <motion.path
          d={TRUNK}
          fill="none"
          stroke="#ffc400"
          strokeWidth="6"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.1, duration: 0.8, ease: "easeOut" }}
        />

        {FEEDERS.map((f, i) => (
          <Parcel
            key={f.id}
            x={f.start.x}
            y={f.start.y}
            delay={0.05 + i * 0.18}
            animate={animate}
          />
        ))}

        <circle cx={MERGE.x} cy={MERGE.y} r="9" fill="#0f1b2d" stroke="#ffc400" strokeWidth="4" />

        {/* destination */}
        {animate && (
          <motion.circle
            cx="520"
            cy="250"
            r="14"
            fill="none"
            stroke="#ffc400"
            strokeWidth="2"
            animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: "520px 250px", transformBox: "view-box" }}
          />
        )}
        <circle cx="520" cy="250" r="14" fill="#f3f5f6" stroke="#ffc400" strokeWidth="5" />

        <g>
          <rect x="340" y="346" width="168" height="34" rx="17" fill="#17294a" stroke="#3b5a8a" />
          <text
            x="424"
            y="368"
            textAnchor="middle"
            fill="#f3f5f6"
            fontSize="15"
            fontWeight="600"
            style={{ fontFamily: "var(--font-body), sans-serif" }}
          >
            3 colis, 1 livreur
          </text>
        </g>

        {animate &&
          FEEDERS.map((f, i) => (
            <Rider key={f.id} path={f.d} size={6} delay={1.9 + i * 0.35} duration={2.2} />
          ))}
        {animate && <Rider path={TRUNK} size={9} delay={1.9 + 0.7 + 2.2} duration={1.6} />}
      </svg>

      <p className="relative max-w-md font-heading text-3xl leading-[1.05] font-bold tracking-tight text-balance font-stretch-94% xl:text-4xl">
        Livrer mieux, ensemble et à moindre coût.
      </p>
    </aside>
  );
}
