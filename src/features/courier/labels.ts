import type { MissionStatus, ParcelSize, Slot, VerificationStatus } from "./types";

export const PARCEL_LABELS: Record<ParcelSize, string> = {
  SMALL: "Petit colis",
  MEDIUM: "Colis moyen",
  LARGE: "Gros colis",
};

export const SLOT_LABELS: Record<Slot, string> = {
  MORNING: "matin",
  AFTERNOON: "après-midi",
  EVENING: "soir",
};

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  ASSIGNED: "À collecter",
  PICKED_UP: "Colis collecté",
  IN_TRANSIT: "En route",
  INCIDENT: "Incident signalé",
};

export const COURIER_STATUS_COPY: Record<
  VerificationStatus,
  { title: string; description: string }
> = {
  PENDING: {
    title: "Dossier en cours de validation",
    description:
      "Envoyez vos documents si ce n'est pas fait. Vous pourrez vous déclarer disponible dès que LAFF aura validé votre profil.",
  },
  APPROVED: {
    title: "Profil validé",
    description: "Vous pouvez recevoir des propositions de livraison.",
  },
  REJECTED: {
    title: "Dossier refusé",
    description: "Corrigez vos documents : un nouvel envoi remet votre dossier en validation.",
  },
  SUSPENDED: {
    title: "Compte suspendu",
    description: "Vous ne pouvez plus recevoir de missions. Contactez LAFF pour en savoir plus.",
  },
};

export const formatPrice = (amount: number) => `${amount.toLocaleString("fr-FR")} FCFA`;

/** Itinéraire vers une destination : coordonnées si on les a, sinon l'adresse */
export function directionsUrl(place: {
  latitude: number | null;
  longitude: number | null;
  address: string;
}) {
  const destination =
    place.latitude != null && place.longitude != null
      ? `${place.latitude},${place.longitude}`
      : `${place.address}, Dakar`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
