// src/features/deliveries/admin/components/assign-sheet.tsx
"use client";

import { AnimatePresence, motion, MotionConfig, type Variants } from "framer-motion";
import { Building2, Check, Clock, Loader2, MapPin, Phone, Send, Truck, Users } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { ProposalTarget } from "../types";
import { useCandidates, usePropose } from "../queries";

interface AssignSheetProps {
  deliveryId: string;
  reference: string;
  zoneName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Tab = "couriers" | "companies";

const TONES = {
  courier: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  company: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
} as const;

const list: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

function CandidateRow({
  badge: Badge,
  tone,
  name,
  phone,
  vehicle,
  pending,
  disabled,
  onPropose,
}: {
  badge: typeof Truck;
  tone: string;
  name: string;
  phone: string;
  vehicle?: string;
  pending: boolean;
  disabled: boolean;
  onPropose: () => void;
}) {
  return (
    <motion.li
      variants={item}
      className={cn(
        "group flex items-center gap-3 rounded-2xl border bg-card p-3 transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-md hover:shadow-brand/5",
        pending && "border-brand/50 bg-brand/5",
      )}
    >
      <span aria-hidden="true" className="relative shrink-0">
        <span
          className={cn(
            "flex size-11 items-center justify-center rounded-full text-sm font-semibold",
            tone,
          )}
        >
          {initials(name)}
        </span>
        <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border bg-card">
          <Badge className="size-3 text-muted-foreground" />
        </span>
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-[15px] font-medium">{name}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Phone className="size-3" aria-hidden />
            {phone}
          </span>
          {vehicle && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 font-medium">{vehicle}</span>
          )}
        </p>
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={onPropose}
        aria-label={pending ? `Envoi à ${name}` : `Proposer à ${name}`}
        className="h-9 shrink-0 gap-1.5 rounded-full px-3.5 group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground"
      >
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
        {pending ? "Envoi…" : "Proposer"}
      </Button>
    </motion.li>
  );
}

