"use client";

import { useSyncExternalStore } from "react";

/** Une seconde écoulée = un nouvel « instantané » : React ne redessine qu'à ce rythme */
function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
const nowInSeconds = () => Math.floor(Date.now() / 1000);

/** Temps restant avant l'expiration d'une proposition, mis à jour chaque seconde */
export function Countdown({ until }: { until: string }) {
  // 0 côté serveur : on affiche des points de suspension jusqu'à l'hydratation
  const now = useSyncExternalStore(subscribe, nowInSeconds, () => 0);
  if (now === 0) return <span aria-hidden>…</span>;

  const left = Math.max(0, Math.floor(new Date(until).getTime() / 1000) - now);
  if (left === 0) return <span>Expirée</span>;
  return (
    <span className="tabular-nums">
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
