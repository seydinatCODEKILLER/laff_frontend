"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, MapPin, TriangleAlert, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/config/routes";
import type { GeoPlace } from "@/features/geo/types";
import { DEFAULT_ZONE_SLOTS, formatSlotRange, type Zone } from "@/features/pricing/types";
import type { PickupPoint } from "@/features/shops/types";
import { asApiError, getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { formatPrice, SLOT_LABELS } from "../labels";
import { deliveryPaths } from "../paths";
import { useCreateDelivery, useQuote } from "../queries";
import {
  todayIso,
  toCreatePayload,
  tomorrowIso,
  type DeliveryValues,
  buildDeliverySchema,
} from "../schemas";
import { AddressAutocomplete } from "@/components/shared/address-autocomplete";
import { useZoneSlots } from "@/features/pricing/queries";

interface DeliveryFormProps {
  shopId: string;
  points: PickupPoint[];
  zones: Zone[];
}

/** Un point ne peut servir que s'il a une zone (prix) et une position (navigation) */
const isUsable = (point: PickupPoint) =>
  Boolean(point.zoneId) && point.latitude != null && point.longitude != null;

function Section({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">
          {step}
        </span>
        <div>
          <h2 className="font-medium">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** Choix unique présenté comme une carte : vrai bouton radio, accessible au clavier */
function ChoiceCard({
  title,
  hint,
  aside,
  compact,
  ...input
}: ComponentProps<"input"> & {
  title: string;
  hint?: string;
  aside?: ReactNode;
  compact?: boolean;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-start justify-between gap-3 rounded-xl border bg-background transition-colors hover:border-foreground/30 has-checked:border-brand has-checked:bg-brand/10 has-checked:ring-1 has-checked:ring-brand has-focus-visible:ring-2 has-focus-visible:ring-ring",
        compact ? "p-3" : "p-4",
      )}
    >
      <input type="radio" className="sr-only" {...input} />
      <span className="min-w-0">
        <span className="block text-sm font-medium">{title}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>}
      </span>
      {aside}
    </label>
  );
}

/** Leaflet n'existe que dans le navigateur : la carte est chargée à la demande */
const MapPicker = dynamic(() => import("@/components/shared/map-picker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-muted/60" aria-hidden />,
});

