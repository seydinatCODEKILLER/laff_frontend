"use client";

import { Bike, Car, Phone, Power, Truck, UserMinus } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import type { VehicleType } from "@/features/verification/types";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useRemoveCourier, useSetCourierAvailability } from "../queries";
import type { TeamCourier } from "../types";

const VEHICLE_ICON: Record<VehicleType, typeof Bike> = {
  BICYCLE: Bike,
  MOTORBIKE: Bike,
  CAR: Car,
  VAN: Truck,
  TRUCK: Truck,
};

const ROUND =
  "flex size-10 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

function availability(courier: TeamCourier) {
  if (courier.status !== "APPROVED") return { label: "Non validé", dot: "bg-amber-500" };
  return courier.isAvailable
    ? { label: "En ligne", dot: "bg-success" }
    : { label: "Hors ligne", dot: "bg-muted-foreground/40" };
}

export function TeamList({ companyId, couriers }: { companyId: string; couriers: TeamCourier[] }) {
  const [toRemove, setToRemove] = useState<TeamCourier | null>(null);
  const remove = useRemoveCourier();
  const setAvailability = useSetCourierAvailability();

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2">
        {couriers.map((courier) => {
          const state = availability(courier);
          const Icon = VEHICLE_ICON[courier.vehicleType];
          const name = `${courier.user.firstName} ${courier.user.lastName}`;
          const approved = courier.status === "APPROVED";
          const pendingThis =
            setAvailability.isPending && setAvailability.variables?.courierId === courier.id;
          return (
            <li key={courier.id} className="rounded-2xl bg-card p-4 shadow-sm shadow-foreground/5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="size-12">
                    {courier.user.avatarUrl && <AvatarImage src={courier.user.avatarUrl} alt="" />}
                    <AvatarFallback>{courier.user.firstName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute right-0 bottom-0 size-3 rounded-full ring-2 ring-card",
                      state.dot,
                    )}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{name}</p>
                  {/* Le gestionnaire pilote la disponibilité des livreurs validés. */}
                  {approved ? (
                    <button
                      type="button"
                      onClick={() =>
                        setAvailability.mutate({
                          id: companyId,
                          courierId: courier.id,
                          isAvailable: !courier.isAvailable,
                        })
                      }
                      disabled={pendingThis}
                      aria-label={
                        courier.isAvailable
                          ? `Mettre ${name} hors ligne`
                          : `Mettre ${name} en ligne`
                      }
                      className={cn(
                        "mt-0.5 -ml-1 inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                        courier.isAvailable
                          ? "text-success hover:bg-success/10"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Power className="size-3" aria-hidden />
                      {pendingThis ? "…" : state.label}
                    </button>
                  ) : (
                    <p className="mt-0.5 text-xs text-muted-foreground">{state.label}</p>
                  )}
                </div>
                <a
                  href={`tel:${courier.user.phone}`}
                  aria-label={`Appeler ${name}`}
                  className={cn(ROUND, "bg-success/10 text-success hover:bg-success/20")}
                >
                  <Phone className="size-4" aria-hidden />
                </a>
                <button
                  type="button"
                  aria-label={`Retirer ${name}`}
                  onClick={() => setToRemove(courier)}
                  className={cn(
                    ROUND,
                    "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
                  )}
                >
                  <UserMinus className="size-4" aria-hidden />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-foreground/5 pt-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="size-4" aria-hidden />
                  {VEHICLE_LABELS[courier.vehicleType]}
                </span>
                <span className="tabular-nums">{courier.user.phone}</span>
              </div>
            </li>
          );
        })}
      </ul>
      {remove.error && !toRemove && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(remove.error)}
        </p>
      )}
      {setAvailability.error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(setAvailability.error)}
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
