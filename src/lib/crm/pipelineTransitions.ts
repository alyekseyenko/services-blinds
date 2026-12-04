import "server-only";

import type { ExtraServiceType, VisitServiceMode } from "@/lib/schemas";
import type { AdminCommercialServiceType } from "@/lib/schemas/adminCommercialService";
import { logger } from "@/lib/logger";
import { crmManualCreatedBy, type CrmManualActor } from "./actor";
import { crmFetch, crmRestCreate } from "./client";
import { invalidateAdminCrmCache } from "@/lib/crmCache";
import {
  CRM_STAGES,
  CRM_TASK_STATUS,
  classifyOpportunityWorkflow,
  classifyOpportunityWorkflowOnTaskClose,
  getCompletionStageForWorkflow,
  getFallbackStageOnIncompleteWorkflow,
  getNextStageOnSchedule,
  isRemediationStage,
  normalizeString,
  normalizeTaskStatus,
  type OpportunityWorkflow,
} from "./contract";
import {
  fetchOpportunityStageFromCrm,
  writeOpportunityStageToCrm,
} from "./opportunities";

export type OpportunityStageTransitionReason =
  | "schedule_visit"
  | "task_completed"
  | "task_incomplete_or_cancelled"
  | "visit_service_stage"
  | "warehouse_prep_complete"
  | "visit_service_create"
  | "visit_service_update";

export type OpportunityStageTransitionStatus = "applied" | "unchanged" | "conflict";

export type OpportunityStageTransitionResult = {
  status: OpportunityStageTransitionStatus;
  currentStage: string;
  targetStage?: string;
};

export const PIPELINE_STAGE_CONFLICT_MESSAGE =
  "Esta oportunidade foi alterada por outra pessoa. Atualize a página e tente novamente.";

export class OpportunityStageConflictError extends Error {
  readonly result: OpportunityStageTransitionResult;

  constructor(result: OpportunityStageTransitionResult) {
    super(PIPELINE_STAGE_CONFLICT_MESSAGE);
    this.name = "OpportunityStageConflictError";
    this.result = result;
  }
}

const VISIT_SERVICE_STAGE: Record<ExtraServiceType, string> = {
  TIRAR_MEDIDAS: CRM_STAGES.TIRAR_MEDIDAS,
  REMEDICAO: CRM_STAGES.REMEDICAO,
  MANUTENCAO: CRM_STAGES.MANUTENCAO,
  REPARACAO: CRM_STAGES.REPARACAO,
};

export function getVisitServiceStage(serviceType: ExtraServiceType): string {
  return VISIT_SERVICE_STAGE[serviceType];
}

/** On-site extra: repair done now goes straight to cobrança; “agendar depois” stays in the work stage. */
export function getOnSiteVisitServiceStage(
  serviceType: ExtraServiceType,
  mode: VisitServiceMode
): string {
  if (serviceType === "REPARACAO" && mode === "now") {
    return CRM_STAGES.PAGAMENTO_TOTAL;
  }
  return getVisitServiceStage(serviceType);
}

/**
 * Initial pipeline stage when operators create a service from the admin panel.
 * Matches Twenty operational stages per service type (same as on-site extra services).
 */
export function getAdminCommercialServiceInitialStage(
  serviceType: AdminCommercialServiceType
): string {
  if (serviceType === "INSTALACAO") {
    return CRM_STAGES.MARCAR_INSTALACAO;
  }
  return getVisitServiceStage(serviceType);
}

export type AdminCommercialServiceCreateActor = CrmManualActor;

export async function createAdminCommercialServiceOpportunity(
  createData: Record<string, unknown>,
  serviceType: AdminCommercialServiceType,
  actor?: CrmManualActor
): Promise<string> {
  const stage = getAdminCommercialServiceInitialStage(serviceType);
  const data = { ...createData, stage };

  logger.info("[Pipeline] create admin commercial service opportunity", {
    stage,
    serviceType,
    attributedToMember: Boolean(actor?.workspaceMemberId),
  });

  if (actor?.workspaceMemberId && actor.name) {
    const created = await crmRestCreate<{ id: string }>("opportunities", {
      ...data,
      createdBy: crmManualCreatedBy(actor),
    });
    await invalidateAdminCrmCache();
    return created.id;
  }

  const created = await crmFetch<{ createOpportunity: { id: string } }>(
    `mutation createAdminCommercialOpp($data: OpportunityCreateInput!) {
      createOpportunity(data: $data) { id }
    }`,
    { data }
  );

  await invalidateAdminCrmCache();
  return created.createOpportunity.id;
}

