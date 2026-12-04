export const HISTORY_CARD_DENSITY_OPTIONS = [
  { value: 1, label: "1", hint: "Largura total" },
  { value: 2, label: "2", hint: "2 por linha" },
  { value: 3, label: "3", hint: "3 por linha" },
  { value: 4, label: "4", hint: "4 por linha" },
] as const;

export type HistoryCardDensity = (typeof HISTORY_CARD_DENSITY_OPTIONS)[number]["value"];

export const DEFAULT_HISTORY_CARD_DENSITY: HistoryCardDensity = 2;

export function parseHistoryCardDensity(raw: string | null | undefined): HistoryCardDensity {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (n === 1 || n === 2 || n === 3 || n === 4) return n;
  return DEFAULT_HISTORY_CARD_DENSITY;
}

export function historyCardGridClass(density: HistoryCardDensity): string {
  if (density === 1) return "grid grid-cols-1 gap-3";
  if (density === 3) return "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 xl:gap-4";
  if (density === 4) {
    return "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 xl:gap-4";
  }
  return "grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4";
}
