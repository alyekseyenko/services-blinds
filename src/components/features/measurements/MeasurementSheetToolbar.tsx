"use client";

import { useState } from "react";
import { ChevronDown, Download, FileText, Loader2, Pencil, Printer } from "lucide-react";
import { setMeasurementSheetPrintedAction } from "@/actions/measurements-actions";
import { useToast } from "@/components/ui/ToastContext";
import {
  formatMeasurementPrintLabel,
  isMeasurementSheetPrinted,
} from "@/lib/measurements/printStatus";
import { cn } from "@/lib/cn";
import { useBackToClose } from "@/hooks/useBackToClose";

export type MeasurementExportKind = "xlsx" | "pdf" | "pdf-portrait";

type Props = {
  sheetId: string;
  printedAtIso?: string;
  printedByName?: string;
  canMarkPrint: boolean;
  onPrintUpdated: () => void;
  versionOptions?: Array<{ version: number; label: string }>;
  currentVersion?: number | null;
  onSelectVersion?: (version: number) => void;
  canEditMeasurements: boolean;
  onEditMeasurements: () => void;
  exporting: MeasurementExportKind | null;
  onExport: (kind: MeasurementExportKind) => void;
};

export function MeasurementSheetToolbar({
  sheetId,
  printedAtIso,
  printedByName,
  canMarkPrint,
  onPrintUpdated,
  versionOptions,
  currentVersion,
  onSelectVersion,
  canEditMeasurements,
  onEditMeasurements,
  exporting,
  onExport,
}: Props) {
  const toast = useToast();
  const [exportOpen, setExportOpen] = useState(false);
  const [printSaving, setPrintSaving] = useState(false);
  useBackToClose(exportOpen, () => setExportOpen(false), "measurement-sheet-export");

  const printed = isMeasurementSheetPrinted(printedAtIso);
  const printTitle = formatMeasurementPrintLabel(printedAtIso, printedByName);

  const togglePrint = async () => {
    if (!canMarkPrint) return;
    setPrintSaving(true);
    const next = !printed;
    const result = await setMeasurementSheetPrintedAction(sheetId, next);
    setPrintSaving(false);
    if (!result.success) {
      toast.error("Impressão", result.error || "Não foi possível guardar.");
      return;
    }
    toast.success(
      next ? "Marcada como impressa" : "Marcada como por imprimir",
      "O estado ficou guardado na base de dados das medições."
    );
    onPrintUpdated();
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {versionOptions && versionOptions.length > 1 && onSelectVersion ? (
        <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 sm:max-w-xs">
          <span className="shrink-0 text-xs font-black uppercase tracking-wider text-muted-foreground">
            Versão
          </span>
          <select
            className="min-h-12 w-full rounded-xl border-2 border-border bg-card px-3 text-xs font-bold"
            value={currentVersion ?? versionOptions[0]?.version ?? ""}
            onChange={(e) => {
              const v = Number.parseInt(e.target.value, 10);
              if (Number.isFinite(v)) onSelectVersion(v);
            }}
          >
            {versionOptions.map((opt) => (
              <option key={opt.version} value={opt.version}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <div className="flex flex-wrap gap-2 sm:ml-auto">
        {canMarkPrint ? (
          <button
            type="button"
            onClick={() => void togglePrint()}
            disabled={printSaving}
            title={printTitle}
            className={cn(
              "inline-flex min-h-12 max-w-full items-center gap-2 rounded-xl border-2 px-3 text-xs font-black disabled:opacity-50",
              printed
                ? "border-border bg-muted text-foreground"
                : "border-success-border bg-success-surface text-success-fg"
            )}
          >
            {printSaving ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
            ) : (
              <Printer className="h-4 w-4 shrink-0" aria-hidden />
            )}
            <span className="truncate">{printed ? "Impressa" : "Por imprimir"}</span>
          </button>
        ) : null}

        {canEditMeasurements ? (
          <button
            type="button"
            onClick={onEditMeasurements}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border-strong bg-card px-3 text-xs font-black text-foreground"
          >
            <Pencil className="h-4 w-4" aria-hidden />
            Editar medições
          </button>
        ) : null}

        <div className="relative">
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            disabled={exporting !== null}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border bg-card px-3 text-xs font-black uppercase tracking-wide disabled:opacity-50"
            aria-expanded={exportOpen}
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            Exportar
            <ChevronDown className="h-4 w-4" aria-hidden />
          </button>
          {exportOpen ? (
            <>
              <button
                type="button"
                className="fixed inset-0 z-[60] cursor-default bg-transparent"
                aria-label="Fechar exportação"
                onClick={() => setExportOpen(false)}
              />
              <ul
                role="menu"
                className="absolute right-0 top-[calc(100%+0.25rem)] z-[61] min-w-[12rem] rounded-xl border-2 border-border bg-card py-1 shadow-lg"
              >
                {(
                  [
                    { kind: "xlsx" as const, label: "Excel (.xlsx)", icon: Download },
                    { kind: "pdf" as const, label: "PDF horizontal", icon: FileText },
                    { kind: "pdf-portrait" as const, label: "PDF vertical", icon: FileText },
                  ] as const
                ).map((item) => (
                  <li key={item.kind} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      disabled={exporting !== null}
                      onClick={() => {
                        setExportOpen(false);
                        onExport(item.kind);
                      }}
                      className="flex min-h-12 w-full items-center gap-2 px-3 text-left text-sm font-bold hover:bg-muted disabled:opacity-50"
                    >
                      <item.icon className="h-4 w-4" aria-hidden />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}