/**
 * ADR 001: EM_CURSO is operational only — never moves the opportunity pipeline.
 */
export function shouldSkipPipelineTransitionForTaskStatus(
  taskStatus?: string | null
): boolean {
  return normalizeTaskStatus(taskStatus) === CRM_TASK_STATUS.EM_CURSO;
}

export function resolveStageAfterSchedule(currentStage?: string | null): string {
  return getNextStageOnSchedule(currentStage);
}

export function resolveStageAfterTaskStatusChange(
  workflow: OpportunityWorkflow,
  taskStatus: string,
  currentStage?: string | null
): string | null {
  const apiStatus = normalizeTaskStatus(taskStatus);
  if (apiStatus === CRM_TASK_STATUS.CONCLUIDO || apiStatus === CRM_TASK_STATUS.DONE) {
    return getCompletionStageForWorkflow(workflow);
  }
  if (
    apiStatus === CRM_TASK_STATUS.INCOMPLETO ||
    apiStatus === CRM_TASK_STATUS.CANCELADO
  ) {
    return getFallbackStageOnIncompleteWorkflow(workflow, currentStage);
  }
  return null;
}

function normalizeStage(stage?: string | null): string {
  return normalizeString(stage);
}

function expectedTargetForReason(
  actualFrom: string,
  targetStage: string,
  reason: OpportunityStageTransitionReason,
  context?: {
    opportunityName?: string | null;
    taskTitle?: string | null;
    taskStatus?: string | null;
  }
): string | null {
  const toN = normalizeStage(targetStage);
  switch (reason) {
    case "schedule_visit": {
      const expected = normalizeStage(getNextStageOnSchedule(actualFrom));
      return expected === toN ? targetStage.trim() : null;
    }
    case "warehouse_prep_complete":
      return toN === CRM_STAGES.MARCAR_INSTALACAO ? CRM_STAGES.MARCAR_INSTALACAO : null;
    case "task_completed": {
      const workflow = classifyOpportunityWorkflowOnTaskClose(
        actualFrom,
        context?.opportunityName,
        context?.taskTitle
      );
      const expected = resolveStageAfterTaskStatusChange(
        workflow,
        context?.taskStatus ?? CRM_TASK_STATUS.CONCLUIDO,
        actualFrom
      );
      return expected && normalizeStage(expected) === toN ? expected : null;
    }
    case "task_incomplete_or_cancelled": {
      const workflow = classifyOpportunityWorkflow(actualFrom, context?.opportunityName);
      const expected = resolveStageAfterTaskStatusChange(
        workflow,
        context?.taskStatus ?? CRM_TASK_STATUS.CANCELADO,
        actualFrom
      );
      return expected && normalizeStage(expected) === toN ? expected : null;
    }
    default:
      return null;
  }
}

/**
 * ADR 005 Fase B: validates that a stage write matches operational rules for the reason.
 */
export function assertAllowedTransition(
  from: string,
  to: string,
  reason: OpportunityStageTransitionReason
): boolean {
  const fromN = normalizeStage(from);
  const toN = normalizeStage(to);
  if (!fromN || !toN || fromN === toN) return false;

  switch (reason) {
    case "schedule_visit":
      return toN === normalizeStage(getNextStageOnSchedule(from));
    case "warehouse_prep_complete":
      return fromN === CRM_STAGES.PREPARACAO && toN === CRM_STAGES.MARCAR_INSTALACAO;
    case "task_completed":
      return isAllowedTaskCompletionTransition(fromN, toN);
    case "task_incomplete_or_cancelled":
      return isAllowedTaskFallbackTransition(fromN, toN);
    default:
      return false;
  }
}

