"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MISSION_STATUS_LABELS } from "../labels";
import type { Mission } from "../types";

const STYLES: Record<Mission["status"], { bg: string; dot: string; ring: string }> = {
  ASSIGNED: { bg: "bg-brand/15 text-brand", dot: "bg-brand", ring: "ring-brand/30" },
  PICKED_UP: {
    bg: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
    dot: "bg-sky-500",
    ring: "ring-sky-600/20 dark:ring-sky-500/30",
  },
  IN_TRANSIT: { bg: "bg-success/10 text-success", dot: "bg-success", ring: "ring-success/25" },
  INCIDENT: {
    bg: "bg-destructive/10 text-destructive",
    dot: "bg-destructive",
    ring: "ring-destructive/25",
  },
};

export function MissionStatusPill({ status }: { status: Mission["status"] }) {
  const s = STYLES[status];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
          s.bg,
          s.ring,
        )}
      >
        <span aria-hidden className={cn("size-1.5 rounded-full", s.dot)} />
        {MISSION_STATUS_LABELS[status]}
      </motion.span>
    </AnimatePresence>
  );
}
