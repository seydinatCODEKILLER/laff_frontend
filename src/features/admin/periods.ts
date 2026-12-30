export const STATS_PERIODS = [
  { value: "7d", label: "7 jours", days: 7 },
  { value: "30d", label: "30 jours", days: 30 },
  { value: "90d", label: "90 jours", days: 90 },
  { value: "all", label: "Depuis le début", days: null },
] as const;

export type StatsPeriod = (typeof STATS_PERIODS)[number]["value"];

export const DEFAULT_PERIOD: StatsPeriod = "30d";

export const parseStatsPeriod = (value?: string): StatsPeriod =>
  STATS_PERIODS.find((period) => period.value === value)?.value ?? DEFAULT_PERIOD;

/** Bornes AAAA-MM-JJ incluses, en UTC comme le backend ; vide pour « depuis le début » */
export function statsRange(period: StatsPeriod): { from?: string; to?: string } {
  const days = STATS_PERIODS.find((item) => item.value === period)?.days;
  if (!days) return {};
  const now = Date.now();
  const day = (time: number) => new Date(time).toISOString().slice(0, 10);
  return { from: day(now - (days - 1) * 86_400_000), to: day(now) };
}