function isAllowedTaskCompletionTransition(fromN: string, toN: string): boolean {
  if (toN === CRM_STAGES.ORCAMENTAR) {
    // Assistance stages reach ORCAMENTAR only when the closed visit was a measurement
    // (enforced by expectedTargetForReason via the task title).
    return (
      STAGE_MEASUREMENT_OR_REMEDIATION(fromN) ||
      fromN === CRM_STAGES.MANUTENCAO ||
      fromN === CRM_STAGES.REPARACAO
    );
  }
  if (toN === CRM_STAGES.PAGAMENTO_TOTAL) {
    return (
      fromN === CRM_STAGES.MANUTENCAO ||
      fromN === CRM_STAGES.REPARACAO ||
      fromN === CRM_STAGES.INSTALACAO ||
      fromN === CRM_STAGES.MARCAR_INSTALACAO ||
      fromN === CRM_STAGES.AGENDAR_INSTALACAO
    );
  }
  return false;
}

function STAGE_MEASUREMENT_OR_REMEDIATION(fromN: string): boolean {
  return (
    fromN === CRM_STAGES.ENTRADA ||
    fromN === CRM_STAGES.TIRAR_MEDIDAS ||
    isRemediationStage(fromN)
  );
}

function isAllowedTaskFallbackTransition(fromN: string, toN: string): boolean {
  if (toN === CRM_STAGES.REMEDICAO) {
    return isRemediationStage(fromN);
  }
  if (toN === CRM_STAGES.TIRAR_MEDIDAS) {
    return fromN === CRM_STAGES.TIRAR_MEDIDAS || fromN === CRM_STAGES.ENTRADA;
  }
  if (toN === CRM_STAGES.ENTRADA) {
    return fromN === CRM_STAGES.ENTRADA || fromN === CRM_STAGES.ORCAMENTAR;
  }
  if (toN === CRM_STAGES.MARCAR_INSTALACAO) {
    return (
      fromN === CRM_STAGES.INSTALACAO ||
      fromN === CRM_STAGES.AGENDAR_INSTALACAO ||
      fromN === CRM_STAGES.PREPARACAO ||
      fromN === CRM_STAGES.ENCOMENDA
    );
  }
  if (toN === CRM_STAGES.MANUTENCAO) return fromN === CRM_STAGES.MANUTENCAO;
  if (toN === CRM_STAGES.REPARACAO) return fromN === CRM_STAGES.REPARACAO;
  return false;
}

function buildConflictResult(
  currentStage: string,
  targetStage: string
): OpportunityStageTransitionResult {
  return { status: "conflict", currentStage, targetStage };
}

async function evaluateOpportunityStageTransition(
  opportunityId: string,
  targetStage: string,
  reason: OpportunityStageTransitionReason,
  context?: {
    currentStage?: string | null;
    taskStatus?: string | null;
    opportunityName?: string | null;
    taskTitle?: string | null;
  }
): Promise<OpportunityStageTransitionResult> {
  if (shouldSkipPipelineTransitionForTaskStatus(context?.taskStatus)) {
    const skippedFrom = (context?.currentStage || "").trim();
    return { status: "unchanged", currentStage: skippedFrom };
  }

  const to = targetStage.trim();
  if (!to) {
    return { status: "unchanged", currentStage: "" };
  }

  const freshStage = await fetchOpportunityStageFromCrm(opportunityId);
  const actualFrom = (freshStage || "").trim();
  if (!actualFrom) {
    logger.warn("[Pipeline] Cannot read opportunity stage before transition", {
      opportunityId,
      reason,
    });
    return buildConflictResult("", to);
  }

  const fromN = normalizeStage(actualFrom);
  const toN = normalizeStage(to);

  if (fromN === toN) {
    return { status: "unchanged", currentStage: actualFrom };
  }

  if (reason === "schedule_visit" && context?.currentStage != null) {
    const clientFrom = normalizeStage(context.currentStage);
    if (clientFrom && clientFrom !== fromN) {
      logger.warn("[Pipeline] Schedule stage conflict (stale admin UI)", {
        opportunityId,
        clientStage: clientFrom,
        crmStage: fromN,
        targetStage: toN,
      });
      return buildConflictResult(actualFrom, to);
    }
  }

  const expectedTarget = expectedTargetForReason(actualFrom, to, reason, context);
  if (!expectedTarget) {
    logger.warn("[Pipeline] Stage transition target mismatch after CRM read", {
      opportunityId,
      reason,
      crmStage: fromN,
      requestedTarget: toN,
    });
    return buildConflictResult(actualFrom, to);
  }

  if (!assertAllowedTransition(actualFrom, expectedTarget, reason)) {
    logger.warn("[Pipeline] Stage transition not allowed", {
      opportunityId,
      reason,
      from: fromN,
      to: toN,
    });
    return buildConflictResult(actualFrom, to);
  }

  return { status: "applied", currentStage: actualFrom, targetStage: expectedTarget };
}

