"use client";

import { motion, MotionConfig, type Variants } from "framer-motion";
import { ArrowRight, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AssignSheet } from "./assign-sheet";

interface AssignButtonProps {
  deliveryId: string;
  reference: string;
  /** Zone de collecte : c'est elle qui détermine les partenaires proposés */
  zoneName: string;
}

const press: Variants = {
  rest: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.97 },
};

const arrow: Variants = {
  rest: { x: 0 },
  hover: { x: 3 },
  tap: { x: 5 },
};

export function AssignButton(props: AssignButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* reducedMotion="user" respecte le réglage système « réduire les animations » */}
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 400, damping: 25 }}>
        <motion.div initial="rest" animate="rest" whileHover="hover" whileTap="tap" variants={press}>
          <Button
            variant="brand"
            className="h-11 w-full justify-between gap-2 rounded-xl pr-3 pl-1.5 font-semibold shadow-md shadow-brand/25"
            aria-label={`Attribuer la livraison ${props.reference}`}
            onClick={() => setOpen(true)}
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-foreground/15">
              <UserPlus aria-hidden />
            </span>
            Attribuer
            <motion.span variants={arrow} className="flex">
              <ArrowRight aria-hidden />
            </motion.span>
          </Button>
        </motion.div>
      </MotionConfig>
      <AssignSheet {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}