// src/features/deliveries/admin/components/assign-sheet.tsx
"use client";

import { Building2, CircleCheck, Truck, Users } from "lucide-react";
import { useState } from "react";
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

function CandidateRow({
  icon: Icon,
  tone,
  name,
  detail,
  pending,
  disabled,
  onPropose,
}: {
  icon: typeof Truck;
  tone: string;
  name: string;
  detail: string;
  pending: boolean;
  disabled: boolean;
  onPropose: () => void;
}) {
  return (
    <li className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:border-brand/40 hover:shadow-sm">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl [&>svg]:size-5",
          tone,
        )}
      >
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={onPropose}
        className="shrink-0 transition-colors group-hover:border-brand group-hover:text-brand"
      >
        {pending ? "Envoi…" : "Proposer"}
      </Button>
    </li>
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
  const couriers = candidates.data?.couriers ?? [];
  const companies = candidates.data?.companies ?? [];
  // Si aucun livreur n'est disponible mais qu'une société l'est, on l'affiche d'emblée
  const shown: Tab =
    tab === "couriers" && couriers.length === 0 && companies.length > 0 ? "companies" : tab;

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
        <SheetHeader className="border-b border-foreground/5 p-6">
          <SheetTitle className="font-heading text-xl font-bold tracking-tight">
            Attribuer {reference}
          </SheetTitle>
          <SheetDescription>
            Collecte à {zoneName}. Seuls les partenaires validés, disponibles et présents dans cette
            zone sont proposés.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {sentTo ? (
            <div role="status" className="space-y-4">
              <div className="rounded-2xl bg-success/5 p-5 ring-1 ring-success/20">
                <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-success/15 text-success">
                  <CircleCheck className="size-5" aria-hidden />
                </span>
                <p className="font-medium">Proposition envoyée</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  <strong className="text-foreground">{sentTo}</strong> a 30 minutes pour répondre.
                  Sans réponse, vous pourrez proposer cette livraison à un autre partenaire.
                </p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
                Fermer
              </Button>
            </div>
          ) : candidates.isPending ? (
            <div role="status" className="space-y-2">
              <div className="h-16 animate-pulse rounded-xl bg-muted" />
              <div className="h-16 animate-pulse rounded-xl bg-muted" />
              <div className="h-16 animate-pulse rounded-xl bg-muted" />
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
                    { value: "couriers", label: "Livreurs", count: couriers.length, icon: Truck },
                    { value: "companies", label: "Sociétés", count: companies.length, icon: Building2 },
                  ] as const
                ).map(({ value, label, count, icon: Icon }) => {
                  const current = shown === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={current}
                      onClick={() => setTab(value)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        current
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                      {label}
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-xs tabular-nums",
                          current ? "bg-brand/15 text-brand" : "bg-foreground/5",
                        )}
                      >
                        {count}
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

              {couriers.length === 0 && companies.length === 0 ? (
                <div className="rounded-2xl border border-dashed bg-muted/30 p-6 text-center">
                  <span className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Users className="size-5" aria-hidden />
                  </span>
                  <p className="font-medium">Aucun partenaire disponible</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Vérifiez que des livreurs validés ont choisi cette zone et se sont déclarés
                    disponibles.
                  </p>
                </div>
              ) : shown === "couriers" ? (
                <ul className="space-y-2">
                  {couriers.map((courier) => (
                    <CandidateRow
                      key={courier.id}
                      icon={Truck}
                      tone={TONES.courier}
                      name={`${courier.user.firstName} ${courier.user.lastName}`}
                      detail={`${courier.user.phone} · ${VEHICLE_LABELS[courier.vehicleType]}`}
                      pending={Boolean(isPendingFor(courier.id))}
                      disabled={propose.isPending}
                      onPropose={() =>
                        send(`${courier.user.firstName} ${courier.user.lastName}`, {
                          courierId: courier.id,
                        })
                      }
                    />
                  ))}
                </ul>
              ) : (
                <ul className="space-y-2">
                  {companies.map((company) => (
                    <CandidateRow
                      key={company.id}
                      icon={Building2}
                      tone={TONES.company}
                      name={company.name}
                      detail={company.phone}
                      pending={Boolean(isPendingFor(company.id))}
                      disabled={propose.isPending}
                      onPropose={() => send(company.name, { companyId: company.id })}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}