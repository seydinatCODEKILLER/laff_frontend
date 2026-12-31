"use client";

import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { cn } from "@/lib/utils";

export interface MapPosition {
  latitude: number;
  longitude: number;
}

interface MapPickerProps {
  /** Position de l'épingle, ou null si aucune */
  value: MapPosition | null;
  onChange: (position: MapPosition | null) => void;
  /** Incrémenté par le parent pour recentrer la carte (ex. après une suggestion) */
  focusKey?: number;
  className?: string;
}

const DAKAR: [number, number] = [14.7167, -17.4677];

function ClickHandler({ onPick }: { onPick: (position: MapPosition) => void }) {
  useMapEvents({
    click: (event) => onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng }),
  });
  return null;
}

/** Recentre sur la position quand focusKey change — pas pendant le glissement de l'épingle */
function Focus({ position, focusKey }: { position: MapPosition | null; focusKey: number }) {
  const map = useMap();
  useEffect(() => {
    if (!position) return;
    map.setView([position.latitude, position.longitude], Math.max(map.getZoom(), 15));
    // Recentrer volontairement sur focusKey uniquement : ni pendant un drag, ni à chaque frappe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);
  return null;
}

export function MapPicker({ value, onChange, focusKey = 0, className }: MapPickerProps) {
  // Épingle dorée dessinée en SVG : pas d'image Leaflet à gérer au bundling
  const icon = useMemo(
    () =>
      divIcon({
        className: "laff-pin",
        html: [
          '<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">',
          '<path d="M16 38.5C16 38.5 29 24.2 29 14.4C29 6.8 23.3 1 16 1C8.7 1 3 6.8 3 14.4C3 24.2 16 38.5 16 38.5Z" fill="#ffc400" stroke="#0f1b2d" stroke-width="2"/>',
          '<circle cx="16" cy="14" r="5" fill="#0f1b2d"/>',
          "</svg>",
        ].join(""),
        iconSize: [32, 40],
        iconAnchor: [16, 38],
        popupAnchor: [0, -36],
      }),
    [],
  );

  return (
    <MapContainer
      center={value ? [value.latitude, value.longitude] : DAKAR}
      zoom={value ? 15 : 12}
      className={cn("isolate z-0 h-64 w-full rounded-xl", className)}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ClickHandler onPick={onChange} />
      <Focus position={value} focusKey={focusKey} />
      {value && (
        <Marker
          position={[value.latitude, value.longitude]}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = event.target.getLatLng();
              onChange({ latitude: lat, longitude: lng });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
