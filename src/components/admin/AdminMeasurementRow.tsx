"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, MapPin, MoreHorizontal, RotateCcw, Trash2 } from "lucide-react";
import { buildAgendaNotificationDeepLink } from "@/lib/agenda/desktopNotifications";
import type { MeasurementSheetListEntry } from "@/lib/measurements/types";
import { formatMeasurementTotalPriceEur } from "@/lib/measurements/measurementPriceTotal";
import {
  isMeasurementSheetPrinted,
} from "@/lib/measurements/printStatus";
import { appendMeasurementSheetDeParam } from "@/lib/measurements/sheetPageBack";
import { cn } from "@/lib/cn";
import {
  formatQuoteStatusLabel,
  measurementQuoteActionLink,
} from "@/components/admin/AdminMeasurementQuoteActions";
import { useBackToClose } from "@/hooks/useBackToClose";

function formatListDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function daysUntilPurge(deletedAt?: string | null): number | null {
  if (!deletedAt) return null;
  const end = new Date(deletedAt).getTime() + 90 * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000)));
}

function RowActionsMenu(props: {
  clientName: string;
  sheetHref?: string;
  mapHref?: string;
  quoteHref?: string;
  quoteLabel?: string;
  destructiveLabel: string;
  destructive: boolean;
  onDestructive: () => void;
  destructivePending: boolean;
}) {
  const [open, setOpen] = useState(false);
  useBackToClose(open, () => setOpen(false), `admin-measurement-menu-${props.clientName}`);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-border bg-card text-muted-foreground hover:text-foreground"
        aria-label={`Mais ações para ${props.clientName}`}
        aria-expanded={open}
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden />
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[60] cursor-default bg-transparent"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          />
          <ul
            role="menu"
            className="absolute right-0 top-[calc(100%+0.25rem)] z-[61] min-w-[12rem] rounded-xl border-2 border-border bg-card py-1 shadow-lg"
          >
            {props.sheetHref ? (
              <li role="none">
                <Link
                  role="menuitem"
                  href={props.sheetHref}
                  className="flex min-h-12 items-center gap-2 px-3 text-sm font-bold text-foreground hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Abrir ficha
                </Link>
              </li>
            ) : null}
            {props.quoteHref && props.quoteLabel ? (
              <li role="none">
                <a
                  role="menuitem"
                  href={props.quoteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 px-3 text-sm font-bold text-primary-ink hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  {props.quoteLabel}
                </a>
              </li>
            ) : null}
            {props.mapHref ? (
              <li role="none">
                <Link
                  role="menuitem"
                  href={props.mapHref}
                  className="flex min-h-12 items-center gap-2 px-3 text-sm font-bold text-foreground hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  <MapPin className="h-4 w-4" aria-hidden />
                  Abrir no painel
                </Link>
              </li>
            ) : null}
            <li role="none">
              <button
                type="button"
                role="menuitem"
                disabled={props.destructivePending}
                onClick={() => {
                  setOpen(false);
                  props.onDestructive();
                }}
                className={cn(
                  "flex min-h-12 w-full items-center gap-2 px-3 text-left text-sm font-bold disabled:opacity-50",
                  props.destructive ? "text-danger-fg hover:bg-danger-surface" : "text-primary-ink hover:bg-muted"
                )}
              >
                {props.destructivePending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : props.destructive ? (
                  <Trash2 className="h-4 w-4" aria-hidden />
                ) : (
                  <RotateCcw className="h-4 w-4" aria-hidden />
                )}
                {props.destructiveLabel}
              </button>
            </li>
          </ul>
        </>
      ) : null}
    </div>
  );
}

export function AdminMeasurementsTableHeader({
  selectionMode,
  allVisibleSelected,
  onToggleAllVisible,
}: {
  selectionMode: boolean;
  allVisibleSelected: boolean;
  onToggleAllVisible: (checked: boolean) => void;
}) {
  return (
    <div className="hidden border-b border-border bg-muted/50 px-3 py-2 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_minmax(0,1fr)_5rem_6.5rem_4rem] lg:items-center lg:gap-3">
      <span className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
        {selectionMode ? (
          <label className="flex min-h-12 min-w-12 shrink-0 items-center justify-center">
            <span className="sr-only">Selecionar visíveis</span>
            <input
              type="checkbox"
              className="h-5 w-5 accent-primary"
              checked={allVisibleSelected}
              onChange={(e) => onToggleAllVisible(e.target.checked)}
            />
          </label>
        ) : null}
        Obra
      </span>
      <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Estado</span>
      <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Técnico / data</span>
      <span className="text-right text-xs font-black uppercase tracking-wider text-muted-foreground">Qtd.</span>
      <span className="text-right text-xs font-black uppercase tracking-wider text-muted-foreground">Total</span>
      <span className="text-right text-xs font-black uppercase tracking-wider text-muted-foreground">Ações</span>
    </div>
  );
}

