import "server-only";

import {
  cacheGet,
  cacheInvalidatePrefix,
  cacheSet,
  ceoMetricsYearCacheKey,
} from "@/lib/crmCache";
import { CeoMetrics, CeoMetricsSchema } from "@/lib/schemas/ceoMetrics";
import {
  computeCeoFinancialMetrics,
  computeCeoMonthlyEvolution,
  computeCeoFleetKmStats,
  computeCeoServicesList,
  computeCeoPipelineAndFeedback,
  computeCeoFieldEfficiencyAndRankings,
  computeCeoUpcomingFollowUps,
  computeCeoWarehouseStats,
  computeCeoOnSiteDuration,
} from "@/lib/ceo/aggregators";
import {
  fetchCeoYearSample,
  fetchCeoOpportunityNodes,
  fetchCeoTaskNodes,
  fetchCeoWarehouseItemsFromCrm,
} from "@/lib/ceo/queries";

const CEO_METRICS_CACHE_TTL_SEC = 300;

/** Todas as oportunidades recentes — usado nos benchmarks de tempo no local (sem filtrar por ano). */
export async function fetchOpportunityNodesForOnSiteBenchmarks() {
  return fetchCeoOpportunityNodes(null);
}

export async function fetchCeoMetricsFromCRM(
  selectedYear?: number | null,
  options?: { fresh?: boolean }
): Promise<CeoMetrics> {
  const fresh = options?.fresh === true;

  if (!fresh && selectedYear !== undefined) {
    const earlyCacheKey = ceoMetricsYearCacheKey(selectedYear ?? "all");
    const earlyCached = await cacheGet<CeoMetrics>(earlyCacheKey);
    if (earlyCached) return earlyCached;
  }

  const availableYears = await fetchCeoYearSample();
  const activeYear = selectedYear === undefined ? availableYears[0] : selectedYear;
  const cacheKey = ceoMetricsYearCacheKey(activeYear ?? "all");
  if (fresh) {
    await cacheInvalidatePrefix("crm:ceo:");
  } else {
    const cached = await cacheGet<CeoMetrics>(cacheKey);
    if (cached) return cached;
  }

  try {
    const oppsPromise = fetchCeoOpportunityNodes(activeYear);
    const [oppsRes, tasksRes] = await Promise.allSettled([
      oppsPromise,
      fetchCeoTaskNodes(activeYear),
    ]);

    const opportunityIds =
      oppsRes.status === "fulfilled"
        ? oppsRes.value.map((node) => String((node as { id?: string }).id ?? "")).filter(Boolean)
        : [];

    const warehouseRes = await Promise.allSettled([
      fetchCeoWarehouseItemsFromCrm(opportunityIds.length > 0 ? opportunityIds : undefined),
    ]).then((results) => results[0]);

    if (oppsRes.status === "rejected") {
      throw new Error(
        oppsRes.reason instanceof Error
          ? oppsRes.reason.message
          : "Não foi possível carregar oportunidades do CRM para o painel CEO."
      );
    }
    if (tasksRes.status === "rejected") {
      throw new Error(
        tasksRes.reason instanceof Error
          ? tasksRes.reason.message
          : "Não foi possível carregar tarefas do CRM para o painel CEO."
      );
    }
    if (warehouseRes.status === "rejected") {
      console.error(
        "[fetchCeoMetricsFromCRM] Armazém indisponível; métricas comerciais continuam:",
        warehouseRes.reason
      );
    }

    const filteredOpps = oppsRes.value;
    const allTaskNodes = tasksRes.value;
    const { dbWarehouseStats, itemNodes } =
      warehouseRes.status === "fulfilled"
        ? warehouseRes.value
        : { dbWarehouseStats: null, itemNodes: [] };

    const financial = computeCeoFinancialMetrics(filteredOpps);
    const monthlyEvolution = computeCeoMonthlyEvolution(filteredOpps);
    const fleetKmStats = computeCeoFleetKmStats(filteredOpps);
    const servicesList = computeCeoServicesList(filteredOpps);
    const pipeline = computeCeoPipelineAndFeedback(filteredOpps);
    const field = computeCeoFieldEfficiencyAndRankings(allTaskNodes, fleetKmStats.technicians);
    const upcomingFollowUps = computeCeoUpcomingFollowUps(filteredOpps);
    const warehouseStats = computeCeoWarehouseStats(dbWarehouseStats, itemNodes);
    const onSite = computeCeoOnSiteDuration(filteredOpps);

    const averageRating =
      pipeline.ratings.length > 0
        ? Number((pipeline.ratings.reduce((a, b) => a + b, 0) / pipeline.ratings.length).toFixed(1))
        : 0;

    const rawResult: CeoMetrics = {
      availableYears,
      selectedYear: activeYear,
      financial,
      overview: {
        totalActiveOpportunities: pipeline.activeOpps,
        completedOpportunities: pipeline.completedOpps,
        globalConversionRate: pipeline.globalConversionRate,
        averageRating,
        totalRatingsCount: pipeline.ratings.length,
        firstTimeSuccessRate: field.firstTimeSuccessRate,
      },
      monthlyEvolution,
      fleetKmStats,
      pipelineFunnel: pipeline.pipelineFunnel,
      fieldEfficiency: field.fieldEfficiency,
      warehouseStats,
      recentFeedback: [...pipeline.recentFeedback]
        .sort((a, b) => b.sortAt.localeCompare(a.sortAt))
        .slice(0, 6)
        .map(({ sortAt: _sortAt, ...rest }) => rest),
      topTechnicians: field.topTechnicians,
      technicianRankings: field.technicianRankings,
      onSiteDuration: onSite.onSiteDuration,
      fairServiceTypeDurations: onSite.fairServiceTypeDurations,
      fairTeamServiceTypeDurations: onSite.fairTeamServiceTypeDurations,
      technicianOnSiteDurations: onSite.technicianOnSiteDurations,
      upcomingFollowUps,
      servicesList,
    };

    const parsed = CeoMetricsSchema.parse(rawResult);
    await cacheSet(cacheKey, parsed, CEO_METRICS_CACHE_TTL_SEC);
    return parsed;
  } catch (error) {
    console.error("❌ Erro ao compilar métricas do CEO no Twenty CRM:", error);
    if (!fresh) {
      const cached = await cacheGet<CeoMetrics>(cacheKey);
      if (cached) return cached;
    }
    throw error instanceof Error
      ? error
      : new Error("Não foi possível atualizar as métricas do CRM.");
  }
}