export function DeliveryForm({ shopId, points, zones }: DeliveryFormProps) {
  const router = useRouter();
  const create = useCreateDelivery();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const usable = points.filter(isUsable);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const zoneItems = zones.map((zone) => ({ value: zone.id, label: zone.name }));
  const pointItems = points.map((point) => ({ value: point.id, label: point.label }));

  const [destZoneId, setDestZoneId] = useState<string | null>(null);
  const zoneSlots = useZoneSlots(destZoneId);
  const offeredSlots = zoneSlots.data?.slots ?? DEFAULT_ZONE_SLOTS;
  const schema = useMemo(() => buildDeliverySchema(offeredSlots), [offeredSlots]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      pickupPointId: usable.length === 1 ? usable[0].id : "",
      destinationZoneId: "",
      recipientName: "",
      recipientPhone: "",
      dropoffAddress: "",
      latitude: null,
      longitude: null,
      parcelDescription: "",
      parcelSize: "SMALL" as const,
      mode: "STANDARD" as const,
      scheduledDate: tomorrowIso(),
      slot: "" as const,
      instructions: "",
      cashPayer: "RECIPIENT" as const,
    },
  });

  const chosenSlot = useWatch({ control, name: "slot" });
  useEffect(() => {
    if (chosenSlot && !offeredSlots.some((offer) => offer.slot === chosenSlot)) {
      setValue("slot", "");
    }
  }, [offeredSlots, chosenSlot, setValue]);

  const pointId = useWatch({ control, name: "pickupPointId" });
  const destinationZoneId = useWatch({ control, name: "destinationZoneId" });
  const mode = useWatch({ control, name: "mode" });
  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });
  const [mapFocus, setMapFocus] = useState(0);
  const pinPlaced = latitude != null && longitude != null;
  const pinFromSuggestion = useRef(false);
  const fromZoneId = points.find((point) => point.id === pointId)?.zoneId ?? null;
  const quote = useQuote(fromZoneId, destinationZoneId || null);
  const price = quote.data ? (mode === "ECONOMY" ? quote.data.economy : quote.data.standard) : null;
  const saving = quote.data ? quote.data.standard - quote.data.economy : 0;
  const busy = create.isPending || create.isSuccess;

  /** Une suggestion géocodée est choisie : adresse propre + épingle posée */
  function handlePlaceSelected(place: GeoPlace) {
    setValue(
      "dropoffAddress",
      place.secondary ? `${place.label}, ${place.secondary}` : place.label,
    );
    setValue("latitude", place.latitude, { shouldValidate: true });
    setValue("longitude", place.longitude, { shouldValidate: true });
    setMapFocus((tick) => tick + 1);
    pinFromSuggestion.current = true;
  }

  function onSubmit(values: DeliveryValues) {
    create.mutate(
      { shopId, payload: toCreatePayload(values), idempotencyKey },
      {
        onSuccess: (created) => {
          toast.success("Livraison créée. Il ne reste qu'à la confirmer.");
          router.push(deliveryPaths.detail(shopId, created.id));
          router.refresh();
        },
      },
    );
  }

  if (usable.length === 0) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-brand/50 bg-brand/10 p-5"
      >
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="space-y-2 text-sm">
          <p className="font-medium">Aucun point de collecte utilisable</p>
          <p className="text-muted-foreground">
            Un point doit avoir une zone et une position GPS pour qu&apos;un livreur puisse venir
            chercher le colis.
          </p>
          <Link
            href={`${ROUTES.merchant}/shops/${shopId}/pickup-points`}
            className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
          >
            Gérer mes points de collecte
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="space-y-6">
        <FormError error={asApiError(create.error)} />

        <Section step={1} title="Collecte" description="D'où part le colis.">
          <FormField
            label="Point de collecte"
            htmlFor="pickupPointId"
            error={errors.pickupPointId?.message}
          >
            <Controller
              control={control}
              name="pickupPointId"
              render={({ field }) => (
                <Select
                  items={pointItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  name={field.name}
                >
                  <SelectTrigger
                    id="pickupPointId"
                    aria-invalid={!!errors.pickupPointId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Choisir un point de collecte" />
                  </SelectTrigger>
                  <SelectContent>
                    {points.map((point) => (
                      <SelectItem key={point.id} value={point.id} disabled={!isUsable(point)}>
                        <span className="flex flex-col">
                          <span>{point.label}</span>
                          <span className="text-xs text-muted-foreground">
                            {isUsable(point)
                              ? zoneNames.get(point.zoneId!)
                              : "Zone ou position GPS manquante"}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
        </Section>

        <Section step={2} title="Destinataire" description="Qui reçoit le colis, et où.">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nom" htmlFor="recipientName" error={errors.recipientName?.message}>
              <Input
                id="recipientName"
                autoComplete="off"
                className="h-10 px-3"
                aria-invalid={!!errors.recipientName}
                {...register("recipientName")}
              />
            </FormField>
            <FormField
              label="Téléphone"
              htmlFor="recipientPhone"
              error={errors.recipientPhone?.message}
              hint="Mobile uniquement. Exemple : 77 123 45 67"
            >
              <Input
                id="recipientPhone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                className="h-10 px-3"
                aria-invalid={!!errors.recipientPhone}
                {...register("recipientPhone")}
              />
            </FormField>
          </div>
          <FormField
            label="Adresse de livraison"
            htmlFor="dropoffAddress"
            error={errors.dropoffAddress?.message}
            hint="Tapez une adresse, puis choisissez une suggestion pour placer l'épingle."
          >
            <Controller
              control={control}
              name="dropoffAddress"
              render={({ field }) => (
                <AddressAutocomplete
                  id="dropoffAddress"
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    if (pinFromSuggestion.current) {
                      setValue("latitude", null);
                      setValue("longitude", null);
                      pinFromSuggestion.current = false;
                    }
                  }}
                  invalid={!!errors.dropoffAddress}
                  onSelectPlace={handlePlaceSelected}
                />
              )}
            />
          </FormField>

          <div className="rounded-xl border p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-medium">
                <MapPin className="size-4" aria-hidden />
                Position de remise
              </p>
              {pinPlaced ? (
                <span className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-1 font-semibold text-brand-foreground">
                    <MapPin className="size-3.5" aria-hidden />
                    Épingle placée
                  </span>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-muted-foreground underline underline-offset-4 hover:text-foreground"
                    onClick={() => {
                      setValue("latitude", null, { shouldValidate: true });
                      setValue("longitude", null, { shouldValidate: true });
                    }}
                  >
                    <X className="size-3.5" aria-hidden />
                    Retirer
                  </button>
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Facultative en rapide, indispensable en économique
                </span>
              )}
            </div>
            <MapPicker
              value={latitude != null && longitude != null ? { latitude, longitude } : null}
              onChange={(position) => {
                setValue("latitude", position?.latitude ?? null, { shouldValidate: true });
                setValue("longitude", position?.longitude ?? null, { shouldValidate: true });
              }}
              focusKey={mapFocus}
            />
            {errors.latitude?.message && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {errors.latitude.message}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              Cliquez sur la carte ou déplacez l&apos;épingle pour ajuster la position de remise.
              Fond de carte © OpenStreetMap.
            </p>
          </div>
          <FormField
            label="Zone du destinataire"
            htmlFor="destinationZoneId"
            error={errors.destinationZoneId?.message}
            hint="Elle détermine le prix de la livraison."
          >
            <Controller
              control={control}
              name="destinationZoneId"
              render={({ field }) => (
                <Select
                  items={zoneItems}
                  value={field.value || null}
                  onValueChange={(value) => {
                    field.onChange(value ?? "");
                    setDestZoneId(value ?? null);
                  }}
                  name={field.name}
                >
                  <SelectTrigger
                    id="destinationZoneId"
                    aria-invalid={!!errors.destinationZoneId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Choisir une zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {zoneItems.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField
            label="Instructions pour le livreur (facultatif)"
            htmlFor="instructions"
            error={errors.instructions?.message}
          >
            <Textarea
              id="instructions"
              rows={2}
              placeholder="Exemple : portail bleu, sonner deux fois"
              aria-invalid={!!errors.instructions}
              {...register("instructions")}
            />
          </FormField>
        </Section>

        <Section step={3} title="Colis">
          <FormField
            label="Description"
            htmlFor="parcelDescription"
            error={errors.parcelDescription?.message}
            hint="Exemple : 2 robes dans un sac"
          >
            <Input
              id="parcelDescription"
              autoComplete="off"
              className="h-10 px-3"
              aria-invalid={!!errors.parcelDescription}
              {...register("parcelDescription")}
            />
          </FormField>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Taille</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              <ChoiceCard
                compact
                title="Petit"
                hint="Tient dans un sac"
                value="SMALL"
                {...register("parcelSize")}
              />
              <ChoiceCard
                compact
                title="Moyen"
                hint="Carton ou grand sac"
                value="MEDIUM"
                {...register("parcelSize")}
              />
              <ChoiceCard
                compact
                title="Grand"
                hint="Encombrant"
                value="LARGE"
                {...register("parcelSize")}
              />
            </div>
          </fieldset>
        </Section>

        <Section step={4} title="Mode de livraison">
          <fieldset>
            <legend className="sr-only">Mode de livraison</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard
                title="Rapide"
                hint="Pris en charge dès qu'un livreur est disponible."
                value="STANDARD"
                aside={
                  quote.data && (
                    <span className="shrink-0 text-sm font-semibold">
                      {formatPrice(quote.data.standard)}
                    </span>
                  )
                }
                {...register("mode")}
              />
              <ChoiceCard
                title="Économique"
                hint="Sur un créneau, regroupé avec d'autres livraisons."
                value="ECONOMY"
                aside={
                  quote.data && (
                    <span className="shrink-0 text-sm font-semibold">
                      {formatPrice(quote.data.economy)}
                    </span>
                  )
                }
                {...register("mode")}
              />
            </div>
          </fieldset>

          {mode === "ECONOMY" && (
            <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
              <FormField
                label="Date de livraison"
                htmlFor="scheduledDate"
                error={errors.scheduledDate?.message}
              >
                <Input
                  id="scheduledDate"
                  type="date"
                  min={todayIso()}
                  className="h-10 max-w-48 px-3"
                  aria-invalid={!!errors.scheduledDate}
                  {...register("scheduledDate")}
                />
              </FormField>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Créneau</legend>
                {zoneSlots.isPending ? (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground"
                  >
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Créneaux de la zone…
                  </div>
                ) : zoneSlots.error ? (
                  <p role="alert" className="text-xs text-destructive">
                    Impossible de charger les créneaux de cette zone — réessayez.
                  </p>
                ) : (
                  <div
                    className={cn(
                      "grid gap-2",
                      offeredSlots.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
                    )}
                  >
                    {offeredSlots.map((offer) => (
                      <ChoiceCard
                        key={offer.slot}
                        compact
                        title={SLOT_LABELS[offer.slot]}
                        hint={formatSlotRange(offer)}
                        value={offer.slot}
                        {...register("slot")}
                      />
                    ))}
                  </div>
                )}
                {errors.slot && (
                  <p role="alert" className="mt-2 text-xs text-destructive">
                    {errors.slot.message}
                  </p>
                )}
              </fieldset>
              {!pinPlaced && (
                <p className="flex items-start gap-2 rounded-lg border border-brand/50 bg-brand/10 p-3 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                  Placez l&apos;épingle de remise (section « Destinataire ») : sans position
                  précise, la livraison ne peut pas être regroupée avec d&apos;autres.
                </p>
              )}
            </div>
          )}
        </Section>

        <Section
          step={5}
          title="Règlement du livreur"
          description="Qui paie la course, en espèces."
        >
          <fieldset>
            <legend className="sr-only">Qui règle la livraison</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard
                title="Le destinataire"
                hint="Il règle le livreur en espèces à la réception."
                value="RECIPIENT"
                {...register("cashPayer")}
              />
              <ChoiceCard
                title="Ma boutique"
                hint="Vous réglez le livreur en espèces à la collecte."
                value="SHOP"
                {...register("cashPayer")}
              />
            </div>
          </fieldset>
        </Section>
      </div>

      <aside className="space-y-4 rounded-2xl bg-[#0f1b2d] p-6 text-white lg:sticky lg:top-8">
        <h2 className="text-sm font-medium text-white/70">Récapitulatif</h2>

        <div className="min-h-16">
          {quote.isFetching ? (
            <p className="text-sm text-white/70">Calcul du prix…</p>
          ) : price !== null ? (
            <>
              <p className="font-heading text-4xl font-extrabold tracking-tight">
                {formatPrice(price)}
              </p>
              <p className="mt-1 text-sm text-white/70">
                {mode === "ECONOMY" ? "Livraison économique" : "Livraison rapide"}
              </p>
            </>
          ) : quote.error ? (
            <p role="alert" className="text-sm text-[#ffc400]">
              {getErrorMessage(quote.error)}
            </p>
          ) : (
            <p className="text-sm text-white/70">
              Choisissez le point de collecte et la zone du destinataire pour voir le prix.
            </p>
          )}
        </div>

        {fromZoneId && destinationZoneId && (
          <p className="flex flex-wrap items-center gap-1.5 text-sm text-white/80">
            {zoneNames.get(fromZoneId)}
            <ArrowRight className="size-3.5" aria-hidden />
            {zoneNames.get(destinationZoneId)}
          </p>
        )}

        {mode === "STANDARD" && saving > 0 && (
          <p className="rounded-lg bg-white/10 p-3 text-sm">
            En mode économique, cette livraison coûterait{" "}
            <strong className="text-[#ffc400]">{formatPrice(saving)}</strong> de moins.
          </p>
        )}

        <Button
          type="submit"
          variant="brand"
          size="xl"
          className="w-full"
          disabled={busy || price === null}
        >
          {busy ? "Création…" : "Créer la livraison"}
        </Button>
        <p className="text-xs text-white/60">
          Vous pourrez relire la livraison, puis la confirmer ou l&apos;annuler.
        </p>
      </aside>
    </form>
  );
}
