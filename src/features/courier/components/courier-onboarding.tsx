"use client";

import { Bike, Car, Truck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import type { VehicleType } from "@/features/verification/types";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useCreateProfile } from "../queries";

const VEHICLES: { value: VehicleType; hint: string; icon: typeof Bike }[] = [
  { value: "BICYCLE", hint: "Petits colis, courtes distances", icon: Bike },
  { value: "MOTORBIKE", hint: "Le plus courant à Dakar", icon: Bike },
  { value: "CAR", hint: "Colis moyens et gros", icon: Car },
  { value: "VAN", hint: "Volumes importants", icon: Truck },
  { value: "TRUCK", hint: "Charges lourdes", icon: Truck },
];

export function CourierOnboarding() {
  const [vehicle, setVehicle] = useState<VehicleType | null>(null);
  const create = useCreateProfile();

  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <h1 className="font-heading text-2xl font-bold font-stretch-94%">Avec quoi livrez-vous ?</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ce choix aide LAFF à vous proposer des colis adaptés. Vous pourrez le changer plus tard.
      </p>

      <div role="radiogroup" aria-label="Véhicule" className="mt-6 grid gap-2.5">
        {VEHICLES.map(({ value, hint, icon: Icon }) => {
          const selected = vehicle === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setVehicle(value)}
              className={cn(
                "flex items-center gap-4 rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-foreground bg-brand/15" : "hover:bg-muted/50",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  selected ? "bg-brand text-brand-foreground" : "bg-muted",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-medium">{VEHICLE_LABELS[value]}</span>
                <span className="block text-sm text-muted-foreground">{hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      {create.error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {getErrorMessage(create.error)}
        </p>
      )}

      <Button
        variant="brand"
        size="lg"
        className="mt-6 w-full"
        disabled={!vehicle || create.isPending}
        onClick={() => vehicle && create.mutate(vehicle)}
      >
        {create.isPending ? "Création…" : "Créer mon profil livreur"}
      </Button>
    </div>
  );
}
