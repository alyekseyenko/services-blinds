"use client";

import { useEffect, useMemo, useState } from "react";
import { useSync } from "@/hooks/useSync";
import { normalizeOpportunityList } from "@/lib/admin/opportunityNormalizers";
import { toLisbonYmd } from "@/lib/visits/historyFilters";
import dynamic from "next/dynamic";
import { Navigation, X } from "lucide-react";
import RouteSidebar from "@/components/admin/RouteSidebar";
import AdminMapFiltersBar from "@/components/admin/AdminMapFiltersBar";
import AdminMapServicesList from "@/components/admin/AdminMapServicesList";
import type { AdminMapDisplayMode } from "@/lib/admin/mapDisplayMode";
import { useMapStreetViewOpen } from "@/lib/map/streetViewMode";
import { Sheet } from "@/components/ui/Sheet";
import type { TechnicianLocation } from "@/hooks/useTechnicianLocations";
import type { HqLocation } from "@/lib/hq";
import type { OptimizedRouteStop } from "@/lib/admin/routeOptimization";
import type { MapHistoryOutcome } from "@/lib/admin/mapHistoryStatus";
import type { MapTechnicianOption } from "@/lib/admin/opportunityFilters";
import type { UnscheduledWithoutGps } from "@/lib/admin/zoneInsights";
import type {
  MapCategoryFilter,
  MapStallFilter,
  Opportunity,
  RouteData,
  RouteStop,
  ZoneInsight,
} from "@/types/admin";

const MapComponent = dynamic(() => import("@/components/MapComponent"), { ssr: false });

export interface AdminMapViewProps {
  hqLocation: HqLocation;
  mapOpportunities: Opportunity[];
  allOpportunities: Opportunity[];
  mapTab: string;
  setMapTab: (tab: string) => void;
  serviceTypeFilters: MapCategoryFilter[];
  onToggleServiceTypeFilter: (filter: MapCategoryFilter) => void;
  mapTechnicianFilter: string | null;
  setMapTechnicianFilter: (name: string | null) => void;
  mapTechnicianOptions: MapTechnicianOption[];
  historyOutcomes: MapHistoryOutcome[];
  onToggleHistoryOutcome: (outcome: MapHistoryOutcome) => void;
  onClearServiceTypeFilters: () => void;
  onClearHistoryOutcomes: () => void;
  stallFilter: MapStallFilter;
  setStallFilter: (filter: MapStallFilter) => void;
  pendingClosureOnly: boolean;
  setPendingClosureOnly: (only: boolean) => void;
  pendingClosureCount: number;
  techniciansLocations: TechnicianLocation[];
  routeSelectionMode: boolean;
  setRouteSelectionMode: (enabled: boolean) => void;
  onExitRoutePlanning: () => void;
  selectedForRoute: RouteStop[];
  onTaskSelect: (opp: Opportunity) => void;
  onScheduleFromMap: (opp: Opportunity) => void;
  onRescheduleFromMap?: (opp: Opportunity) => void;
  optimizedRoute: OptimizedRouteStop[] | null;
  fuelPrice: number;
  setFuelPrice: (price: number) => void;
  fuelConsumption: number;
  setFuelConsumption: (consumption: number) => void;
  tollCost: number;
  setTollCost: (cost: number) => void;
  realRouteData: RouteData | null;
  setRealRouteData: (data: RouteData | null) => void;
  savingRatio: number;
  setUnoptimizedTotalDistance: (distance: number | null) => void;
  setOptimizedRoute: (route: OptimizedRouteStop[] | null) => void;
  isOptimizing: boolean;
  calculateOptimizedRoute: () => void;
  toggleSelectionForRoute: (item: RouteStop) => void;
  aiAnalysis: unknown;
  setAiAnalysis: (analysis: unknown) => void;
  isAiAnalyzing: boolean;
  handleAiAudit: () => void;
  unoptimizedTotalDistance: number | null;
  showRouteSheet: boolean;
  setShowRouteSheet: (open: boolean) => void;
  routeManuallyAdjusted: boolean;
  onManualRouteReorder: (fromVisitIndex: number, toVisitIndex: number) => void;
  openMassScheduleModal: () => void | Promise<void>;
  cityFilter: string | null;
  setCityFilter: (city: string | null) => void;
  loading: boolean;
  zoneInsights: ZoneInsight[];
  withoutGpsCount: number;
  withoutGpsServices?: UnscheduledWithoutGps[];
  onSelectWithoutGps?: (twentyId: string) => void;
  onGeocodeWithoutGps?: (twentyId: string) => Promise<void> | void;
  onSaveWithoutGpsCoords?: (twentyId: string, lat: string, lng: string) => Promise<void> | void;
  onSyncAddresses: () => void;
  isSyncing: boolean;
  autoGenerateRouteForZone: (zone: string) => void;
  mapTextSearch?: string | null;
  onClearMapTextSearch?: () => void;
  mapFocusOpportunityId?: string | null;
  mapDisplayMode?: AdminMapDisplayMode;
  setMapDisplayMode?: (mode: AdminMapDisplayMode) => void;
}