export function AssignSheet({
  deliveryId,
  reference,
  zoneName,
  open,
  onOpenChange,
}: AssignSheetProps) {
  const candidates = useCandidates(deliveryId, open);
  const propose = usePropose();
  const [tab, setTab] = useState<Tab>("couriers");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const indicatorId = useId();
  const couriers = candidates.data?.couriers ?? [];
  const companies = candidates.data?.companies ?? [];
  // Si aucun livreur n'est disponible mais qu'une société l'est, on l'affiche d'emblée
  const shown: Tab =
    tab === "couriers" && couriers.length === 0 && companies.length > 0 ? "companies" : tab;
  const count = shown === "couriers" ? couriers.length : companies.length;

  function send(name: string, target: ProposalTarget) {
    propose.mutate({ deliveryId, ...target }, { onSuccess: () => setSentTo(name) });
  }

  const isPendingFor = (id: string) =>
    propose.isPending &&
    propose.variables &&
    ("courierId" in propose.variables
      ? propose.variables.courierId === id
      : propose.variables.companyId === id);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 p-0 sm:max-w-md">
        <SheetHeader className="gap-3 border-b border-foreground/5 bg-brand/5 p-6">
          <SheetTitle className="pr-8 font-heading text-xl font-bold tracking-tight">
            Attribuer {reference}
          </SheetTitle>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium ring-1 ring-foreground/10">
            <MapPin className="size-3.5 text-brand" aria-hidden />
            Collecte à {zoneName}
          </span>
          <SheetDescription>
            Seuls les partenaires validés, disponibles et présents dans cette zone sont proposés.
          </SheetDescription>
        </SheetHeader>

        <MotionConfig reducedMotion="user">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
            {sentTo ? (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 pt-6 text-center"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15 text-success"
                >
                  <Check className="size-8" aria-hidden />
                </motion.span>
                <div className="space-y-1">
                  <p className="font-heading text-lg font-bold">Proposition envoyée</p>
                  <p className="text-sm text-muted-foreground">
                    En attente de la réponse de{" "}
                    <strong className="text-foreground">{sentTo}</strong>.
                  </p>
                </div>
                <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-left text-sm text-muted-foreground">
                  <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                  Le délai de réponse est de 30 minutes. Sans réponse, vous pourrez proposer cette
                  livraison à un autre partenaire.
                </p>
                <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
                  Fermer
                </Button>
              </motion.div>
            ) : candidates.isPending ? (
              <div role="status" className="space-y-2">
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className="flex animate-pulse items-center gap-3 rounded-2xl border p-3"
                  >
                    <div className="size-11 rounded-full bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-1/2 rounded bg-muted" />
                      <div className="h-3 w-1/3 rounded bg-muted" />
                    </div>
                    <div className="h-9 w-24 rounded-full bg-muted" />
                  </div>
                ))}
                <span className="sr-only">Recherche des partenaires disponibles…</span>
              </div>
            ) : candidates.error ? (
              <div role="alert" className="space-y-3">
                <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {getErrorMessage(candidates.error)}
                </p>
                <Button variant="outline" onClick={() => candidates.refetch()}>
                  Réessayer
                </Button>
              </div>
            ) : (
              <>
                <div
                  role="tablist"
                  aria-label="Type de partenaire"
                  className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
                >
                  {(
                    [
                      { value: "couriers", label: "Livreurs", total: couriers.length, icon: Truck },
                      {
                        value: "companies",
                        label: "Sociétés",
                        total: companies.length,
                        icon: Building2,
                      },
                    ] as const
                  ).map(({ value, label, total, icon: Icon }) => {
                    const current = shown === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="tab"
                        aria-selected={current}
                        onClick={() => setTab(value)}
                        className={cn(
                          "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          current
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {current && (
                          <motion.span
                            layoutId={indicatorId}
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-card shadow-sm"
                          />
                        )}
                        <span className="relative inline-flex items-center gap-1.5">
                          <Icon className="size-4" aria-hidden />
                          {label}
                          <span
                            className={cn(
                              "rounded-full px-1.5 text-xs tabular-nums",
                              current ? "bg-brand/15 text-brand" : "bg-foreground/5",
                            )}
                          >
                            {total}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {propose.error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                  >
                    {getErrorMessage(propose.error)}
                  </p>
                )}

                {count === 0 ? (
                  <div className="rounded-2xl border border-dashed bg-muted/30 p-6 text-center">
                    <span className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                      <Users className="size-5" aria-hidden />
                    </span>
                    <p className="font-medium">
                      {shown === "couriers"
                        ? "Aucun livreur disponible"
                        : "Aucune société disponible"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Vérifiez que des partenaires validés ont choisi cette zone et se sont déclarés
                      disponibles.
                    </p>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.ul
                      key={shown}
                      variants={list}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      className="space-y-2"
                    >
                      {shown === "couriers"
                        ? couriers.map((courier) => {
                            const name = `${courier.user.firstName} ${courier.user.lastName}`;
                            return (
                              <CandidateRow
                                key={courier.id}
                                badge={Truck}
                                tone={TONES.courier}
                                name={name}
                                phone={courier.user.phone}
                                vehicle={VEHICLE_LABELS[courier.vehicleType]}
                                pending={Boolean(isPendingFor(courier.id))}
                                disabled={propose.isPending}
                                onPropose={() => send(name, { courierId: courier.id })}
                              />
                            );
                          })
                        : companies.map((company) => (
                            <CandidateRow
                              key={company.id}
                              badge={Building2}
                              tone={TONES.company}
                              name={company.name}
                              phone={company.phone}
                              pending={Boolean(isPendingFor(company.id))}
                              disabled={propose.isPending}
                              onPropose={() => send(company.name, { companyId: company.id })}
                            />
                          ))}
                    </motion.ul>
                  </AnimatePresence>
                )}
              </>
            )}
          </div>
        </MotionConfig>
      </SheetContent>
    </Sheet>
  );
}
