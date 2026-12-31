"use client";

import { MapPin, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { useAddressSearch } from "@/features/geo";
import type { GeoPlace } from "@/features/geo";
import { cn } from "@/lib/utils";

interface AddressAutocompleteProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  /** L'utilisateur a choisi une suggestion : le parent reçoit l'adresse ET la position */
  onSelectPlace: (place: GeoPlace) => void;
  invalid?: boolean;
  placeholder?: string;
}

export function AddressAutocomplete({
  id,
  value,
  onChange,
  onSelectPlace,
  invalid,
  placeholder,
}: AddressAutocompleteProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [debounced, setDebounced] = useState("");

  // Les frappes sont groupées : une requête au maximum toutes les 400 ms
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value.trim()), 400);
    return () => clearTimeout(timer);
  }, [value]);

  const search = useAddressSearch(debounced);
  const places = search.data ?? [];
  // isSuccess permet d'afficher aussi « Aucune adresse trouvée »
  const showList =
    open && debounced.length >= 3 && (search.isFetching || search.isError || search.isSuccess);

  function select(place: GeoPlace) {
    setOpen(false);
    onSelectPlace(place);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setHighlight((current) => {
        if (places.length === 0) return 0;
        const delta = event.key === "ArrowDown" ? 1 : -1;
        return (current + delta + places.length) % places.length;
      });
      return;
    }
    if (event.key === "Enter" && showList && places[highlight]) {
      event.preventDefault();
      select(places[highlight]);
      return;
    }
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        id={id}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        className="h-10 px-3 pr-10"
        value={value}
        aria-invalid={invalid}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && places[highlight] ? `${listboxId}-opt-${highlight}` : undefined
        }
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(true)}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget as Node)) setOpen(false);
        }}
      />
      <Search
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />

      {showList && (
        <ul
          role="listbox"
          id={listboxId}
          aria-label="Adresses suggérées"
          className="absolute inset-x-0 top-full z-1100 mt-1 max-h-72 overflow-auto rounded-xl border bg-popover p-1 shadow-lg"
        >
          {search.isFetching && places.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted-foreground" role="status">
              Recherche d&apos;adresse…
            </li>
          )}
          {!search.isFetching && search.isError && (
            <li className="px-3 py-2.5 text-sm text-muted-foreground" role="alert">
              Recherche indisponible. Placez l&apos;épingle directement sur la carte.
            </li>
          )}
          {!search.isFetching && !search.isError && places.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted-foreground" role="status">
              Aucune adresse trouvée. Placez l&apos;épingle directement sur la carte.
            </li>
          )}
          {places.map((place, index) => (
            <li
              key={place.id}
              role="option"
              aria-selected={index === highlight}
              id={`${listboxId}-opt-${index}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setHighlight(index)}
              onClick={() => select(place)}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 outline-none",
                index === highlight && "bg-muted",
              )}
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{place.label}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {place.secondary}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}