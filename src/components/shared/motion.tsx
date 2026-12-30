"use client";

import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect } from "react";

const formatCount = (value: number) => value.toLocaleString("fr-FR");

export function AnimatedNumber({
  value,
  format = formatCount,
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const reduce = useReducedMotion();
  const current = useMotionValue(value);
  const text = useTransform(current, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduce) {
      current.set(value);
      return;
    }
    const controls = animate(current, [0, value], { duration: 0.8, ease: "easeOut" });
    return () => controls.stop();
  }, [value, reduce, current]);

  return <motion.span>{text}</motion.span>;
}

interface GrowBarProps {
  axis: "x" | "y";
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function GrowBar({ axis, delay = 0, className, style }: GrowBarProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        className={className}
        style={{ ...style, originX: 0, originY: 1 }}
        initial={axis === "x" ? { scaleX: 0 } : { scaleY: 0 }}
        animate={axis === "x" ? { scaleX: 1 } : { scaleY: 1 }}
        transition={{ duration: 0.6, delay, ease: "easeOut" }}
      />
    </MotionConfig>
  );
}
