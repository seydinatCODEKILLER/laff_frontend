import type { GeoPlace } from "./types";

/** Réponse brute d'une recherche Nominatim (format jsonv2, seuls les champs lus) */
export interface NominatimPlace {
  place_id: number;
  lat: string;
  lon: string;
  /** Nom propre du lieu (marché, hôtel, rue…), vide pour une simple adresse */
  name?: string;
  display_name: string;
  address?: Record<string, string | undefined>;
}

/**
 * Dakar et sa banlieue : zone de préférence pour la recherche.
 * `bounded=0` : les résultats ne sont pas enfermés dedans, ils y sont seulement
 * favorisés — une adresse hors zone reste trouvable dans tout le Sénégal.
 */
const DAKAR_VIEWBOX = "-17.55,14.55,-17.25,14.95";

export const NOMINATIM_ENDPOINT = "https://nominatim.openstreetmap.org/search";

export function buildSearchUrl(query: string, endpoint = NOMINATIM_ENDPOINT): string {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
    countrycodes: "sn",
    "accept-language": "fr",
    viewbox: DAKAR_VIEWBOX,
    bounded: "0",
  });
  return `${endpoint}?${params.toString()}`;
}

const firstDefined = (address: Record<string, string | undefined>, keys: string[]) => {
  for (const key of keys) {
    const value = address[key];
    if (value) return value;
  }
  return undefined;
};

/** Fabrique un libellé court et un contexte lisible depuis une entrée Nominatim */
export function toGeoPlace(raw: NominatimPlace): GeoPlace {
  const address = raw.address ?? {};
  const road = firstDefined(address, ["road", "pedestrian", "footway", "residential"]);
  const house = address.house_number;
  const named =
    raw.name?.trim() || firstDefined(address, ["amenity", "shop", "office", "building", "tourism"]);
  const area = firstDefined(address, [
    "neighbourhood",
    "suburb",
    "quarter",
    "city_district",
    "village",
  ]);
  const city = firstDefined(address, ["city", "town", "municipality"]);

  // Un lieu nommé passe avant la rue ; la rue sert aux recherches d'adresse
  const street = house && road ? `${road}, ${house}` : road;
  const label = named ?? street ?? raw.display_name.split(",")[0]!.trim();
  // La rue reste visible sous le nom du lieu, sans répéter le libellé
  const secondary = [...new Set([street, area, city])]
    .filter((part) => part && part !== label && !(label === road && part === street))
    .join(", ");

  return {
    id: String(raw.place_id),
    label,
    secondary: secondary || "Sénégal",
    latitude: Number.parseFloat(raw.lat),
    longitude: Number.parseFloat(raw.lon),
  };
}

/** Garde uniquement les entrées avec des coordonnées lisibles, 6 résultats maximum */
export function toGeoPlaces(raw: NominatimPlace[]): GeoPlace[] {
  return raw
    .map(toGeoPlace)
    .filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude))
    .slice(0, 6);
}
