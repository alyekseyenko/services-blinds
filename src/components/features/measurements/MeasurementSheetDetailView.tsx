"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { MeasurementSheet } from "@/lib/schemas/measurementSheet";
import { useToast } from "@/components/ui/ToastContext";
import { toUserMessage } from "@/lib/userMessages";
import { Panel } from "@/components/ui/Panel";
import { adminFullBleedShell } from "@/lib/admin/fullBleedShell";
import { updateMeasurementSheetPricesAction } from "@/actions/measurements-actions";
import { AdminMeasurementRevision } from "@/components/features/measurements/AdminMeasurementRevision";
import { MeasurementSheetPriceBar } from "@/components/features/measurements/MeasurementSheetPriceBar";
import { MeasurementSheetGroupPanels } from "@/components/features/measurements/MeasurementSheetGroupPanels";
import { useMeasurementSheetPriceDirtyGuard } from "@/hooks/useMeasurementSheetPriceDirtyGuard";
import {
  MeasurementSheetToolbar,
  type MeasurementExportKind,
} from "@/components/features/measurements/MeasurementSheetToolbar";
import { MeasurementSheetSummaryPanel } from "@/components/features/measurements/MeasurementSheetSummaryPanel";

type Props = {
  sheet: MeasurementSheet;
  highlightLineId?: string;
  exportOpportunityId: string;
  versionOptions?: Array<{ sheetId: string; version: number; label: string }>;
  onSelectVersion?: (version: number) => void;
  canEditPrices?: boolean;
  onPricesSaved?: () => void;
  onPriceDirtyChange?: (dirty: boolean) => void;
  embedded?: boolean;
  phoneLayout?: boolean;
};

