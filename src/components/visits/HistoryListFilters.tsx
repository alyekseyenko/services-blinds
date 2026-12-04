"use client";

import { X } from "lucide-react";
import type { MapHistoryOutcome } from "@/lib/admin/mapHistoryStatus";
import { cn } from "@/lib/cn";
import {
  HISTORY_DATE_PRESET_OPTIONS,
  HISTORY_OUTCOME_OPTIONS,
  type HistoryDatePreset,
} from "@/lib/visits/historyFilters";
import { Input } from "@/components/ui/input";
import {
  HISTORY_CARD_DENSITY_OPTIONS,
  type HistoryCardDensity,
} from "@/lib/visits/historyLayout";

export interface HistoryListFiltersProps {
  datePreset: HistoryDatePreset;
  onDatePresetChange: (preset: HistoryDatePreset) => void;
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  outcomes: readonly MapHistoryOutcome[];
  onToggleOutcome: (outcome: MapHistoryOutcome) => void;
  onClear: () => void;
  resultCount?: number;
  totalCount?: number;
  /** Admin PC: 1 (largura total) a 4 cartões por linha. */
  density?: HistoryCardDensity;
  onDensityChange?: (density: HistoryCardDensity) => void;
}

function outcomeTone(value: MapHistoryOutcome, selected: boolean): string {
  if (value === "completed") {
    return selected
      ? "border-success-solid bg-success-surface text-success-fg"
      : "border-border bg-card text-muted-foreground";
  }
  if (value === "incomplete") {
    return selected
      ? "border-warning-solid bg-warning-surface text-warning-fg"
      : "border-border bg-card text-muted-foreground";
  }
  return selected
    ? "border-danger-solid bg-danger-surface text-danger-fg"
    : "border-border bg-card text-muted-foreground";
}

const chipClass =
  "min-h-11 shrink-0 rounded-lg border px-2.5 text-xs font-black uppercase tracking-wide";

export function HistoryListFilters({
  datePreset,
  onDatePresetChange,
  from,
  to,
  onFromChange,
  onToChange,
  outcomes,
  onToggleOutcome,
  onClear,
  resultCount,
  totalCount,
  density,
  onDensityChange,
}: HistoryListFiltersProps) {
  const showFrom = datePreset === "from" || datePreset === "between";
  const showTo = datePreset === "between";
  const hasActive =
    datePreset !== "all" || outcomes.length > 0 || Boolean(from) || Boolean(to);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {HISTORY_DATE_PRESET_OPTIONS.map((opt) => {
          const active = datePreset === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onDatePresetChange(opt.value)}
              className={cn(
                chipClass,
                active
                  ? "border-border-strong bg-neon text-neon-foreground"
                  : "border-border bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          );
        })}
        <span className="hidden h-5 w-px bg-border sm:inline-block" aria-hidden />
        {HISTORY_OUTCOME_OPTIONS.map((item) => {
          const selected = outcomes.includes(item.value);
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onToggleOutcome(item.value)}
              className={cn(chipClass, outcomeTone(item.value, selected))}
              aria-pressed={selected}
            >
              {item.label}
            </button>
          );
        })}
        {hasActive ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            Limpar
          </button>
        ) : null}
        {onDensityChange && density ? (
          <div
            className="ml-auto flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Cartões por linha"
          >
            <span className="hidden text-xs font-black uppercase tracking-wider text-muted-foreground sm:inline">
              Por linha
            </span>
            {HISTORY_CARD_DENSITY_OPTIONS.map((opt) => {
              const active = density === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  title={opt.hint}
                  aria-label={opt.hint}
                  aria-pressed={active}
                  onClick={() => onDensityChange(opt.value)}
                  className={cn(
                    "min-h-11 min-w-11 rounded-lg border px-2 text-xs font-black",
                    active
                      ? "border-border-strong bg-ink text-ink-foreground"
                      : "border-border bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        ) : null}
        {typeof resultCount === "number" ? (
          <p className="text-xs font-semibold text-muted-foreground">
            {typeof totalCount === "number" && resultCount !== totalCount
              ? `${resultCount} de ${totalCount} ${totalCount === 1 ? "registo" : "registos"}`
              : `${resultCount} ${resultCount === 1 ? "registo" : "registos"}`}
          </p>
        ) : null}
      </div>

      {showFrom || showTo ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {showFrom ? (
            <Input
              type="date"
              label={datePreset === "from" ? "Desde" : "De"}
              value={from}
              onChange={(event) => onFromChange(event.target.value)}
            />
          ) : null}
          {showTo ? (
            <Input
              type="date"
              label="Até"
              value={to}
              onChange={(event) => onToChange(event.target.value)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