export default function AdminMapView({
  hqLocation,
  mapOpportunities,
  allOpportunities,
  mapTab,
  setMapTab,
  serviceTypeFilters,
  onToggleServiceTypeFilter,
  mapTechnicianFilter,
  setMapTechnicianFilter,
  mapTechnicianOptions,
  historyOutcomes,
  onToggleHistoryOutcome,
  onClearServiceTypeFilters,
  onClearHistoryOutcomes,
  stallFilter,
  setStallFilter,
  pendingClosureOnly,
  setPendingClosureOnly,
  pendingClosureCount,
  techniciansLocations,
  routeSelectionMode,
  setRouteSelectionMode,
  onExitRoutePlanning,
  selectedForRoute,
  onTaskSelect,
  onScheduleFromMap,
  optimizedRoute,
  fuelPrice,
  setFuelPrice,
  fuelConsumption,
  setFuelConsumption,
  tollCost,
  setTollCost,
  realRouteData,
  setRealRouteData,
  savingRatio,
  setUnoptimizedTotalDistance,
  setOptimizedRoute,
  isOptimizing,
  calculateOptimizedRoute,
  toggleSelectionForRoute,
  aiAnalysis,
  setAiAnalysis,
  isAiAnalyzing,
  handleAiAudit,
  unoptimizedTotalDistance,
  showRouteSheet,
  setShowRouteSheet,
  routeManuallyAdjusted,
  onManualRouteReorder,
  openMassScheduleModal,
  cityFilter,
  setCityFilter,
  loading,
  zoneInsights,
  withoutGpsCount,
  withoutGpsServices = [],
  onSelectWithoutGps,
  onGeocodeWithoutGps,
  onSaveWithoutGpsCoords,
  onSyncAddresses,
  isSyncing,
  autoGenerateRouteForZone,
  mapTextSearch = null,
  onClearMapTextSearch,
  mapFocusOpportunityId = null,
  mapDisplayMode: mapDisplayModeProp,
  setMapDisplayMode: setMapDisplayModeProp,
  onRescheduleFromMap,
}: AdminMapViewProps) {
  const [localMapDisplayMode, setLocalMapDisplayMode] = useState<AdminMapDisplayMode>("map");
  const mapDisplayMode = mapDisplayModeProp ?? localMapDisplayMode;
  const setMapDisplayMode = setMapDisplayModeProp ?? setLocalMapDisplayMode;
  const streetViewOpen = useMapStreetViewOpen();

  useEffect(() => {
    if (routeSelectionMode) setMapDisplayMode("map");
  }, [routeSelectionMode]);

  const filtersBarProps = {
    mapTab,
    setMapTab,
    serviceTypeFilters,
    onToggleServiceTypeFilter,
    mapTechnicianFilter,
    setMapTechnicianFilter,
    mapTechnicianOptions,
    historyOutcomes,
    onToggleHistoryOutcome,
    onClearServiceTypeFilters,
    onClearHistoryOutcomes,
    stallFilter,
    setStallFilter,
    pendingClosureOnly,
    setPendingClosureOnly,
    pendingClosureCount,
    cityFilter,
    setCityFilter,
    visibleCount: mapOpportunities.length,
    loading,
    zoneInsights,
    withoutGpsCount,
    withoutGpsServices,
    onSelectWithoutGps,
    onGeocodeWithoutGps,
    onSaveWithoutGpsCoords,
    onSyncAddresses,
    isSyncing,
    routeSelectionMode,
    setRouteSelectionMode,
    autoGenerateRouteForZone,
    mapTextSearch,
    onClearMapTextSearch,
    mapDisplayMode,
    setMapDisplayMode,
  };

  const routeSidebarProps = {
    selectedForRoute,
    toggleSelectionForRoute,
    fuelPrice,
    setFuelPrice,
    fuelConsumption,
    setFuelConsumption,
    tollCost,
    setTollCost,
    realRouteData,
    optimizedRoute,
    setOptimizedRoute,
    isOptimizing,
    calculateOptimizedRoute,
    aiAnalysis,
    setAiAnalysis,
    isAiAnalyzing,
    handleAiAudit,
    unoptimizedTotalDistance,
    savingRatio,
    routeManuallyAdjusted,
    onManualRouteReorder,
    openMassScheduleModal,
  };

  const highlightedIds = useMemo(() => {
    const ids = selectedForRoute.map((s) => s.id);
    if (mapFocusOpportunityId && !ids.includes(mapFocusOpportunityId)) {
      ids.push(mapFocusOpportunityId);
    }
    return ids;
  }, [selectedForRoute, mapFocusOpportunityId]);

  const todayYmd = toLisbonYmd(new Date());
  const { data: todayHistoryPage } = useSync<{ items: Opportunity[] }>(
    todayYmd
      ? `/api/opportunities/history?page=1&pageSize=100&withCoordinates=1&from=${todayYmd}&to=${todayYmd}`
      : null
  );
  const dayHistoryOpportunities = useMemo(
    () => normalizeOpportunityList(todayHistoryPage?.items ?? []),
    [todayHistoryPage]
  );
  const knownTechnicianNames = useMemo(
    () => mapTechnicianOptions.map((option) => option.name),
    [mapTechnicianOptions]
  );

  const autoFitKey = `${mapTab}-${serviceTypeFilters.join(",")}-${mapTechnicianFilter ?? "all"}-${historyOutcomes.join(",")}-${stallFilter}-${cityFilter ?? "all"}-${mapTextSearch ?? ""}-${mapFocusOpportunityId ?? ""}-${mapOpportunities.length}`;

  useEffect(() => {
    if (!routeSelectionMode) setShowRouteSheet(false);
  }, [routeSelectionMode, setShowRouteSheet]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (mq.matches) setShowRouteSheet(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [setShowRouteSheet]);

  const closeRoutePanel = () => setShowRouteSheet(false);
  const exitRouteSelection = () => {
    onExitRoutePlanning();
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <div
          className="relative flex min-h-0 flex-1 flex-col border-2 border-border-strong lg:m-2 lg:rounded-2xl lg:overflow-hidden"
          data-tour="admin-map-canvas"
        >
          {mapDisplayMode === "list" ? (
            <div className="flex min-h-0 flex-1 flex-col bg-muted">
              <div className="sticky top-0 z-30 shrink-0 border-b-2 border-border-strong bg-card shadow-sm">
                <div className="p-3 lg:px-4">
                  <AdminMapFiltersBar {...filtersBarProps} layout="inline" />
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <AdminMapServicesList
                  opportunities={mapOpportunities}
                  mapTab={mapTab}
                  loading={loading}
                  onSelect={onTaskSelect}
                  onSchedule={onScheduleFromMap}
                />
              </div>
            </div>
          ) : null}

          <div
            className={
              mapDisplayMode === "list"
                ? "pointer-events-none invisible absolute inset-0 -z-10 h-0 overflow-hidden opacity-0"
                : "relative min-h-[50vh] flex-1 bg-background"
            }
            aria-hidden={mapDisplayMode === "list"}
          >
            <MapComponent
              tasks={mapOpportunities}
              allOpportunities={allOpportunities}
              dayHistoryOpportunities={dayHistoryOpportunities}
              onTaskSelect={onTaskSelect}
              markerInteraction="popup"
              onScheduleFromMap={onScheduleFromMap}
              onRescheduleFromMap={onRescheduleFromMap}
              autoFitKey={autoFitKey}
              routeSelectionMode={routeSelectionMode}
              isTaskInRoute={(task) => selectedForRoute.some((s) => s.id === task.id)}
              onToggleRouteFromMap={toggleSelectionForRoute}
              showTechnicianColors={true}
              highlightedIds={highlightedIds}
              hqLocation={hqLocation}
              optimizedRoute={optimizedRoute}
              fuelPrice={fuelPrice}
              fuelConsumption={fuelConsumption}
              techniciansLocations={techniciansLocations}
              knownTechnicianNames={knownTechnicianNames}
              onRouteUpdate={(data) => {
                setRealRouteData(data);
                setUnoptimizedTotalDistance(
                  data && savingRatio > 1 ? data.distanceKm * savingRatio : null
                );
              }}
            />

            {mapDisplayMode === "map" && !streetViewOpen ? (
              <div className="pointer-events-none absolute left-4 right-16 top-4 z-10 flex flex-wrap items-center gap-2 sm:right-20">
                <AdminMapFiltersBar {...filtersBarProps} layout="overlay" />

                {techniciansLocations.length > 0 && (
                  <div className="pointer-events-auto hidden items-center gap-2 rounded-2xl border border-primary/40 bg-ink/90 px-3 py-2 text-xs font-black uppercase tracking-wider text-ink-foreground shadow-xl backdrop-blur sm:flex">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-neon">{techniciansLocations.length}</span>
                    <span>
                      {techniciansLocations.length === 1
                        ? "Técnico em campo"
                        : "Técnicos em campo"}
                    </span>
                  </div>
                )}

                {routeSelectionMode && (
                  <div
                    data-tour="admin-route-mode-banner"
                    className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-info-border bg-info-solid/95 px-3 py-2 text-xs font-black uppercase tracking-wider text-ink-foreground shadow-lg backdrop-blur"
                  >
                    <span>Modo de seleção</span>
                    <span className="rounded-lg bg-card/20 px-2 py-0.5">
                      {selectedForRoute.length} paragens
                    </span>
                    <button
                      type="button"
                      onClick={onExitRoutePlanning}
                      aria-label="Sair do modo de seleção"
                      className="ml-1 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-ink/40 hover:bg-ink/60"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {routeSelectionMode && (
          <div className="hidden lg:flex lg:min-h-0 lg:shrink-0" data-tour="admin-route-sidebar">
            <RouteSidebar {...routeSidebarProps} onExitSelection={exitRouteSelection} />
          </div>
        )}

        {routeSelectionMode && !showRouteSheet && !streetViewOpen && (
          <button
            type="button"
            data-tour="admin-route-open-sheet"
            onClick={() => setShowRouteSheet(true)}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 z-20 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-ink text-xs font-black uppercase tracking-wider text-neon shadow-xl lg:hidden"
          >
            <Navigation className="h-5 w-5" aria-hidden />
            Ver roteiro ({selectedForRoute.length})
          </button>
        )}
      </div>

      <Sheet
        open={showRouteSheet}
        onClose={closeRoutePanel}
        title="Roteiro do dia"
        showHeader={false}
        flexBody
      >
        <RouteSidebar
          {...routeSidebarProps}
          onClosePanel={closeRoutePanel}
          onExitSelection={exitRouteSelection}
        />
      </Sheet>
    </div>
  );
}
