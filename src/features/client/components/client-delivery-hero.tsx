"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

// Repère 400 × 80 : x / 4 et y / 0.8 donnent des pourcentages
const ROUTE = "M30 56 C90 56 110 20 170 28 S260 66 300 52 S350 24 370 24";

/** Position illustrative du livreur, pas une position GPS */
const POSITION: Record<string, number> = {
  NEW: 0,
  PENDING_CONFIRMATION: 0,
  CONFIRMED: 0,
  ASSIGNED: 0.15,
  PICKED_UP: 0.4,
  IN_TRANSIT: 0.7,
  DELIVERED: 1,
};

function RouteTrack({ status }: { status: string }) {
  const reduceMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const left = useMotionValue("7.5%");
  const top = useMotionValue("70%");
  const position = POSITION[status];

  useEffect(() => {
    const path = pathRef.current;
    if (!path || position === undefined) return;

    const controls = animate(0, position, {
      duration: reduceMotion ? 0 : 1.6,
      ease: "easeInOut",
      onUpdate: (value) => {
        const point = path.getPointAtLength(value * path.getTotalLength());
        left.set(`${point.x / 4}%`);
        top.set(`${point.y / 0.8}%`);
      },
    });
    return () => controls.stop();
  }, [position, reduceMotion, left, top]);

  return (
    <div aria-hidden className="relative mt-2 mb-4 h-24">
      <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <g stroke="currentColor" strokeOpacity="0.07">
          <path d="M0 16H400M0 66H400" strokeWidth="7" />
          <path d="M80 0V80M210 0V80M320 0V80" strokeWidth="5" />
        </g>
        <path
          ref={pathRef}
          d={ROUTE}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 10"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Départ et arrivée */}
      {[
        ["7.5%", "70%"],
        ["92.5%", "30%"],
      ].map(([x, y]) => (
        <span
          key={x}
          style={{ left: x, top: y }}
          className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-brand bg-sidebar"
        />
      ))}

      {position !== undefined && (
        <motion.span style={{ left, top }} className="absolute">
          <span className="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand/25">
            <span className="size-4 rounded-full border-2 border-sidebar bg-brand" />
          </span>
        </motion.span>
      )}
    </div>
  );
}

interface HeroProps {
  title: string;
  subtitle: string;
  price: string;
  status: string;
  badge: React.ReactNode;
}

export function ClientDeliveryHero({ title, subtitle, price, status, badge }: HeroProps) {
  return (
    <header className="overflow-hidden rounded-3xl bg-sidebar text-sidebar-foreground">
      <div className="flex flex-wrap items-start justify-between gap-4 p-6 pb-0">
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-card">{badge}</span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold">{title}</h1>
          <p className="mt-1 text-sm text-sidebar-foreground/70">{subtitle}</p>
        </div>
        <p className="font-heading text-3xl font-extrabold text-sidebar-primary tabular-nums">
          {price}
        </p>
      </div>
      <RouteTrack status={status} />
    </header>
  );
}