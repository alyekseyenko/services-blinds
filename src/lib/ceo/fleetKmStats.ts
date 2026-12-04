import { CRM_TASK_STATUS } from "@/lib/crm/contract";
import { canonicalTechnicianName } from "@/lib/technicianIdentity";
import { haversineDistanceKm } from "@/lib/ceo/constants";
import { HQ_COORDINATES } from "@/lib/hq";
import type { TechnicianKmStat } from "@/lib/schemas/ceoMetrics";

type OppNode = Record<string, unknown>;
type TaskNode = Record<string, unknown>;

export function computeCeoFleetKmStats(filteredOpps: OppNode[]): {
  totalFleetKm: number;
  technicians: TechnicianKmStat[];
} {
  const techDailyVisits: Record<
    string,
    Record<string, Array<{ coords: [number, number] | null; time: number }>>
  > = {};

  const nowMs = Date.now();

  filteredOpps.forEach((opp) => {
    const morada = opp.moradaDeServico as { addressLat?: number; addressLng?: number } | undefined;
    const coords: [number, number] | null =
      morada?.addressLat && morada?.addressLng ? [morada.addressLat, morada.addressLng] : null;
    if (!coords) return;

    const taskTargets = opp.taskTargets as
      | { edges?: Array<{ node?: { task?: TaskNode } }> }
      | undefined;
    if (!taskTargets?.edges?.length) return;

    taskTargets.edges.forEach((edge) => {
      const task = edge.node?.task;
      if (!task) return;

      const status = String(task.status ?? "").toUpperCase();
      if (status === CRM_TASK_STATUS.CANCELADO) return;

      const dueAt = task.dueAt as string | undefined;
      if (dueAt && new Date(dueAt).getTime() > nowMs) return;

      const tech = canonicalTechnicianName(String(task.technicianName ?? ""));
      if (!tech) return;

      const createdAt = opp.createdAt as string | undefined;
      const dateStr = dueAt ? dueAt.split("T")[0] : createdAt ? createdAt.split("T")[0] : null;
      if (!dateStr) return;

      if (!techDailyVisits[tech]) techDailyVisits[tech] = {};
      if (!techDailyVisits[tech][dateStr]) techDailyVisits[tech][dateStr] = [];

      techDailyVisits[tech][dateStr].push({
        coords,
        time: dueAt ? new Date(dueAt).getTime() : 0,
      });
    });
  });

  const technicianKmStats: TechnicianKmStat[] = [];
  let totalFleetKm = 0;

  for (const [tech, daysMap] of Object.entries(techDailyVisits)) {
    let techKm = 0;
    let servicesCount = 0;
    const days = Object.keys(daysMap);

    for (const visits of Object.values(daysMap)) {
      servicesCount += visits.length;
      visits.sort((a, b) => a.time - b.time);

      let prevCoords: [number, number] = HQ_COORDINATES;
      for (const visit of visits) {
        if (!visit.coords) continue;
        techKm += haversineDistanceKm(prevCoords, visit.coords) * 1.28;
        prevCoords = visit.coords;
      }
      techKm += haversineDistanceKm(prevCoords, HQ_COORDINATES) * 1.28;
    }

    const roundedKm = Math.round(techKm);
    totalFleetKm += roundedKm;
    technicianKmStats.push({
      name: tech,
      totalKm: roundedKm,
      servicesCount,
      daysOnRoad: days.length,
      avgKmPerService: servicesCount > 0 ? Number((roundedKm / servicesCount).toFixed(1)) : 0,
      avgKmPerDay: days.length > 0 ? Number((roundedKm / days.length).toFixed(1)) : 0,
    });
  }

  technicianKmStats.sort((a, b) => b.totalKm - a.totalKm);
  return { totalFleetKm, technicians: technicianKmStats };
}