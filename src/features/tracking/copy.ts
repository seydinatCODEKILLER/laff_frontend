import type { TrackedDelivery, TrackingSlot, TrackingStatus } from "./types";

export const STATUS_COPY: Record<TrackingStatus, { title: string; detail: string }> = {
  NEW: {
    title: "Votre livraison est enregistrée",
    detail: "La boutique prépare votre colis. Un livreur sera bientôt choisi.",
  },
  PENDING_CONFIRMATION: {
    title: "Votre livraison est enregistrée",
    detail: "La boutique prépare votre colis. Un livreur sera bientôt choisi.",
  },
  CONFIRMED: {
    title: "Nous cherchons un livreur",
    detail: "Votre livraison est confirmée. Elle sera attribuée à un livreur très vite.",
  },
  ASSIGNED: {
    title: "Un livreur va récupérer votre colis",
    detail: "Il se rend à la boutique. Vous serez livré dès qu'il aura le colis.",
  },
  PICKED_UP: {
    title: "Votre colis a été récupéré",
    detail: "Le livreur a le colis et prend la route vers vous.",
  },
  IN_TRANSIT: {
    title: "Votre colis est en route",
    detail: "Gardez votre téléphone à portée : le livreur peut vous appeler.",
  },
  DELIVERED: {
    title: "Colis livré",
    detail: "Merci d'avoir utilisé LAFF. En cas de souci, contactez la boutique.",
  },
  CANCELLED: {
    title: "Livraison annulée",
    detail: "Cette livraison n'aura pas lieu. Contactez la boutique pour en savoir plus.",
  },
  INCIDENT: {
    title: "Un imprévu retarde votre livraison",
    detail: "Le livreur ou l'équipe LAFF va vous contacter. Gardez votre téléphone allumé.",
  },
};

/** Libellé court de chaque étape dans l'historique */
export const HISTORY_LABELS: Record<TrackingStatus, string> = {
  NEW: "Livraison enregistrée",
  PENDING_CONFIRMATION: "En attente de confirmation",
  CONFIRMED: "Livraison confirmée",
  ASSIGNED: "Livreur assigné",
  PICKED_UP: "Colis récupéré",
  IN_TRANSIT: "En route vers vous",
  DELIVERED: "Colis livré",
  CANCELLED: "Livraison annulée",
  INCIDENT: "Imprévu signalé",
};

export const PROGRESS_STEPS: { label: string; statuses: TrackingStatus[] }[] = [
  { label: "Confirmée", statuses: ["NEW", "PENDING_CONFIRMATION", "CONFIRMED"] },
  { label: "Livreur assigné", statuses: ["ASSIGNED"] },
  { label: "Récupéré", statuses: ["PICKED_UP"] },
  { label: "En route", statuses: ["IN_TRANSIT"] },
  { label: "Livré", statuses: ["DELIVERED"] },
];

export const SLOT_OPTIONS: { value: TrackingSlot; label: string; hint: string }[] = [
  { value: "MORNING", label: "Matin", hint: "avant 12h" },
  { value: "AFTERNOON", label: "Après-midi", hint: "avant 16h" },
  { value: "EVENING", label: "Soir", hint: "avant 20h" },
];

/** Le destinataire ne peut décaler un créneau qu'avant l'attribution d'un livreur */
export const canChangeSlot = (delivery: Pick<TrackedDelivery, "mode" | "status">) =>
  delivery.mode === "ECONOMY" &&
  ["NEW", "PENDING_CONFIRMATION", "CONFIRMED"].includes(delivery.status);

/** Le code ne sert plus ni avant l'attribution ni après la fin de la livraison */
export const showsCode = (status: TrackingStatus) =>
  ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "INCIDENT"].includes(status);

/** Étape atteinte dans la barre de progression, ou -1 hors parcours (annulée, incident) */
export function progressIndex(delivery: Pick<TrackedDelivery, "status" | "history">): number {
  const find = (status: TrackingStatus) =>
    PROGRESS_STEPS.findIndex((step) => step.statuses.includes(status));
  if (delivery.status !== "INCIDENT" && delivery.status !== "CANCELLED") {
    return find(delivery.status);
  }
  // En incident : on garde la dernière étape du parcours normal déjà franchie
  const reached = delivery.history.map((entry) => find(entry.status)).filter((i) => i >= 0);
  return reached.length ? Math.max(...reached) : -1;
}

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const timeFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

/** La date de livraison est un jour civil : on la lit en UTC pour ne pas la décaler */
export const formatTrackingDay = (iso: string) => dayFormat.format(new Date(iso));
export const formatTrackingTime = (iso: string) => timeFormat.format(new Date(iso));

/** Aujourd'hui, AAAA-MM-JJ : borne minimale du sélecteur de date */
export const todayIso = () => new Date().toISOString().slice(0, 10);