/** Read-only validation before scheduling creates a CRM task (avoids orphan tasks on conflict). */
export async function preflightOpportunityStageTransition(
  opportunityId: string,
  targetStage: string,
  reason: OpportunityStageTransitionReason,
  context?: {
    currentStage?: string | null;
    taskStatus?: string | null;
    opportunityName?: string | null;
    taskTitle?: string | null;
  }
): Promise<OpportunityStageTransitionResult> {
  return evaluateOpportunityStageTransition(opportunityId, targetStage, reason, context);
}

/**
 * Single entry point for app-driven opportunity stage writes (Twenty CRM).
 */
export async function applyOpportunityStageTransition(
  opportunityId: string,
  targetStage: string,
  reason: OpportunityStageTransitionReason,
  context?: {
    currentStage?: string | null;
    taskStatus?: string | null;
    opportunityName?: string | null;
    taskTitle?: string | null;
  }
): Promise<OpportunityStageTransitionResult> {
  const evaluation = await evaluateOpportunityStageTransition(
    opportunityId,
    targetStage,
    reason,
    context
  );

  if (evaluation.status !== "applied" || !evaluation.targetStage) {
    return evaluation;
  }

  const fromN = normalizeStage(evaluation.currentStage);
  const toN = normalizeStage(evaluation.targetStage);

  logger.info("[Pipeline] Opportunity stage transition", {
    opportunityId,
    from: fromN,
    to: toN,
    reason,
  });
  await writeOpportunityStageToCrm(opportunityId, evaluation.targetStage);
  return evaluation;
}

export async function createVisitServiceOpportunity(
  createData: Record<string, unknown>,
  serviceType: ExtraServiceType,
  mode: VisitServiceMode = "now"
): Promise<string> {
  const stage = getOnSiteVisitServiceStage(serviceType, mode);
  const data = { ...createData, stage };

  logger.info("[Pipeline] create visit-service opportunity", { stage, serviceType, mode });

  const created = await crmFetch<{ createOpportunity: { id: string } }>(
    `mutation createVisitOpp($data: OpportunityCreateInput!) {
      createOpportunity(data: $data) { id }
    }`,
    { data }
  );

  await invalidateAdminCrmCache();
  return created.createOpportunity.id;
}

export async function updateVisitServiceOpportunityFields(
  opportunityId: string,
  input: {
    name: string;
    serviceType: ExtraServiceType;
    notesMarkdown: string;
    mode?: VisitServiceMode;
  },
  context?: { currentStage?: string | null }
): Promise<void> {
  const stage = getOnSiteVisitServiceStage(input.serviceType, input.mode ?? "now");
  const from = (context?.currentStage || "").trim();

  logger.info("[Pipeline] visit_service_update", {
    opportunityId,
    from: from || "?",
    to: stage,
  });

  await crmFetch(
    `mutation updateVisitOpp($id: UUID!, $data: OpportunityUpdateInput!) {
      updateOpportunity(id: $id, data: $data) { id }
    }`,
    {
      id: opportunityId,
      data: {
        name: input.name,
        stage,
        notasImportantes: { markdown: input.notesMarkdown },
      },
    }
  );

  await invalidateAdminCrmCache();
}
