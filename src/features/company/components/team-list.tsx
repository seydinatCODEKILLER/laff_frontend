"use client";

import { Bike, Car, Truck } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import type { VehicleType } from "@/features/verification/types";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useRemoveCourier } from "../queries";
import type { TeamCourier } from "../types";

const VEHICLE_ICON: Record<VehicleType, typeof Bike> = {
  BICYCLE: Bike,
  MOTORBIKE: Bike,
  CAR: Car,
  VAN: Truck,
  TRUCK: Truck,
};

function availability(courier: TeamCourier) {
  if (courier.status !== "APPROVED") return { label: "Non validé", dot: "bg-muted-foreground/40" };
  return courier.isAvailable
    ? { label: "En ligne", dot: "bg-success" }
    : { label: "Hors ligne", dot: "bg-muted-foreground/40" };
}

export function TeamList({ companyId, couriers }: { companyId: string; couriers: TeamCourier[] }) {
  const [toRemove, setToRemove] = useState<TeamCourier | null>(null);
  const remove = useRemoveCourier();

  return (
    <>
      <ul className="space-y-3">
        {couriers.map((courier) => {
          const state = availability(courier);
          const Icon = VEHICLE_ICON[courier.vehicleType];
          const name = `${courier.user.firstName} ${courier.user.lastName}`;
          return (
            <li
              key={courier.id}
              className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
            >
              <Avatar className="size-11">
                {courier.user.avatarUrl && <AvatarImage src={courier.user.avatarUrl} alt="" />}
                <AvatarFallback>{courier.user.firstName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{name}</p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                  <span>{courier.user.phone}</span>
                  <span className="inline-flex items-center gap-1">
                    <Icon className="size-3.5" aria-hidden />
                    {VEHICLE_LABELS[courier.vehicleType]}
                  </span>
                </p>
              </div>
              <span className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:inline-flex">
                <span aria-hidden className={cn("size-2 rounded-full", state.dot)} />
                {state.label}
              </span>
              <Button variant="outline" onClick={() => setToRemove(courier)}>
                Retirer
              </Button>
            </li>
          );
        })}
      </ul>
      {remove.error && !toRemove && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(remove.error)}
        </p>
      )}

      <ConfirmDialog
        open={toRemove !== null}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={toRemove ? `Retirer ${toRemove.user.firstName} de l'équipe ?` : ""}
        description="Il redevient livreur indépendant. Impossible tant qu'il a des missions en cours."
        confirmLabel="Retirer"
        pending={remove.isPending}
        onConfirm={() => {
          if (!toRemove) return;
          remove.mutate(
            { id: companyId, courierId: toRemove.id },
            { onSettled: () => setToRemove(null) },
          );
        }}
      />
    </>
  );
}
