"use client";

import { Check, Clock, Loader2, MapPin, Send, Users } from "lucide-react";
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
import { formatMinutes } from "../labels";
import { useProposeTour, useTourCandidates } from "../queries";
import type { TourDetail } from "../types";

interface AssignTourSheetProps {
  tour: TourDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Proposition d'une tournée à un livreur ou une entreprise. */
export function AssignTourSheet({ tour, open, onOpenChange }: AssignTourSheetProps) {
  const candidates = useTourCandidates(tour.id, open);
  const propose = useProposeTour();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const couriers = candidates.data?.couriers ?? [];
  const companies = candidates.data?.companies ?? [];

  function send(name: string, target: { courierId: string } | { companyId: string }) {
    propose.mutate(
      { tourId: tour.id, ...target },
      { onSuccess: () => setSentTo(name) },
    );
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
            Attribuer la tournée {tour.reference}
          </SheetTitle>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium ring-1 ring-foreground/10">
            <MapPin className="size-3.5 text-brand" aria-hidden />
            {tour.deliveries.length} arrêts · volume{" "}
            {candidates.data?.tour.volumeUnits ?? "…"}
          </span>
          <SheetDescription>
            Seuls les partenaires validés, disponibles, dans la zone de collecte et dont le
            véhicule peut porter la tournée sont proposés.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {sentTo ? (
            <div role="status" className="space-y-6 pt-6 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
                <Check className="size-8" aria-hidden />
              </span>
              <div className="space-y-1">
                <p className="font-heading text-lg font-bold">Proposition envoyée</p>
                <p className="text-sm text-muted-foreground">
                  En attente de la réponse de <strong className="text-foreground">{sentTo}</strong>.
                </p>
              </div>
              <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-left text-sm text-muted-foreground">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                Le délai de réponse est de 30 minutes. Sans réponse, vous pourrez proposer cette
                tournée à un autre partenaire.
              </p>
              <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
                Fermer
              </Button>
            </div>
          ) : candidates.isPending ? (
            <div role="status" className="space-y-2">
              {[0, 1].map((index) => (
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
            <div className="space-y-6">
              {propose.error && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {getErrorMessage(propose.error)}
                </p>
              )}

              {couriers.length === 0 && companies.length === 0 ? (
                <div className="rounded-2xl border border-dashed bg-muted/30 p-6 text-center">
                  <span className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Users className="size-5" aria-hidden />
                  </span>
                  <p className="font-medium">Aucun partenaire capable</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Aucun partenaire disponible ne couvre la zone de collecte avec un véhicule
                    adapté ({formatMinutes(tour.durationMinutes ?? 0)} estimées).
                  </p>
                </div>
              ) : (
                <>
                  {couriers.length > 0 && (
                    <section>
                      <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                        Livreurs indépendants
                      </h3>
                      <ul className="space-y-2">
                        {couriers.map((courier) => {
                          const name = `${courier.user.firstName} ${courier.user.lastName}`;
                          return (
                            <li
                              key={courier.id}
                              className="flex items-center gap-3 rounded-2xl border bg-card p-3 transition-colors hover:border-brand/40"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[15px] font-medium">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {courier.user.phone} · {VEHICLE_LABELS[courier.vehicleType]}
                                </p>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-9 shrink-0 gap-1.5 rounded-full px-3.5"
                                disabled={propose.isPending}
                                onClick={() => send(name, { courierId: courier.id })}
                              >
                                {isPendingFor(courier.id) ? (
                                  <Loader2 className="animate-spin" aria-hidden />
                                ) : (
                                  <Send aria-hidden />
                                )}
                                Proposer
                              </Button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}

                  {companies.length > 0 && (
                    <section>
                      <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                        Entreprises de livraison
                      </h3>
                      <ul className="space-y-2">
                        {companies.map((company) => (
                          <li
                            key={company.id}
                            className="flex items-center gap-3 rounded-2xl border bg-card p-3 transition-colors hover:border-brand/40"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[15px] font-medium">{company.name}</p>
                              <p className="text-xs text-muted-foreground">{company.phone}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 shrink-0 gap-1.5 rounded-full px-3.5"
                              disabled={propose.isPending}
                              onClick={() => send(company.name, { companyId: company.id })}
                            >
                              {isPendingFor(company.id) ? (
                                <Loader2 className="animate-spin" aria-hidden />
                              ) : (
                                <Send aria-hidden />
                              )}
                              Proposer
                            </Button>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs text-muted-foreground">
                        L&apos;entreprise choisit son livreur à l&apos;acceptation ; la capacité
                        de son
                        véhicule y est vérifiée.
                      </p>
                    </section>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}