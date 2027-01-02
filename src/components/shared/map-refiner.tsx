"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { Loader2, LocateFixed, MapPin, Minus, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAddressSearch, type GeoPlace } from "@/features/geo";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { MapPosition } from "./map-picker";

const DAKAR: [number, number] = [14.7167, -17.4677];

/** Publie l'instance de carte aux boutons extérieurs au conteneur. */
function MapBridge({ onReady }: { onReady: (map: LeafletMap | null) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
    return () => onReady(null);
  }, [map, onReady]);
  return null;
}

/** Suit le centre de la carte : c'est la position visée par l'épingle fixe. */
function CenterWatcher({ onCenter }: { onCenter: (center: MapPosition) => void }) {
  const map = useMap();
  useMapEvents({
    move: () => onCenter({ latitude: map.getCenter().lat, longitude: map.getCenter().lng }),
  });
  useEffect(() => {
    onCenter({ latitude: map.getCenter().lat, longitude: map.getCenter().lng });
  }, [map, onCenter]);
  return null;
}

interface MapRefinerProps {
  /** Position actuelle de l'épingle (centrage initial du viseur), ou null. */
  initial: MapPosition | null;
  onConfirm: (position: MapPosition) => void;
  onClose: () => void;
}

/**
 * Positionnement précis plein écran : l'épingle est FIXE au centre de
 * l'écran, la carte glisse dessous — la précision ne dépend plus du
 * doigt (standard Uber/Grab). Coordonnées en direct, zoom, bouton
 * « ma position », validation en un clic ; Échap ou ✕ ferme sans
 * rien changer.
 */
export function MapRefiner({ initial, onConfirm, onClose }: MapRefinerProps) {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [center, setCenter] = useState<MapPosition>(
    initial ?? { latitude: DAKAR[0]!, longitude: DAKAR[1]! },
  );
  const [locating, setLocating] = useState(false);

  // Recherche d'adresse : la carte saute dessus, l'utilisateur affine
  // ensuite au doigt — plus besoin de naviguer manuellement jusqu'au lieu.
  const [query, setQuery] = useState("");
  const search = useAddressSearch(query);
  const places = search.data ?? [];
  const showResults = query.trim().length >= 3 && !search.isFetching;

  function jumpTo(place: GeoPlace) {
    map?.setView([place.latitude, place.longitude], 17);
  }

  // Échap ferme sans valider ; la page ne défile plus derrière le viseur.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function locate() {
    if (!navigator.geolocation) {
      toast.error("La géolocalisation n'est pas disponible sur cet appareil.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        map?.setView([position.coords.latitude, position.coords.longitude], 17);
        setLocating(false);
      },
      () => {
        toast.error("Position introuvable — activez la géolocalisation ou déplacez la carte.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Positionner précisément sur la carte"
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      <header className="space-y-3 border-b border-foreground/10 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-heading font-bold">Positionner précisément</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Cherchez le lieu, puis déplacez la carte : l&apos;épingle vise son centre exact.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Fermer sans enregistrer"
          >
            <X aria-hidden />
          </Button>
        </div>

        {/* Recherche : la carte saute sur le lieu trouvé, l'épingle reste
            au centre — plus de navigation manuelle jusqu'au quartier. */}
        <div className="relative">
          <Input
            type="text"
            autoComplete="off"
            placeholder="Rechercher un lieu ou une adresse (ex. Marché HLM)…"
            className="h-10 pr-10"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {search.isFetching ? (
            <Loader2
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
              aria-hidden
            />
          ) : (
            <MapPin
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
          )}

          {showResults && (
            <ul
              role="listbox"
              aria-label="Lieux trouvés"
              className="absolute inset-x-0 top-full z-1100 mt-1 max-h-60 overflow-auto rounded-xl border bg-popover p-1 shadow-lg"
            >
              {search.isError && (
                <li className="px-3 py-2.5 text-sm text-muted-foreground" role="alert">
                  Recherche indisponible — déplacez la carte directement.
                </li>
              )}
              {!search.isError && places.length === 0 && (
                <li className="px-3 py-2.5 text-sm text-muted-foreground" role="status">
                  Aucun lieu trouvé — déplacez la carte directement.
                </li>
              )}
              {places.map((place) => (
                <li key={place.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => {
                      jumpTo(place);
                      setQuery("");
                    }}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:bg-muted"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{place.label}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {place.secondary}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <MapContainer
          center={[center.latitude, center.longitude]}
          zoom={initial ? 17 : 12}
          zoomControl={false}
          className="absolute inset-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <MapBridge onReady={setMap} />
          <CenterWatcher onCenter={setCenter} />
        </MapContainer>

        {/* Épingle fixe : sa pointe marque exactement le centre de l'écran. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
          <svg
            width="32"
            height="40"
            viewBox="0 0 32 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute top-1/2 left-1/2 drop-shadow-md"
            style={{ transform: "translate(-50%, calc(-100% + 2px))" }}
          >
            <path
              d="M16 38.5C16 38.5 29 24.2 29 14.4C29 6.8 23.3 1 16 1C8.7 1 3 6.8 3 14.4C3 24.2 16 38.5 16 38.5Z"
              fill="#ffc400"
              stroke="#0f1b2d"
              strokeWidth="2"
            />
            <circle cx="16" cy="14" r="5" fill="#0f1b2d" />
          </svg>
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0f1b2d] ring-2 ring-white" />
        </div>

        {/* Zoom et géolocalisation : hors du conteneur Leaflet, bien au-dessus. */}
        <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 rounded-xl bg-card/95"
            onClick={() => map?.zoomIn()}
            aria-label="Zoomer"
          >
            <Plus aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 rounded-xl bg-card/95"
            onClick={() => map?.zoomOut()}
            aria-label="Dézoomer"
          >
            <Minus aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 rounded-xl bg-card/95"
            onClick={locate}
            disabled={locating}
            aria-label="Centrer sur ma position actuelle"
          >
            {locating ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <LocateFixed aria-hidden />
            )}
          </Button>
        </div>
      </div>

      <footer className="border-t border-foreground/10 p-4">
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <MapPin className="size-3.5 text-brand" aria-hidden />
          {center.latitude.toFixed(5)}, {center.longitude.toFixed(5)}
        </p>
        <Button
          variant="brand"
          size="xl"
          className="mt-3 w-full rounded-full"
          onClick={() => onConfirm(center)}
        >
          Valider cette position
        </Button>
      </footer>
    </div>
  );
}
