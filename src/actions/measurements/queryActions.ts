import { ActionResponse } from "@/lib/types/action-response";
import type { MeasurementsPayload } from "@/lib/schemas";
import { assertCanAccessOpportunity } from "@/lib/auth/opportunityAccess";
import {
  attachOpportunityServiceNumber,
  fetchMeasurementSheet,
  fetchMeasurementsPayloadForOpportunity,
} from "@/lib/crm/measurements";
import { getAppSession } from "@/lib/auth/session.server";
import type { MeasurementSheet } from "@/lib/schemas/measurementSheet";
import { createOnboardingDemoMeasurementSheet } from "@/lib/demo/demoMeasurementSheet";
import { isOnboardingDemoId } from "@/lib/demo/demoIds";
import { toUserMessage } from "@/lib/userMessages";
import {
  getSheetById,
  getLatestMeasurementsPayload,
  getSheetByOpportunityVersion,
  listLatestMeasurementSheetsForAdmin,
  listSheetVersions,
  patchMeasurementLinePrices,
  fetchAdminMeasurementsDashboardStats,
} from "@/lib/measurements/repo";
import {
  stripMeasurementPayloadPrices,
  stripMeasurementSheetPrices,
} from "@/lib/measurements/publicSheet";
import { isTechnicianRole } from "@/lib/auth/rbac";
import { searchPipelineServicesForMeasurements } from "@/lib/measurements/adminPipelineSearch";
import { resolveOpportunityMeasurementTask } from "@/lib/crm/measurements";
import { AdminMeasurementsDashboardStatsSchema } from "@/lib/schemas/adminDashboard";
import { canAccessAdminPanel } from "@/lib/auth/rbac";
import { canViewMeasurementSheets } from "./shared";

export async function getMeasurementSheetAction(
  opportunityId: string
): Promise<ActionResponse<MeasurementSheet>> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role) {
      return { success: false, error: "Não autenticado." };
    }
    if (!canViewMeasurementSheets(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    if (!opportunityId) {
      return { success: false, error: "ID de Oportunidade em falta." };
    }

    if (isOnboardingDemoId(opportunityId)) {
      return { success: true, data: createOnboardingDemoMeasurementSheet() };
    }

    const sheet = await fetchMeasurementSheet(opportunityId);
    if (!sheet) {
      return { success: false, error: "Sem medições registadas para esta oportunidade." };
    }

    return { success: true, data: sheet };
  } catch (error: unknown) {
    console.error("[getMeasurementSheetAction] Error:", error);
    const message = toUserMessage(error, "Não foi possível carregar a ficha de medições.");
    return { success: false, error: message };
  }
}

export async function getMeasurementSheetByIdAction(
  sheetId: string,
  version?: number
): Promise<ActionResponse<MeasurementSheet>> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role) {
      return { success: false, error: "Não autenticado." };
    }
    if (!canViewMeasurementSheets(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    if (!sheetId) {
      return { success: false, error: "ID da ficha em falta." };
    }

    const base = await getSheetById(sheetId);
    const sheet =
      version != null && base?.opportunityId
        ? await getSheetByOpportunityVersion(base.opportunityId, version)
        : base;

    if (!sheet) {
      return { success: false, error: "Ficha de medições não encontrada." };
    }

    return { success: true, data: await attachOpportunityServiceNumber(sheet) };
  } catch (error: unknown) {
    const message = toUserMessage(error, "Não foi possível carregar a ficha de medições.");
    return { success: false, error: message };
  }
}

export async function listMeasurementSheetsAction(
  search?: string
): Promise<ActionResponse<Awaited<ReturnType<typeof listLatestMeasurementSheetsForAdmin>>>> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role || !canAccessAdminPanel(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    const data = await listLatestMeasurementSheetsForAdmin({ search, limit: 150 });
    return { success: true, data };
  } catch (error: unknown) {
    const message = toUserMessage(error, "Não foi possível carregar a lista de medições.");
    return { success: false, error: message };
  }
}

