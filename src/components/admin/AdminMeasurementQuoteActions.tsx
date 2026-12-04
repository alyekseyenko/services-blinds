"use client";

import { ExternalLink } from "lucide-react";
import type { MeasurementSheetListEntry } from "@/lib/measurements/types";

function quotePublicBase(): string {
  return (process.env.NEXT_PUBLIC_QUOTING_URL || "").replace(/\/$/, "");
}

export function measurementQuoteActionLink(
  item: MeasurementSheetListEntry
): { href: string; label: string } | null {
  const base = quotePublicBase();
  if (!base) return null;
  const hasBudget = Boolean(item.quoteBudgetId);
  return {
    href: item.quoteBudgetUrl
      ? item.quoteBudgetUrl
      : `${base}/?measurement_sheet_id=${encodeURIComponent(item.sheetId)}`,
    label: hasBudget ? "Abrir orçamento" : "Orçamentar",
  };
}

export function formatQuoteStatusLabel(item: MeasurementSheetListEntry): string {
  if (!item.quoteBudgetNumber) return "Sem orçamento";
  const stale =
    item.quoteSheetVersion != null && item.version > item.quoteSheetVersion
      ? ` (v${item.quoteSheetVersion} — medição em v${item.version})`
      : "";
  if (item.quoteBudgetStatus === "draft") return `Rascunho ${item.quoteBudgetNumber}${stale}`;
  return `${item.quoteBudgetNumber}${stale}`;
}

export function AdminMeasurementQuoteActions({
  item,
  compact = false,
}: {
  item: MeasurementSheetListEntry;
  compact?: boolean;
}) {
  const action = measurementQuoteActionLink(item);
  if (!action) return null;
  const { href, label } = action;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className={
        compact
          ? "inline-flex min-h-12 max-w-[9.5rem] items-center justify-center gap-1.5 truncate rounded-xl border-2 border-primary bg-primary/10 px-2.5 text-xs font-black uppercase tracking-wide text-primary-ink"
          : "inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary bg-primary/10 px-3 text-xs font-black uppercase tracking-wide text-primary-ink"
      }
    >
      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
      <span className="truncate">{label}</span>
    </a>
  );
}