async function downloadExport(
  opportunityId: string,
  format: MeasurementExportKind,
  version?: number | null
) {
  const layout = format === "pdf-portrait" ? "portrait" : "landscape";
  const fileFormat = format === "xlsx" ? "xlsx" : "pdf";
  const versionQuery =
    version != null && version > 0 ? `&version=${encodeURIComponent(String(version))}` : "";
  const res = await fetch(
    `/api/opportunities/${encodeURIComponent(opportunityId)}/measurements/export?format=${fileFormat}&layout=${layout}${versionQuery}`,
    { credentials: "include" }
  );
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || `Falha ao exportar (${res.status}).`);
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] || `Medicoes.${fileFormat}`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function MeasurementSheetDetailView({
  sheet,
  highlightLineId,
  exportOpportunityId,
  versionOptions,
  onSelectVersion,
  canEditPrices = false,
  onPricesSaved,
  onPriceDirtyChange,
  embedded = false,
  phoneLayout = false,
}: Props) {
  const toast = useToast();
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({});
  const [exporting, setExporting] = useState<MeasurementExportKind | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingPrices, setSavingPrices] = useState(false);
  const [editingMeasurements, setEditingMeasurements] = useState(false);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const group of sheet.groups) {
      for (const row of group.rows) {
        if (row.lineId) {
          next[row.lineId] = row.price ?? "";
        }
      }
    }
    setPriceDrafts(next);
  }, [sheet]);

  const totalUnits = useMemo(
    () => sheet.groups.reduce((acc, g) => acc + g.rows.reduce((s, r) => s + r.qty, 0), 0),
    [sheet.groups]
  );

  useEffect(() => {
    const initial: Record<number, boolean> = {};
    sheet.groups.forEach((_, i) => {
      initial[i] = phoneLayout ? i === 0 : true;
    });
    setOpenGroups(initial);
  }, [sheet.groups, phoneLayout]);

  useEffect(() => {
    if (!highlightLineId) return;
    const groupIndex = sheet.groups.findIndex((g) =>
      g.rows.some((r) => r.lineId === highlightLineId)
    );
    if (groupIndex >= 0) {
      setOpenGroups((prev) => ({ ...prev, [groupIndex]: true }));
      requestAnimationFrame(() => {
        const el = document.getElementById(`measurement-line-${highlightLineId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [highlightLineId, sheet.groups]);

  const isLatestVersion = useMemo(() => {
    if (!versionOptions?.length || sheet.version == null) return true;
    return sheet.version >= Math.max(...versionOptions.map((opt) => opt.version));
  }, [sheet.version, versionOptions]);

  const priceDirty = useMemo(() => {
    if (!canEditPrices) return false;
    for (const group of sheet.groups) {
      for (const row of group.rows) {
        if (!row.lineId) continue;
        const draft = priceDrafts[row.lineId] ?? "";
        const saved = row.price ?? "";
        if (draft.trim() !== saved.trim()) return true;
      }
    }
    return false;
  }, [canEditPrices, sheet.groups, priceDrafts]);

  const { confirmDiscard } = useMeasurementSheetPriceDirtyGuard(priceDirty);

  useEffect(() => {
    onPriceDirtyChange?.(priceDirty);
  }, [priceDirty, onPriceDirtyChange]);

  const handleSavePrices = useCallback(async () => {
    if (!canEditPrices || !sheet.sheetId) return;
    setSavingPrices(true);
    try {
      const updates = Object.entries(priceDrafts)
        .filter(([lineId]) => lineId)
        .map(([lineId, price]) => ({ lineId, price }));
      const result = await updateMeasurementSheetPricesAction(sheet.sheetId, updates);
      if (!result.success) {
        toast.error("Erro ao guardar", result.error || "Não foi possível guardar os preços.");
        return;
      }
      toast.success("Preços guardados", "Os valores foram atualizados na ficha.");
      onPricesSaved?.();
    } catch (e: unknown) {
      toast.error("Erro ao guardar", toUserMessage(e, "Não foi possível guardar os preços."));
    } finally {
      setSavingPrices(false);
    }
  }, [canEditPrices, sheet.sheetId, priceDrafts, toast, onPricesSaved]);

  const handleExport = useCallback(
    async (format: MeasurementExportKind) => {
      if (!(await confirmDiscard())) return;
      setExporting(format);
      try {
        await downloadExport(exportOpportunityId, format, sheet.version);
        const title =
          format === "xlsx"
            ? "Excel gerado"
            : format === "pdf-portrait"
              ? "PDF vertical gerado"
              : "PDF horizontal gerado";
        toast.success(title, "O ficheiro foi descarregado.");
      } catch (e: unknown) {
        toast.error("Erro na exportação", toUserMessage(e, "Não foi possível exportar."));
      } finally {
        setExporting(null);
      }
    },
    [confirmDiscard, exportOpportunityId, sheet.version, toast]
  );

  const handleSelectVersionGuarded = useCallback(
    async (nextVersion: number) => {
      if (!onSelectVersion) return;
      if (!(await confirmDiscard())) return;
      onSelectVersion(nextVersion);
    },
    [confirmDiscard, onSelectVersion]
  );

  const startEditMeasurements = useCallback(async () => {
    if (!(await confirmDiscard())) return;
    setEditingMeasurements(true);
  }, [confirmDiscard]);

  const showPriceBar = canEditPrices && !phoneLayout && !editingMeasurements;
  const showAdminToolbar = !phoneLayout && !editingMeasurements;
  const versionSelectOptions = versionOptions?.map((opt) => ({
    version: opt.version,
    label: opt.label,
  }));

  return (
    <div
      className={`mx-auto w-full max-w-7xl ${
        embedded ? "flex flex-col gap-5" : adminFullBleedShell.content
      } ${priceDirty && showPriceBar ? "pb-28" : ""}`}
    >
      {showAdminToolbar && sheet.sheetId ? (
        <MeasurementSheetToolbar
          sheetId={sheet.sheetId}
          printedAtIso={sheet.printedAtIso}
          printedByName={sheet.printedByName}
          canMarkPrint={canEditPrices}
          onPrintUpdated={() => onPricesSaved?.()}
          versionOptions={versionSelectOptions}
          currentVersion={sheet.version}
          onSelectVersion={(v) => void handleSelectVersionGuarded(v)}
          canEditMeasurements={canEditPrices && isLatestVersion}
          onEditMeasurements={() => void startEditMeasurements()}
          exporting={exporting}
          onExport={(kind) => void handleExport(kind)}
        />
      ) : null}

      {phoneLayout && versionOptions && versionOptions.length > 1 && onSelectVersion ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {versionOptions.map((opt) => (
            <button
              key={opt.version}
              type="button"
              onClick={() => void handleSelectVersionGuarded(opt.version)}
              className={`min-h-12 shrink-0 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${
                sheet.version === opt.version
                  ? "border-primary-ink bg-primary-surface text-primary-ink"
                  : "border-border bg-card text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}

      {!editingMeasurements && sheet.generalNotes?.trim() ? (
        <Panel className="border-l-4 border-l-primary-ink p-4">
          <p className="mb-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
            Notas gerais da obra
          </p>
          <p className="whitespace-pre-wrap text-sm font-bold text-foreground">{sheet.generalNotes}</p>
        </Panel>
      ) : null}

      {canEditPrices && isLatestVersion && !phoneLayout && editingMeasurements ? (
        <AdminMeasurementRevision
          opportunityId={exportOpportunityId}
          clientName={sheet.clientName}
          onCancel={() => setEditingMeasurements(false)}
          onSaved={() => {
            setEditingMeasurements(false);
            onPricesSaved?.();
          }}
        />
      ) : null}

      {editingMeasurements ? null : (
        <MeasurementSheetGroupPanels
          sheet={sheet}
          highlightLineId={highlightLineId}
          canEditPrices={canEditPrices}
          phoneLayout={phoneLayout}
          priceDrafts={priceDrafts}
          onPriceDraftChange={(lineId, value) =>
            setPriceDrafts((prev) => ({ ...prev, [lineId]: value }))
          }
          openGroups={openGroups}
          onToggleGroup={(index) => setOpenGroups((prev) => ({ ...prev, [index]: !prev[index] }))}
        />
      )}

      {!editingMeasurements ? (
        <MeasurementSheetSummaryPanel sheet={sheet} phoneLayout={phoneLayout} totalUnits={totalUnits} />
      ) : null}

      <MeasurementSheetPriceBar
        sheet={sheet}
        priceDrafts={priceDrafts}
        priceDirty={priceDirty}
        savingPrices={savingPrices}
        onSave={() => void handleSavePrices()}
        visible={showPriceBar}
        compact={!priceDirty}
      />
    </div>
  );
}