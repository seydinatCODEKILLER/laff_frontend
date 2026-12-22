"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/config/routes";

const HORIZON = 520;
const GROUND = 650;

/** Immeubles du front de mer : [x, largeur, hauteur] */
const BUILDINGS: readonly (readonly [number, number, number])[] = [
  [-10, 46, 62],
  [40, 34, 46],
  [80, 34, 80],
  [120, 34, 120],
  [154, 34, 46],
  [192, 52, 46],
  [244, 34, 120],
  [282, 34, 54],
  [322, 34, 62],
  [362, 60, 46],
];

/** Fenêtres allumées : [x, y] */
const WINDOWS: readonly (readonly [number, number])[] = [
  [-3, 613],
  [-3, 629],
  [9, 613],
  [47, 629],
  [59, 629],
  [87, 579],
  [127, 571],
  [127, 587],
  [127, 619],
  [139, 539],
  [139, 619],
  [161, 629],
  [211, 613],
  [251, 603],
  [251, 619],
  [263, 539],
  [263, 571],
  [263, 603],
  [341, 629],
  [369, 613],
  [393, 629],
  [405, 629],
];
const TWINKLING = new Set([4, 8, 11, 12, 13, 17, 20]);

/** Livreur à scooter, de profil, tourné vers la droite. L'origine est le sol sous la roue arrière. */
function Scooter() {
  return (
    <g>
      {/* colis */}
      <rect x="-58" y="-64" width="34" height="30" rx="5" fill="#ffc400" />
      <rect x="-44" y="-64" width="6" height="30" fill="#0f1b2d" opacity="0.35" />
      {/* carrosserie */}
      <path d="M-30 -22 C -30 -36, -12 -38, 2 -34 L 22 -34 L 30 -20 Z" fill="#f3f5f6" />
      <path d="M26 -16 L 20 -52" stroke="#f3f5f6" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 -54 L 28 -54" stroke="#f3f5f6" strokeWidth="4" strokeLinecap="round" />
      {/* livreur */}
      <circle cx="-8" cy="-80" r="9" fill="#f3f5f6" />
      <path d="M-11 -38 L -9 -66" stroke="#f3f5f6" strokeWidth="11" strokeLinecap="round" />
      <path d="M-8 -62 L 18 -54" stroke="#f3f5f6" strokeWidth="4" strokeLinecap="round" />
      <path d="M-8 -40 L 12 -24" stroke="#f3f5f6" strokeWidth="6" strokeLinecap="round" />
      {/* roues */}
      <circle cx="-26" cy="-12" r="12" fill="#08111f" stroke="#f3f5f6" strokeWidth="3.5" />
      <circle cx="30" cy="-12" r="12" fill="#08111f" stroke="#f3f5f6" strokeWidth="3.5" />
      {/* phare */}
      <circle cx="31" cy="-34" r="3" fill="#ffc400" />
    </g>
  );
}

export function AuthShowcase({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const animate = !reduce;

  return (
    <aside
      className={`relative flex-col overflow-hidden bg-[#0f1b2d] p-10 text-white xl:p-14 ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 640 720"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full"
      >
        <defs>
          <clipPath id="sky">
            <rect x="0" y="0" width="640" height={HORIZON} />
          </clipPath>
        </defs>

        {/* soleil */}
        <circle cx="330" cy={HORIZON} r="112" fill="#ffc400" clipPath="url(#sky)" />

        {/* mer */}
        <rect x="0" y={HORIZON} width="640" height={GROUND - HORIZON + 10} fill="#1b3764" />
        {[
          [160, 532],
          [120, 548],
          [88, 566],
          [58, 586],
          [34, 608],
        ].map(([w, y], i) => (
          <motion.rect
            key={y}
            x={330 - w / 2}
            y={y}
            width={w}
            height="6"
            rx="3"
            fill="#ffc400"
            opacity={0.65}
            animate={animate ? { opacity: [0.65, 0.3, 0.65], scaleX: [1, 0.9, 1] } : undefined}
            transition={{ duration: 3.2, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "330px 0", transformBox: "fill-box" }}
          />
        ))}
        <motion.g
          animate={animate ? { x: [0, -22, 0] } : undefined}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        >
          {[
            [70, 560],
            [230, 574],
            [440, 556],
            [520, 590],
            [140, 598],
            [380, 612],
          ].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y} h26`} stroke="#3b5a8a" strokeWidth="3" strokeLinecap="round" />
          ))}
        </motion.g>

        {/* presqu'île des Mamelles et son phare */}
        <path
          d="M360 660 C 410 570, 470 530, 520 505 C 560 488, 600 500, 650 522 L 650 660 Z"
          fill="#0e1d36"
        />
        <motion.g
          animate={animate ? { opacity: [0.1, 0.5, 0.1] } : undefined}
          initial={{ opacity: 0.25 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M532 436 L 250 380 L 250 480 Z" fill="#ffc400" opacity="0.5" />
        </motion.g>
        <path d="M526 505 L 531 448 L 541 448 L 546 505 Z" fill="#f3f5f6" />
        <path d="M528 484 L 544 484 L 543 492 L 527 492 Z" fill="#0f1b2d" opacity="0.5" />
        <path d="M530 466 L 542 466 L 541 473 L 529 473 Z" fill="#0f1b2d" opacity="0.5" />
        <rect x="528" y="436" width="16" height="12" fill="#ffc400" />
        <path d="M526 436 L 536 426 L 546 436 Z" fill="#f3f5f6" />

        {/* front de mer */}
        <rect x="0" y={GROUND} width="640" height="80" fill="#08111f" />
        {BUILDINGS.map(([x, w, h]) => (
          <rect key={x} x={x} y={GROUND - h} width={w} height={h} fill="#0b1628" />
        ))}
        {WINDOWS.map(([x, y], i) =>
          TWINKLING.has(i) && animate ? (
            <motion.rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="6"
              height="8"
              fill="#ffc400"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
            />
          ) : (
            <rect key={`${x}-${y}`} x={x} y={y} width="6" height="8" fill="#ffc400" opacity="0.85" />
          ),
        )}

        {/* route */}
        <path d="M0 690 H640" stroke="#3b5a8a" strokeWidth="3" strokeDasharray="26 22" opacity="0.7" />

        <motion.g
          initial={{ x: animate ? -90 : 330 }}
          animate={animate ? { x: [-90, 740] } : undefined}
          transition={{ duration: 17, repeat: Infinity, ease: "linear", repeatDelay: 1.5 }}
          style={{ y: 676 }}
        >
          <motion.g
            animate={animate ? { y: [0, -1.5, 0] } : undefined}
            transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
          >
            <Scooter />
          </motion.g>
        </motion.g>
      </svg>

      <Link href={ROUTES.home} aria-label="LAFF, accueil" className="relative z-10 w-fit rounded-lg">
        <Brand />
      </Link>

      <p className="relative z-10 mt-10 max-w-sm font-heading text-4xl font-bold leading-[1.02] tracking-tight text-balance font-stretch-94% xl:text-5xl">
        Livrer mieux, ensemble et à moindre coût.
      </p>
    </aside>
  );
}