export function AdminMeasurementRow(props: {
  item: MeasurementSheetListEntry;
  mode: "ativas" | "apagadas";
  selectionMode: boolean;
  checked: boolean;
  onToggleSelect: () => void;
  onDeleteOrRestore: () => void;
  deletePending: boolean;
}) {
  const { item, mode } = props;
  const printed = isMeasurementSheetPrinted(item.printedAt);
  const sheetHref =
    mode === "ativas" ? appendMeasurementSheetDeParam(`/medicoes/${item.sheetId}`, "lista") : undefined;
  const mapHref =
    mode === "ativas"
      ? buildAgendaNotificationDeepLink("admin", { opportunityId: item.opportunityId })
      : undefined;
  const purgeDays = daysUntilPurge(item.deletedAt);
  const quoteAction = mode === "ativas" ? measurementQuoteActionLink(item) : null;

  const obraMeta = [
    item.nsi ? `NSI ${item.nsi}` : "Sem NSI",
    `v${item.version}`,
    item.address?.trim() || "—",
  ].join(" · ");

  const subMetaDeleted =
    mode === "apagadas" && purgeDays != null
      ? `${purgeDays} dias para apagar de vez${item.deletedByName ? ` · ${item.deletedByName}` : ""}`
      : null;

  const content = (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 px-3 py-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_minmax(0,1fr)_5rem_6.5rem_4rem] lg:items-center lg:gap-3",
        props.checked && "bg-primary-surface/30"
      )}
    >
      <div className="flex min-w-0 items-start gap-2 lg:col-span-1">
        {props.selectionMode ? (
          <label className="flex min-h-12 min-w-12 shrink-0 items-center justify-center pt-0.5">
            <input
              type="checkbox"
              className="h-5 w-5 accent-primary"
              checked={props.checked}
              aria-label={`Selecionar ${item.clientName}`}
              onChange={(e) => {
                e.stopPropagation();
                props.onToggleSelect();
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </label>
        ) : null}
        <div className="min-w-0 flex-1">
          {sheetHref ? (
            <Link href={sheetHref} className="block min-w-0 hover:underline">
              <p className="truncate text-sm font-black text-foreground">{item.clientName}</p>
            </Link>
          ) : (
            <p className="truncate text-sm font-black text-foreground">{item.clientName}</p>
          )}
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-muted-foreground">{obraMeta}</p>
          {subMetaDeleted ? (
            <p className="mt-0.5 text-xs font-bold text-warning-fg">{subMetaDeleted}</p>
          ) : null}
        </div>
      </div>

      <StatusBadges mode={mode} printed={printed} item={item} className="lg:col-start-2" />

      <TechDateCell
        technicianName={item.technicianName}
        createdAt={item.createdAt}
        className="hidden lg:block lg:col-start-3"
      />
      <TechDateCell
        technicianName={item.technicianName}
        createdAt={item.createdAt}
        className="lg:hidden"
      />

      <p className="text-xs font-bold text-muted-foreground lg:text-right">
        <span className="font-black uppercase tracking-wider text-muted-foreground lg:hidden">Qtd. </span>
        {item.groupCount} prod. · {item.unitCount} un.
      </p>

      <p className="ds-num text-sm font-black text-primary-ink lg:text-right">
        <span className="text-xs font-black uppercase tracking-wider text-muted-foreground lg:hidden">
          Total{" "}
        </span>
        {item.totalPriceEur != null ? formatMeasurementTotalPriceEur(item.totalPriceEur) : "—"}
      </p>

      <div className="flex items-center justify-end lg:col-start-6">
        <RowActionsMenu
          clientName={item.clientName}
          sheetHref={sheetHref}
          mapHref={mapHref}
          quoteHref={quoteAction?.href}
          quoteLabel={quoteAction?.label}
          destructive={mode !== "apagadas"}
          destructiveLabel={mode === "apagadas" ? "Recuperar" : "Apagar medições"}
          destructivePending={props.deletePending}
          onDestructive={props.onDeleteOrRestore}
        />
      </div>
    </div>
  );

  return <div className="border-b border-border last:border-b-0">{content}</div>;
}

function StatusBadges({
  mode,
  printed,
  item,
  className,
}: {
  mode: "ativas" | "apagadas";
  printed: boolean;
  item: MeasurementSheetListEntry;
  className?: string;
}) {
  if (mode !== "ativas") {
    return <div className={cn("min-w-0", className)} />;
  }
  return (
    <div className={cn("flex min-w-0 flex-wrap gap-1.5", className)}>
      <span
        className={cn(
          "rounded-lg border px-2 py-0.5 text-xs font-black",
          printed
            ? "border-success-border bg-success-surface text-success-fg"
            : "border-border bg-muted text-muted-foreground"
        )}
      >
        {printed ? "Impressa" : "Por imprimir"}
      </span>
      <span className="max-w-full truncate rounded-lg border border-info-border bg-info-surface px-2 py-0.5 text-xs font-black text-info-fg">
        {formatQuoteStatusLabel(item)}
      </span>
    </div>
  );
}

function TechDateCell({
  technicianName,
  createdAt,
  className,
}: {
  technicianName?: string | null;
  createdAt: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="truncate text-xs font-bold text-foreground">{technicianName || "—"}</p>
      <p className="text-xs font-medium text-muted-foreground">{formatListDate(createdAt)}</p>
    </div>
  );
}