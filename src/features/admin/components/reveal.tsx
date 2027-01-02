"use client";

import { motion, MotionConfig, type Variants } from "framer-motion";
import { Children } from "react";

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

/** Fait apparaître les blocs l’un après l’autre */
export function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="space-y-5" variants={container} initial="hidden" animate="visible">
        {Children.map(children, (child) => (
          <motion.div variants={item}>{child}</motion.div>
        ))}
      </motion.div>
    </MotionConfig>
  );
}
