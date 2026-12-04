import "server-only";

import { CRM_STAGES } from "@/lib/crm/contract";
import { fetchOpportunityPipelineContext } from "@/lib/crm/tasks/queries";
import { isMeasurementsDbConfigured, measurementsQuery } from "@/lib/measurements/db/client";

function normalizeStage(stage?: string | null): string {
  return (stage ?? "").trim().toUpperCase().replace(/[\s-]+/g, "_");
}

export async function assertOpportunityInWarehousePreparation(
  opportunityId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!opportunityId?.trim()) {
    return { ok: false, error: "ID da oportunidade em falta." };
  }

  const opp = await fetchOpportunityPipelineContext(opportunityId);
  if (!opp?.id) {
    return { ok: false, error: "Oportunidade não encontrada." };
  }

  if (normalizeStage(opp.stage) !== CRM_STAGES.PREPARACAO) {
    return {
      ok: false,
      error: "Esta oportunidade não está em preparação no armazém.",
    };
  }

  return { ok: true };
}

export async function assertWarehouseMeasurementLineAccess(
  lineId: string
): Promise<{ ok: true; opportunityId: string } | { ok: false; error: string }> {
  if (!lineId || lineId.length <= 10) {
    return { ok: false, error: "ID do artigo de serviço inválido." };
  }

  if (!isMeasurementsDbConfigured()) {
    return { ok: false, error: "Base de medições indisponível." };
  }

  const rows = await measurementsQuery<{ opportunity_id: string }>(
    `SELECT s.opportunity_id
     FROM measurement_line l
     INNER JOIN measurement_group g ON g.id = l.group_id
     INNER JOIN measurement_sheet s ON s.id = g.sheet_id
     WHERE l.id = $1
     LIMIT 1`,
    [lineId]
  );
  const opportunityId = rows[0]?.opportunity_id?.trim();
  if (!opportunityId) {
    return { ok: false, error: "Artigo de serviço não encontrado." };
  }

  const stage = await assertOpportunityInWarehousePreparation(opportunityId);
  if (!stage.ok) {
    return stage;
  }

  return { ok: true, opportunityId };
}