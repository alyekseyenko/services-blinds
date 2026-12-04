"use client";

import { ExternalLink } from "lucide-react";
import type { MeasurementSheetListEntry } from "@/lib/measurements/types";

function quotePublicBase(): string {
  return (process.env.NEXT_PUBLIC_QUOTING_URL || "").replace(/\/$/, "");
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

export function AdminMeasurementQuoteActions({ item }: { item: MeasurementSheetListEntry }) {
  const base = quotePublicBase();
  if (!base) return null;

  const href = item.quoteBudgetUrl
    ? item.quoteBudgetUrl
    : `${base}/?measurement_sheet_id=${encodeURIComponent(item.sheetId)}`;

  const hasBudget = Boolean(item.quoteBudgetId);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary bg-primary/10 px-3 text-xs font-black uppercase tracking-wide text-primary-ink"
    >
      <ExternalLink className="h-4 w-4" aria-hidden />
      {hasBudget ? "Abrir orçamento" : "Orçamentar"}
    </a>
  );
}