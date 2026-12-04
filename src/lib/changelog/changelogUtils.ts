import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import type { ChangelogCategory, ChangelogEntry, ChangelogSystem } from "./schema";

const CANONICAL_ORDER = CHANGELOG_ENTRIES.map((e) => e.id);

const MONTH_NAMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/** Dia civil em pt-PT (ex.: «4 de dezembro 2026»). */
export function formatChangelogDayLabel(dateIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!match) return dateIso;
  const year = match[1];
  const day = Number.parseInt(match[3], 10);
  const monthIndex = Number.parseInt(match[2], 10) - 1;
  const month = MONTH_NAMES_PT[monthIndex] ?? match[2];
  return `${day} de ${month} ${year}`;
}

export function changelogTimelineCompare(
  a: ChangelogEntry,
  b: ChangelogEntry,
  sourceOrder: readonly string[] = CANONICAL_ORDER
): number {
  const dateCmp = b.date.localeCompare(a.date);
  if (dateCmp !== 0) return dateCmp;
  const ia = sourceOrder.indexOf(a.id);
  const ib = sourceOrder.indexOf(b.id);
  if (ia >= 0 && ib >= 0) return ia - ib;
  return a.id.localeCompare(b.id);
}

/** Mais recente primeiro; no mesmo dia mantém a ordem do registo em `entries.ts`. */
export function sortChangelogForTimeline(
  entries: ChangelogEntry[],
  sourceOrder: readonly string[] = CANONICAL_ORDER
): ChangelogEntry[] {
  return [...entries].sort((a, b) => changelogTimelineCompare(a, b, sourceOrder));
}

export function formatChangelogMonthYear(dateIso: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(dateIso);
  if (!match) return dateIso;
  const year = match[1];
  const monthIndex = Number.parseInt(match[2], 10) - 1;
  const month = MONTH_NAMES_PT[monthIndex] ?? match[2];
  return `${month} ${year}`;
}

export function groupChangelogByMonth(entries: ChangelogEntry[]): Array<{
  monthKey: string;
  label: string;
  entries: ChangelogEntry[];
}> {
  const ordered = sortChangelogForTimeline(entries);
  const map = new Map<string, ChangelogEntry[]>();
  for (const entry of ordered) {
    const monthKey = entry.date.slice(0, 7);
    const bucket = map.get(monthKey) ?? [];
    bucket.push(entry);
    map.set(monthKey, bucket);
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, group]) => ({
      monthKey,
      label: formatChangelogMonthYear(`${monthKey}-01`),
      entries: group,
    }));
}

export function groupChangelogByDay(entries: ChangelogEntry[]): Array<{
  dayKey: string;
  label: string;
  entries: ChangelogEntry[];
}> {
  const ordered = sortChangelogForTimeline(entries);
  const map = new Map<string, ChangelogEntry[]>();
  for (const entry of ordered) {
    const bucket = map.get(entry.date) ?? [];
    bucket.push(entry);
    map.set(entry.date, bucket);
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([dayKey, group]) => ({
      dayKey,
      label: formatChangelogDayLabel(dayKey),
      entries: group,
    }));
}

export const CHANGELOG_SYSTEM_LABEL: Record<ChangelogEntry["system"], string> = {
  app: "App Técnicos",
  twenty: "Twenty CRM",
  both: "App + Twenty",
};

export const CHANGELOG_CATEGORY_LABEL: Record<ChangelogEntry["category"], string> = {
  novidade: "Nova função",
  melhoria: "Melhoria",
  correcao: "Correção (bug)",
};

export const CHANGELOG_CATEGORY_CHIP_CLASS: Record<ChangelogEntry["category"], string> = {
  novidade: "ds-chip-success",
  melhoria: "ds-chip-info",
  correcao: "ds-chip-warning",
};

export const CHANGELOG_CATEGORY_ORDER: ChangelogCategory[] = [
  "novidade",
  "melhoria",
  "correcao",
];

export function groupChangelogByCategory(entries: ChangelogEntry[]): Array<{
  category: ChangelogCategory;
  label: string;
  entries: ChangelogEntry[];
}> {
  return CHANGELOG_CATEGORY_ORDER.map((category) => ({
    category,
    label: CHANGELOG_CATEGORY_LABEL[category],
    entries: entries.filter((e) => e.category === category),
  })).filter((g) => g.entries.length > 0);
}

export function filterChangelogEntries(
  entries: ChangelogEntry[],
  options: {
    system?: ChangelogSystem | "all";
    category?: ChangelogCategory | "all";
    query?: string;
  }
): ChangelogEntry[] {
  const q = options.query?.trim().toLowerCase() ?? "";
  return entries.filter((entry) => {
    if (options.system && options.system !== "all") {
      if (options.system === "app" && entry.system !== "app" && entry.system !== "both") {
        return false;
      }
      if (options.system === "twenty" && entry.system !== "twenty" && entry.system !== "both") {
        return false;
      }
    }
    if (options.category && options.category !== "all" && entry.category !== options.category) {
      return false;
    }
    if (!q) return true;
    const haystack = [entry.title, entry.summary, ...entry.highlights].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

export function countUnreadChangelogEntries(
  entries: ChangelogEntry[],
  lastSeenId: string | null
): number {
  if (entries.length === 0) return 0;
  if (!lastSeenId) return entries.length;
  const seenIndex = entries.findIndex((e) => e.id === lastSeenId);
  if (seenIndex === -1) return entries.length;
  return seenIndex;
}

export function isChangelogEntryUnread(
  entry: ChangelogEntry,
  entries: ChangelogEntry[],
  lastSeenIdAtOpen: string | null
): boolean {
  if (!lastSeenIdAtOpen) return true;
  const seenIndex = entries.findIndex((e) => e.id === lastSeenIdAtOpen);
  if (seenIndex === -1) return true;
  const entryIndex = entries.findIndex((e) => e.id === entry.id);
  return entryIndex >= 0 && entryIndex < seenIndex;
}