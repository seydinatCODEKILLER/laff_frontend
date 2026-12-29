"use client";

import { motion, type Variants } from "framer-motion";
import type { Mission } from "../types";
import { MissionCard } from "./mission-card";

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export function MissionsList({ missions }: { missions: Mission[] }) {
  return (
    <motion.ul
      className="space-y-4"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {missions.map((mission) => (
        <motion.li key={mission.id} variants={item}>
          <MissionCard mission={mission} />
        </motion.li>
      ))}
    </motion.ul>
  );
}