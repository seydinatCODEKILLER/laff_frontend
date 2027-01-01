"use client";

import { motion, type Variants } from "framer-motion";
import type { Proposal } from "../types";
import { ProposalCard } from "./proposal-card";
import { TourProposalCard } from "./tour-proposal-card";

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

export function ProposalsList({ proposals }: { proposals: Proposal[] }) {
  return (
    <motion.ul className="space-y-4" variants={container} initial="hidden" animate="visible">
      {proposals.map((proposal) => (
        <motion.li key={proposal.id} variants={item}>
          {proposal.tour ? (
            <TourProposalCard proposal={proposal} />
          ) : (
            <ProposalCard proposal={proposal} />
          )}
        </motion.li>
      ))}
    </motion.ul>
  );
}
