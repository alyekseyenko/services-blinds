"use client";

import { useState, type ReactNode } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { AdminManualMeasurementsTrigger } from "@/components/admin/AdminManualMeasurementsDialog";
import { cn } from "@/lib/cn";
import type { MeasurementPrintFilter } from "@/lib/measurements/printStatus";

export type MeasurementListMode = "ativas" | "apagadas";
export type MeasurementPriceFilter = "todas" | "sem-preco" | "com-preco";

function SegmentButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-10 shrink-0 rounded-md px-2.5 text-xs font-black uppercase tracking-wide",
        selected ? "bg-ink text-ink-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex min-w-0 flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/60 p-0.5"
      role="group"
      aria-label={label}
    >
      <span className="shrink-0 px-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

const PRICE_LABELS: Record<MeasurementPriceFilter, string> = {
  todas: "Todas (preço)",
  "sem-preco": "Sem preço",
  "com-preco": "Com preço",
};

const PRINT_LABELS: Record<MeasurementPrintFilter, string> = {
  todas: "Todas (impressão)",
  "por-imprimir": "Por imprimir",
  impressas: "Impressas",
};

export function AdminMeasurementsListFilters(props: {
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  mode: MeasurementListMode;
  priceFilter: MeasurementPriceFilter;
  onPriceFilterChange: (value: MeasurementPriceFilter) => void;
  printFilter: MeasurementPrintFilter;
  onPrintFilterChange: (value: MeasurementPrintFilter) => void;
  onInsertClick: () => void;
  selectionMode: boolean;
  onSelectionModeChange: (active: boolean) => void;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersDirty = props.priceFilter !== "todas" || props.printFilter !== "todas";

  const clearSecondaryFilters = () => {
    props.onPriceFilterChange("todas");
    props.onPrintFilterChange("todas");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Pesquisar medições</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={props.search}
            onChange={(e) => props.onSearchChange(e.target.value)}
            placeholder="Pesquisar por cliente, NSI, morada ou técnico…"
            className="min-h-12 w-full rounded-lg border border-border bg-card pl-10 pr-3 text-sm font-medium"
            data-tour="admin-medicoes-search"
          />
        </label>
        <div className="flex shrink-0 flex-wrap gap-2">
          {props.mode === "ativas" ? (
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={cn(
                "inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-3 text-xs font-black uppercase tracking-wide",
                filtersDirty || filtersOpen
                  ? "border-primary-ink bg-primary-surface text-primary-ink"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filtros
              {filtersDirty ? (
                <span className="rounded-full bg-primary-ink px-1.5 py-0.5 text-[10px] text-primary-foreground">
                  ·
                </span>
              ) : null}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => props.onSelectionModeChange(!props.selectionMode)}
            className={cn(
              "inline-flex min-h-12 items-center rounded-xl border-2 px-3 text-xs font-black uppercase tracking-wide",
              props.selectionMode
                ? "border-primary-ink bg-primary-surface text-primary-ink"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {props.selectionMode ? "A cancelar seleção" : "Selecionar"}
          </button>
          {props.mode === "ativas" ? (
            <AdminManualMeasurementsTrigger onClick={props.onInsertClick} disabled={props.loading} />
          ) : null}
        </div>
      </div>

      {props.mode === "ativas" && filtersDirty && !filtersOpen ? (
        <div className="flex flex-wrap items-center gap-2">
          {props.priceFilter !== "todas" ? (
            <button
              type="button"
              onClick={() => props.onPriceFilterChange("todas")}
              className="min-h-10 rounded-lg border border-border bg-muted px-2 text-xs font-bold text-foreground"
            >
              {PRICE_LABELS[props.priceFilter]} ×
            </button>
          ) : null}
          {props.printFilter !== "todas" ? (
            <button
              type="button"
              onClick={() => props.onPrintFilterChange("todas")}
              className="min-h-10 rounded-lg border border-border bg-muted px-2 text-xs font-bold text-foreground"
            >
              {PRINT_LABELS[props.printFilter]} ×
            </button>
          ) : null}
          <button
            type="button"
            onClick={clearSecondaryFilters}
            className="min-h-10 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            Limpar
          </button>
        </div>
      ) : null}

      {filtersOpen && props.mode === "ativas" ? (
        <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3">
          <div className="flex flex-wrap gap-2">
            <FilterGroup label="Preço">
              <SegmentButton
                selected={props.priceFilter === "todas"}
                onClick={() => props.onPriceFilterChange("todas")}
              >
                Todas
              </SegmentButton>
              <SegmentButton
                selected={props.priceFilter === "sem-preco"}
                onClick={() => props.onPriceFilterChange("sem-preco")}
              >
                Sem preço
              </SegmentButton>
              <SegmentButton
                selected={props.priceFilter === "com-preco"}
                onClick={() => props.onPriceFilterChange("com-preco")}
              >
                Com preço
              </SegmentButton>
            </FilterGroup>
            <FilterGroup label="Impressão">
              <SegmentButton
                selected={props.printFilter === "todas"}
                onClick={() => props.onPrintFilterChange("todas")}
              >
                Todas
              </SegmentButton>
              <SegmentButton
                selected={props.printFilter === "por-imprimir"}
                onClick={() => props.onPrintFilterChange("por-imprimir")}
              >
                Por imprimir
              </SegmentButton>
              <SegmentButton
                selected={props.printFilter === "impressas"}
                onClick={() => props.onPrintFilterChange("impressas")}
              >
                Impressas
              </SegmentButton>
            </FilterGroup>
          </div>
          {filtersDirty ? (
            <button
              type="button"
              onClick={clearSecondaryFilters}
              className="min-h-10 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-foreground"
            >
              Limpar filtros de preço e impressão
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}