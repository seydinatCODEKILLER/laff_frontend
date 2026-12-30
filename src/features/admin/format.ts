const percent = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0 });

export const formatPercent = (ratio: number | null) =>
  ratio === null ? "—" : percent.format(ratio);

export const formatAmount = (value: number | null) =>
  value === null ? "—" : `${Math.round(value).toLocaleString("fr-FR")} FCFA`;

export function formatDuration(minutes: number | null) {
  if (minutes === null) return "—";
  const total = Math.round(minutes);
  if (total < 60) return `${total} min`;
  return `${Math.floor(total / 60)} h ${String(total % 60).padStart(2, "0")}`;
}

const date = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Dakar",
});
export const formatJoined = (iso: string) => date.format(new Date(iso));