export async function listMeasurementVersionsAction(
  opportunityId: string
): Promise<
  ActionResponse<
    Array<{ sheetId: string; version: number; createdAt: string; technicianName?: string; editedByName?: string }>
  >
> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role || !canViewMeasurementSheets(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    return { success: true, data: await listSheetVersions(opportunityId) };
  } catch (error: unknown) {
    return { success: false, error: "Não foi possível listar versões." };
  }
}

export async function getAdminMeasurementsDashboardAction(): Promise<
  ActionResponse<import("@/lib/schemas/adminDashboard").AdminMeasurementsDashboardStats>
> {
  try {
    const session = await getAppSession();
    const role = session?.user?.role;
    if (!role || !canAccessAdminPanel(role)) {
      return { success: false, error: "Sem permissão." };
    }
    const raw = await fetchAdminMeasurementsDashboardStats();
    const parsed = AdminMeasurementsDashboardStatsSchema.safeParse(raw);
    if (!parsed.success) {
      return { success: false, error: "Não foi possível carregar estatísticas." };
    }
    return { success: true, data: parsed.data };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível carregar estatísticas de medições."),
    };
  }
}

export async function getMeasurementsPayloadForOpportunityAction(
  opportunityId: string,
  taskId?: string
): Promise<ActionResponse<MeasurementsPayload>> {
  try {
    if (!opportunityId) {
      return { success: false, error: "ID de Oportunidade em falta." };
    }

    const access = await assertCanAccessOpportunity(opportunityId, taskId);
    if (!access.ok) {
      return { success: false, error: access.error };
    }

    const ctx = await getAppSession();
    const payload = await fetchMeasurementsPayloadForOpportunity(opportunityId);
    if (!payload?.groups?.length) {
      return { success: false, error: "Sem medições registadas." };
    }

    const data =
      ctx?.user.role && isTechnicianRole(ctx.user.role)
        ? stripMeasurementPayloadPrices(payload)
        : payload;

    return { success: true, data };
  } catch (error: unknown) {
    const message = toUserMessage(error, "Não foi possível carregar as medições.");
    return { success: false, error: message };
  }
}

export async function updateMeasurementSheetPricesAction(
  sheetId: string,
  updates: Array<{ lineId: string; price: string }>
): Promise<ActionResponse<void>> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role || !canAccessAdminPanel(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    if (!sheetId) {
      return { success: false, error: "ID da ficha em falta." };
    }

    const sheet = await getSheetById(sheetId);
    if (!sheet) {
      return { success: false, error: "Ficha de medições não encontrada." };
    }

    const lineIds = new Set(
      sheet.groups.flatMap((g) => g.rows.map((r) => r.lineId).filter(Boolean) as string[])
    );
    const sanitized = updates
      .filter((u) => lineIds.has(u.lineId))
      .map((u) => ({
        lineId: u.lineId,
        price: u.price?.trim() ? u.price.trim() : null,
      }));

    const result = await patchMeasurementLinePrices(sheetId, sanitized);
    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true };
  } catch (error: unknown) {
    const message = toUserMessage(error, "Não foi possível guardar os preços.");
    return { success: false, error: message };
  }
}

export async function getServiceItemsByOpportunityAction(
  opportunityId: string,
  taskId?: string
): Promise<ActionResponse<unknown[]>> {
  try {
    if (!opportunityId) {
      return { success: false, error: "ID de Oportunidade em falta." };
    }

    const access = await assertCanAccessOpportunity(opportunityId, taskId);
    if (!access.ok) {
      return { success: false, error: access.error };
    }

    const ctx = await getAppSession();
    const payload = await fetchMeasurementsPayloadForOpportunity(opportunityId);
    if (payload?.groups?.length) {
      const groups =
        ctx?.user.role && isTechnicianRole(ctx.user.role)
          ? stripMeasurementPayloadPrices(payload).groups
          : payload.groups;
      return { success: true, data: groups };
    }

    return { success: true, data: [] };
  } catch (error: unknown) {
    console.error("[getServiceItemsByOpportunityAction] Error:", error);
    const message = toUserMessage(error, "Não foi possível carregar os itens.");
    return { success: false, error: message };
  }
}

