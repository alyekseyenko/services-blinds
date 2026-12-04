"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  MapPin,
  History,
  Calendar as CalendarIcon,
  User,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { useSync } from "@/hooks/useSync";
import { useHistoryListFilters } from "@/hooks/useHistoryListFilters";
import { HistoryListFilters } from "@/components/visits/HistoryListFilters";
import { normalizeOpportunityList } from "@/lib/admin/opportunityNormalizers";
import { isTaskCompleted } from "@/lib/crm/contract";
import type { MapHistoryOutcome } from "@/lib/admin/mapHistoryStatus";
import type { Opportunity } from "@/types/admin";
import { NOT_AVAILABLE_LABEL } from "@/lib/ui/ptPtDisplay";
import { historyFilterQuery, historyTechnicianFilterOptions } from "@/lib/visits/historyFilters";
import { ClientRatingSummary } from "@/components/visits/ClientRatingSummary";
import { CLIENT_PREF_KEYS } from "@/lib/clientPreferences";
import {
  DEFAULT_HISTORY_CARD_DENSITY,
  historyCardGridClass,
  parseHistoryCardDensity,
  type HistoryCardDensity,
} from "@/lib/visits/historyLayout";
import { cn } from "@/lib/cn";

interface HistoryPageData {
  items: Opportunity[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  technicians?: string[];
  summary: {
    completed: number;
    incomplete: number;
    cancelled: number;
    onSiteDurationSampleCount: number;
    onSiteDurationAvgMinutes: number | null;
    onSiteDurationFormattedAvg: string | null;
  };
}

export interface AdminHistoryViewProps {
  onSelectOpportunity: (opp: Opportunity) => void;
  technicians?: string[];
  initialOutcomes?: MapHistoryOutcome[];
  onConsumeInitialOutcomes?: () => void;
}

export default function AdminHistoryView({
  onSelectOpportunity,
  technicians = [],
  initialOutcomes,
  onConsumeInitialOutcomes,
}: AdminHistoryViewProps) {
  const [historyPage, setHistoryPage] = useState(1);
  const [textQuery, setTextQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [technicianFilter, setTechnicianFilter] = useState("all");
  const filters = useHistoryListFilters();
  const [density, setDensity] = useState<HistoryCardDensity>(DEFAULT_HISTORY_CARD_DENSITY);

  useEffect(() => {
    setDensity(parseHistoryCardDensity(localStorage.getItem(CLIENT_PREF_KEYS.ADMIN_HISTORY_CARD_DENSITY)));
  }, []);

  const handleDensityChange = (value: HistoryCardDensity) => {
    setDensity(value);
    localStorage.setItem(CLIENT_PREF_KEYS.ADMIN_HISTORY_CARD_DENSITY, String(value));
  };

  useEffect(() => {
    if (!initialOutcomes?.length) return;
    for (const outcome of initialOutcomes) {
      if (!filters.outcomes.includes(outcome)) {
        filters.toggleOutcome(outcome);
      }
    }
    onConsumeInitialOutcomes?.();
  }, [initialOutcomes, filters.outcomes, filters.toggleOutcome, onConsumeInitialOutcomes]);

  useEffect(() => {
    setHistoryPage(1);
  }, [
    filters.datePreset,
    filters.from,
    filters.to,
    filters.outcomes.join(","),
    submittedQuery,
    technicianFilter,
  ]);

  const historyUrl = useMemo(
    () =>
      `/api/opportunities/history${historyFilterQuery({
        page: historyPage,
        from: filters.range.from,
        to: filters.range.to,
        outcomes: filters.outcomes,
        q: submittedQuery || null,
        technician: technicianFilter !== "all" ? technicianFilter : null,
      })}`,
  [historyPage, filters.range.from, filters.range.to, filters.outcomes, submittedQuery, technicianFilter]
  );

  const { data: historyData, isLoading: loadingHistory } = useSync<HistoryPageData>(historyUrl);

  const historyOpportunities = useMemo<Opportunity[]>(
    () => normalizeOpportunityList(historyData?.items ?? []),
    [historyData]
  );

  const technicianOptions = useMemo(
    () => historyTechnicianFilterOptions(historyData?.technicians, historyOpportunities, technicians),
    [historyData?.technicians, historyOpportunities, technicians]
  );

  return (
    <div
      className="h-full flex flex-col bg-muted overflow-hidden animate-in fade-in duration-500"
      data-tour="admin-history"
    >
      <div className="shrink-0 flex flex-col gap-3 border-b border-border bg-card p-3 md:flex-row md:items-center md:justify-between md:p-4 lg:gap-4 lg:p-5">
        <div className="min-w-0">
          <h2 className="ds-title text-lg tracking-tighter text-foreground md:text-xl lg:text-2xl">
            Histórico de Intervenções
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-muted-foreground md:font-black md:uppercase md:tracking-[0.15em] lg:tracking-[0.2em]">
            Concluídos, cancelados e incompletos
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:gap-3">
          <div className="flex min-h-10 items-center gap-2 rounded-xl border border-success-border bg-success-surface px-3 py-1.5 sm:rounded-2xl sm:px-4 sm:py-2">
            <div className="h-2 w-2 shrink-0 rounded-full bg-success-solid animate-pulse" />
            <span className="text-xs font-black uppercase text-success-fg">
              {historyData?.summary.completed ?? 0} OK
            </span>
          </div>
          <div className="flex min-h-10 items-center gap-2 rounded-xl border border-warning-border bg-warning-surface px-3 py-1.5 sm:rounded-2xl sm:px-4 sm:py-2">
            <div className="h-2 w-2 shrink-0 rounded-full bg-warning-solid" />
            <span className="text-xs font-black uppercase text-warning-solid">
              {historyData?.summary.incomplete ?? 0} Inc.
            </span>
          </div>
          <div className="flex min-h-10 items-center gap-2 rounded-xl border border-danger-border bg-danger-surface px-3 py-1.5 sm:rounded-2xl sm:px-4 sm:py-2">
            <div className="h-2 w-2 shrink-0 rounded-full bg-danger-solid" />
            <span className="text-xs font-black uppercase text-danger-fg">
              {historyData?.summary.cancelled ?? 0} Canc.
            </span>
          </div>
          {(historyData?.summary.onSiteDurationSampleCount ?? 0) > 0 ? (
            <div className="col-span-2 flex min-h-10 items-center gap-2 rounded-xl border border-info-border bg-info-surface px-3 py-1.5 sm:col-span-1 sm:rounded-2xl sm:px-4 sm:py-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-info-solid" aria-hidden />
              <span className="truncate text-xs font-black uppercase text-info-fg">
                Média: {historyData?.summary.onSiteDurationFormattedAvg}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <form
        className="shrink-0 space-y-2 border-b border-border bg-card px-3 py-2 md:px-4 lg:px-5"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          setSubmittedQuery(textQuery.trim());
        }}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Pesquisar</span>
            <input
              value={textQuery}
              onChange={(e) => setTextQuery(e.target.value)}
              placeholder="Cliente, morada, NSI ou telefone…"
              className="min-h-11 w-full rounded-lg border border-border bg-muted px-3 text-sm font-semibold text-foreground"
            />
          </label>
          <label className="sm:w-44">
            <span className="sr-only">Técnico</span>
            <select
              value={technicianFilter}
              onChange={(e) => setTechnicianFilter(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-border bg-muted px-3 text-sm font-semibold text-foreground"
            >
              <option value="all">Todos os técnicos</option>
              {technicianOptions.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="min-h-11 rounded-lg border-2 border-border-strong bg-card px-4 text-xs font-bold uppercase tracking-wider text-foreground"
          >
            Aplicar
          </button>
        </div>
        <HistoryListFilters
          datePreset={filters.datePreset}
          onDatePresetChange={filters.setPreset}
          from={filters.from}
          to={filters.to}
          onFromChange={filters.setFrom}
          onToChange={filters.setTo}
          outcomes={filters.outcomes}
          onToggleOutcome={filters.toggleOutcome}
          onClear={filters.clear}
          resultCount={historyData?.total}
          totalCount={undefined}
          density={density}
          onDensityChange={handleDensityChange}
        />
      </form>

      <div className="mx-auto w-full max-w-[100rem] flex-1 overflow-y-auto p-4 md:p-6 lg:p-6">
        {loadingHistory && (
          <div className="h-48 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!loadingHistory && historyOpportunities.length > 0 && (
          <div className={cn("mx-auto w-full", historyCardGridClass(density))}>
          {historyOpportunities.map((opp) => (
            <div
              key={opp.id}
              onClick={() => onSelectOpportunity(opp)}
              className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:border-success-border hover:shadow-md lg:rounded-[1.5rem] lg:p-5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-inner lg:h-12 lg:w-12 lg:rounded-2xl ${
                    isTaskCompleted(opp.taskStatus || opp.status)
                      ? "bg-success-surface text-success-solid"
                      : opp.status === "Cancelado" || opp.status === "CANCELADO"
                        ? "bg-danger-surface text-danger-solid"
                        : "bg-warning-surface text-warning-solid"
                  }`}
                >
                  {isTaskCompleted(opp.taskStatus || opp.status) ? (
                    <CheckCircle className="h-6 w-6 lg:h-7 lg:w-7" />
                  ) : (
                    <AlertCircle className="h-6 w-6 lg:h-7 lg:w-7" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="ds-title truncate text-base tracking-tighter text-foreground transition-colors group-hover:text-success-solid lg:text-lg">
                      {opp.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-black uppercase tracking-widest lg:px-2.5 lg:py-1 lg:text-xs ${
                        isTaskCompleted(opp.taskStatus || opp.status)
                          ? "bg-success-solid text-ink-foreground"
                          : opp.status === "Cancelado" || opp.status === "CANCELADO"
                            ? "bg-danger-solid text-ink-foreground"
                            : "bg-warning-solid text-ink-foreground"
                      }`}
                    >
                      {opp.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:text-xs">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3 h-3" /> {opp.technician}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarIcon className="w-3 h-3" />
                      {new Date(opp.historyAt || opp.scheduledAt || opp.dueDate || 0).toLocaleDateString("pt-PT")}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3" /> {opp.addressCity || NOT_AVAILABLE_LABEL}
                    </span>
                    {opp.visitClosedLateFromPreviousDay ? (
                      <span className="flex items-center gap-1.5 rounded-md border border-warning-border bg-warning-surface px-2 py-0.5 text-xs font-bold normal-case tracking-normal text-warning-fg">
                        <Clock className="w-3 h-3 shrink-0" aria-hidden />
                        Esquecida de fechar no dia anterior · fora da média
                      </span>
                    ) : opp.visitOnSiteDurationLabel ? (
                      <span className="flex items-center gap-1.5 text-info-fg">
                        <Clock className="w-3 h-3" aria-hidden />
                        {opp.visitOnSiteDurationLabel} no local
                      </span>
                    ) : null}
                  </div>
                  <ClientRatingSummary
                    rating={opp.clientRating}
                    feedback={opp.clientFeedback}
                    compact
                  />
                </div>
              </div>

              <button
                type="button"
                className="min-h-10 w-full rounded-lg bg-muted px-4 py-2 text-xs font-black uppercase tracking-widest text-muted-foreground transition-all group-hover:bg-ink group-hover:text-ink-foreground lg:min-h-9 lg:w-auto lg:self-end lg:px-5"
              >
                Ver Detalhes
              </button>
            </div>
          ))}
          </div>
        )}

        {!loadingHistory && historyOpportunities.length === 0 && (
          <div className="h-64 flex flex-col items-center justify-center bg-card rounded-[3rem] border-2 border-dashed border-border">
            <History className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground font-black text-xs uppercase tracking-[0.2em]">
              {filters.isFiltered
                ? "Sem registos neste filtro"
                : "Sem registos históricos no período atual"}
            </p>
          </div>
        )}

        {!loadingHistory && (historyData?.totalPages ?? 0) > 1 && (
          <div className="flex items-center justify-between border-t border-border pt-4 lg:col-span-2">
            <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
              Página {historyData?.page ?? 1} de {historyData?.totalPages ?? 1} ·{" "}
              {historyData?.total ?? 0} registos
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={historyPage <= 1}
                onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                className="flex min-h-12 items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-xs font-black uppercase tracking-widest text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              <button
                type="button"
                disabled={historyPage >= (historyData?.totalPages ?? 1)}
                onClick={() => setHistoryPage((p) => p + 1)}
                className="flex min-h-12 items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-xs font-black uppercase tracking-widest text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                Seguinte <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
