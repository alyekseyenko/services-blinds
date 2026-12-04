"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, RotateCcw, Ruler, Trash2 } from "lucide-react";
import {
  listMeasurementSheetsAction,
  listDeletedMeasurementSheetsAction,
  deleteAdminMeasurementSheetsAction,
  deleteAdminMeasurementSheetsBulkAction,
  restoreAdminMeasurementSheetsBulkAction,
} from "@/actions/measurements-actions";
import { useToast } from "@/components/ui/ToastContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import type { MeasurementSheetListEntry } from "@/lib/measurements/types";
import { Panel } from "@/components/ui/Panel";
import {
  filterSheetsByPrintState,
  type MeasurementPrintFilter,
} from "@/lib/measurements/printStatus";
import { adminFullBleedShell } from "@/lib/admin/fullBleedShell";
import { cn } from "@/lib/cn";
import { AdminManualMeasurementsDialog } from "@/components/admin/AdminManualMeasurementsDialog";
import {
  AdminMeasurementsListFilters,
  type MeasurementPriceFilter,
} from "@/components/admin/AdminMeasurementsListFilters";
import {
  AdminMeasurementRow,
  AdminMeasurementsTableHeader,
} from "@/components/admin/AdminMeasurementRow";

export default function AdminMeasurementsList() {
  const [items, setItems] = useState<MeasurementSheetListEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [mode, setMode] = useState<"ativas" | "apagadas">("ativas");
  const [selectionMode, setSelectionMode] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState<MeasurementPriceFilter>("todas");
  const [printFilter, setPrintFilter] = useState<MeasurementPrintFilter>("todas");
  const toast = useToast();
  const confirm = useConfirm();

  const load = useCallback(async (term: string) => {
    setLoading(true);
    setError(null);
    const res =
      mode === "apagadas"
        ? await listDeletedMeasurementSheetsAction(term.trim() || undefined)
        : await listMeasurementSheetsAction(term.trim() || undefined);
    if (!res.success) {
      setError(res.error || "Não foi possível carregar.");
      setItems([]);
    } else {
      setItems(res.data ?? []);
    }
    setLoading(false);
  }, [mode]);

  useEffect(() => {
    const t = window.setTimeout(() => setQuery(search), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    void load(query);
  }, [load, query]);

  const visibleItems = useMemo(() => {
    let next = items;
    if (priceFilter === "sem-preco") {
      next = next.filter((item) => item.totalPriceEur == null);
    } else if (priceFilter === "com-preco") {
      next = next.filter((item) => item.totalPriceEur != null);
    }
    return filterSheetsByPrintState(next, printFilter);
  }, [items, priceFilter, printFilter]);

  const showSelectionUi = selectionMode || selected.length > 0;

  const allVisibleSelected =
    visibleItems.length > 0 && visibleItems.every((item) => selected.includes(item.opportunityId));

  const runBulkAction = async (restoring: boolean) => {
    const count = selected.length;
    const ok = await confirm({
      title: restoring
        ? count === 1
          ? "Recuperar esta medição?"
          : `Recuperar ${count} medições?`
        : count === 1
          ? "Apagar esta medição?"
          : `Apagar ${count} medições?`,
      description: restoring
        ? "As fichas voltam à lista Ativas. Cada obra fica com uma nota no CRM, com o seu nome."
        : "Saem da lista ativa e ficam 90 dias em Apagadas. Os produtos deste serviço no Twenty saem junto e voltam se recuperares a ficha.",
      confirmLabel: restoring ? "Recuperar selecionadas" : "Apagar selecionadas",
      cancelLabel: "Cancelar",
      destructive: !restoring,
    });
    if (!ok) return;
    setBulkDeleting(true);
    const result = restoring
      ? await restoreAdminMeasurementSheetsBulkAction(selected)
      : await deleteAdminMeasurementSheetsBulkAction(selected);
    setBulkDeleting(false);
    if (!result.success || !result.data) {
      toast.error(
        restoring ? "Não foi possível recuperar" : "Não foi possível apagar",
        result.error || "Tente outra vez."
      );
      return;
    }
    const done = "deleted" in result.data ? result.data.deleted : result.data.restored;
    const { failed, notesMissed } = result.data;
    toast.success(
      restoring
        ? done === 1
          ? "1 obra recuperada"
          : `${done} obras recuperadas`
        : done === 1
          ? "1 obra apagada"
          : `${done} obras apagadas`,
      [failed > 0 ? `${failed} ficaram por tratar.` : null, notesMissed > 0 ? `${notesMissed} sem nota no CRM.` : "Notas gravadas no CRM."]
        .filter(Boolean)
        .join(" ")
    );
    setSelected([]);
    setSelectionMode(false);
    await load(query);
  };

  const runSingleDeleteOrRestore = async (item: MeasurementSheetListEntry) => {
    const restoring = mode === "apagadas";
    const ok = await confirm({
      title: restoring ? "Recuperar estas medições?" : "Apagar estas medições?",
      description: restoring
        ? `A ficha de ${item.clientName} volta à lista Ativas. Fica uma nota no CRM com o seu nome.`
        : `A ficha de ${item.clientName} fica 90 dias em Apagadas. Os produtos deste serviço no Twenty saem junto e voltam ao recuperar.`,
      confirmLabel: restoring ? "Recuperar" : "Apagar medições",
      cancelLabel: "Cancelar",
      destructive: !restoring,
    });
    if (!ok) return;
    setDeletingId(item.opportunityId);
    const result = restoring
      ? await restoreAdminMeasurementSheetsBulkAction([item.opportunityId])
      : await deleteAdminMeasurementSheetsAction(item.opportunityId);
    setDeletingId(null);
    if (!result.success) {
      toast.error(
        mode === "apagadas" ? "Não foi possível recuperar" : "Não foi possível apagar",
        result.error || "Tente outra vez."
      );
      return;
    }
    toast.success(
      mode === "apagadas" ? "Medições recuperadas" : "Medições apagadas",
      mode === "apagadas" ? "A ficha voltou à lista Ativas." : "Fica 90 dias em Apagadas. A nota ficou no CRM."
    );
    await load(query);
  };

  return (
    <div className={adminFullBleedShell.page}>
      <header className={adminFullBleedShell.header}>
        <div className={adminFullBleedShell.headerInner}>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <Link
              href="/admin"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Voltar ao painel
            </Link>
            <div
              className="flex min-w-0 items-center gap-1 rounded-lg border border-border bg-muted/60 p-0.5"
              role="group"
              aria-label="Lista"
            >
              <button
                type="button"
                onClick={() => {
                  setMode("ativas");
                  setSelected([]);
                  setPriceFilter("todas");
                  setPrintFilter("todas");
                }}
                className={cn(
                  "min-h-10 rounded-md px-3 text-xs font-black uppercase tracking-wide",
                  mode === "ativas" ? "bg-ink text-ink-foreground" : "text-muted-foreground"
                )}
              >
                Ativas
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("apagadas");
                  setSelected([]);
                  setPriceFilter("todas");
                  setPrintFilter("todas");
                }}
                className={cn(
                  "min-h-10 rounded-md px-3 text-xs font-black uppercase tracking-wide",
                  mode === "apagadas" ? "bg-ink text-ink-foreground" : "text-muted-foreground"
                )}
              >
                Apagadas
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-muted">
              <Ruler className="h-6 w-6 text-primary-ink" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-black text-foreground">
                Medições
                {!loading ? (
                  <span className="ml-2 text-sm font-bold text-muted-foreground">
                    · {visibleItems.length} {visibleItems.length === 1 ? "obra" : "obras"}
                  </span>
                ) : null}
              </h1>
              {mode === "apagadas" ? (
                <p className="text-xs font-medium text-muted-foreground">
                  Fichas apagadas ficam aqui 90 dias e podem ser recuperadas.
                </p>
              ) : null}
            </div>
          </div>

          <AdminMeasurementsListFilters
            search={search}
            onSearchChange={setSearch}
            loading={loading}
            mode={mode}
            priceFilter={priceFilter}
            onPriceFilterChange={setPriceFilter}
            printFilter={printFilter}
            onPrintFilterChange={setPrintFilter}
            onInsertClick={() => setManualOpen(true)}
            selectionMode={selectionMode}
            onSelectionModeChange={(active) => {
              setSelectionMode(active);
              if (!active) setSelected([]);
            }}
          />
          <AdminManualMeasurementsDialog
            open={manualOpen}
            onClose={() => setManualOpen(false)}
            onSaved={() => void load(query)}
          />
        </div>
      </header>

      <main className={adminFullBleedShell.scrollMain} data-tour="admin-medicoes-list">
        <div className={cn(adminFullBleedShell.content, "mx-auto max-w-[100rem]")}>
          {loading ? (
            <div className="flex min-h-32 items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              A carregar medições…
            </div>
          ) : null}

          {!loading && error ? (
            <Panel className="p-4">
              <p className="text-sm font-bold text-danger-fg">{error}</p>
            </Panel>
          ) : null}

          {!loading && !error && visibleItems.length === 0 ? (
            <Panel className="p-6 text-center">
              <p className="text-sm font-bold text-foreground">
                {mode === "apagadas"
                  ? "Nada para recuperar."
                  : priceFilter !== "todas" || printFilter !== "todas"
                    ? "Nenhuma obra corresponde a este filtro."
                    : "Sem medições na base de dados."}
              </p>
              <p className="mt-2 text-xs font-medium text-muted-foreground">
                {mode === "apagadas"
                  ? "As fichas apagadas ficam aqui 90 dias. Depois saem de vez."
                  : priceFilter !== "todas" || printFilter !== "todas"
                    ? "Experimente outro filtro ou limpe a pesquisa."
                    : "Quando um técnico guardar medições (online ou após sincronizar), aparecem aqui."}
              </p>
            </Panel>
          ) : null}

          {!loading && !error && visibleItems.length > 0 ? (
            <div className="flex flex-col gap-3">
              {showSelectionUi ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-muted-foreground">
                    {selected.length > 0 ? `${selected.length} selecionada(s)` : "Modo de seleção"}
                  </p>
                  <button
                    type="button"
                    disabled={selected.length === 0 || bulkDeleting}
                    onClick={() => void runBulkAction(mode === "apagadas")}
                    className={cn(
                      "flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 text-sm font-black disabled:opacity-50",
                      mode === "apagadas"
                        ? "border-border-strong bg-primary text-primary-foreground"
                        : "border-danger-border bg-danger-surface text-danger-fg"
                    )}
                  >
                    {bulkDeleting ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                    ) : mode === "apagadas" ? (
                      <RotateCcw className="h-5 w-5" aria-hidden />
                    ) : (
                      <Trash2 className="h-5 w-5" aria-hidden />
                    )}
                    {mode === "apagadas" ? "Recuperar selecionadas" : "Apagar selecionadas"}
                    {selected.length > 0 ? ` (${selected.length})` : ""}
                  </button>
                </div>
              ) : null}

              <Panel className="overflow-hidden p-0">
                <AdminMeasurementsTableHeader
                  selectionMode={showSelectionUi}
                  allVisibleSelected={allVisibleSelected}
                  onToggleAllVisible={(checked) => {
                    const visible = visibleItems.map((item) => item.opportunityId);
                    setSelected((current) =>
                      checked
                        ? [...new Set([...current, ...visible])]
                        : current.filter((id) => !visible.includes(id))
                    );
                  }}
                />
                {visibleItems.map((item) => (
                  <AdminMeasurementRow
                    key={item.sheetId}
                    item={item}
                    mode={mode}
                    selectionMode={showSelectionUi}
                    checked={selected.includes(item.opportunityId)}
                    onToggleSelect={() =>
                      setSelected((current) =>
                        current.includes(item.opportunityId)
                          ? current.filter((id) => id !== item.opportunityId)
                          : [...current, item.opportunityId]
                      )
                    }
                    deletePending={deletingId === item.opportunityId}
                    onDeleteOrRestore={() => void runSingleDeleteOrRestore(item)}
                  />
                ))}
              </Panel>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}