/** Ficha de medições no telemóvel do técnico: só a oportunidade da visita, sem preços. */
export async function getTechnicianMeasurementFichaAction(
  opportunityId: string,
  taskId: string,
  version?: number
): Promise<
  ActionResponse<{
    sheet: MeasurementSheet;
    versions: Array<{
      sheetId: string;
      version: number;
      createdAt: string;
      technicianName?: string;
      editedByName?: string;
    }>;
  }>
> {
  try {
    if (!opportunityId || !taskId) {
      return { success: false, error: "Visita em falta." };
    }
    const access = await assertCanAccessOpportunity(opportunityId, taskId);
    if (!access.ok) {
      return { success: false, error: access.error };
    }

    const requested =
      version != null && Number.isFinite(version) && version > 0 ? Math.trunc(version) : undefined;
    const raw = requested
      ? await getSheetByOpportunityVersion(opportunityId, requested)
      : await fetchMeasurementSheet(opportunityId);
    if (!raw) {
      return { success: false, error: "Sem ficha de medições para este serviço." };
    }
    if (raw.opportunityId && raw.opportunityId !== opportunityId) {
      return { success: false, error: "Acesso não autorizado." };
    }

    const sheet = stripMeasurementSheetPrices(await attachOpportunityServiceNumber(raw));
    const versions = await listSheetVersions(opportunityId);
    return { success: true, data: { sheet, versions } };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível carregar a ficha de medições."),
    };
  }
}

export type MeasurementPipelineServiceHit = Awaited<
  ReturnType<typeof searchPipelineServicesForMeasurements>
>[number];

export async function searchPipelineServicesForMeasurementsAction(
  query: string
): Promise<ActionResponse<MeasurementPipelineServiceHit[]>> {
  try {
    const session = await getAppSession();
    if (!session?.user.role || !canAccessAdminPanel(session.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    const data = await searchPipelineServicesForMeasurements(query, 20);
    return { success: true, data };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível pesquisar serviços."),
    };
  }
}

export async function getAdminMeasurementSeedPayloadAction(
  opportunityId: string
): Promise<ActionResponse<MeasurementsPayload>> {
  try {
    const session = await getAppSession();
    if (!session?.user.role || !canAccessAdminPanel(session.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    const task = await resolveOpportunityMeasurementTask(opportunityId);
    if (!task) {
      return {
        success: false,
        error:
          "Este serviço não tem nenhuma visita no CRM. Agende uma visita antes de inserir medições.",
      };
    }
    const existing = await getLatestMeasurementsPayload(opportunityId);
    if (existing?.groups?.length) {
      return { success: true, data: existing };
    }
    return { success: true, data: { groups: [] } };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível preparar o formulário."),
    };
  }
}

export async function getAdminMeasurementPayloadAction(
  opportunityId: string
): Promise<ActionResponse<MeasurementsPayload>> {
  try {
    const session = await getAppSession();
    if (!session?.user.role || !canAccessAdminPanel(session.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    const payload = await getLatestMeasurementsPayload(opportunityId);
    if (!payload?.groups?.length) {
      return { success: false, error: "Sem medições para editar." };
    }
    return { success: true, data: payload };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível carregar as medições."),
    };
  }
}

export async function listDeletedMeasurementSheetsAction(
  search?: string
): Promise<ActionResponse<Awaited<ReturnType<typeof listLatestMeasurementSheetsForAdmin>>>> {
  try {
    const ctx = await getAppSession();
    if (!ctx?.user.role || !canAccessAdminPanel(ctx.user.role)) {
      return { success: false, error: "Acesso não autorizado." };
    }
    const data = await listLatestMeasurementSheetsForAdmin({ search, limit: 150, deleted: true });
    return { success: true, data };
  } catch (error: unknown) {
    return {
      success: false,
      error: toUserMessage(error, "Não foi possível carregar as medições apagadas."),
    };
  }
}



