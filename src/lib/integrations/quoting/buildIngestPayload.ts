import "server-only";
import { measurementsQuery, isMeasurementsDbConfigured } from "@/lib/measurements/db/client";
import { getSheetById } from "@/lib/measurements/repo";
import type { MeasurementGroupRow, MeasurementLineRow, MeasurementSheetRow } from "@/lib/measurements/types";

async function loadGroupsAndLines(sheetId: string): Promise<{
  groups: MeasurementGroupRow[];
  linesByGroup: Map<string, MeasurementLineRow[]>;
}> {
  const groups = await measurementsQuery<MeasurementGroupRow>(
    `SELECT * FROM measurement_group WHERE sheet_id = $1 ORDER BY sort_index ASC`,
    [sheetId]
  );
  const lines = await measurementsQuery<MeasurementLineRow>(
    `SELECT ml.* FROM measurement_line ml
     INNER JOIN measurement_group mg ON mg.id = ml.group_id
     WHERE mg.sheet_id = $1
     ORDER BY mg.sort_index ASC, ml.sort_index ASC`,
    [sheetId]
  );
  const linesByGroup = new Map<string, MeasurementLineRow[]>();
  for (const line of lines) {
    const bucket = linesByGroup.get(line.group_id) ?? [];
    bucket.push(line);
    linesByGroup.set(line.group_id, bucket);
  }
  return { groups, linesByGroup };
}

export type QuotingIngestPayload = {
  event_type: "sheet.submitted" | "sheet.updated" | "sheet.deleted";
  sheet_id: string;
  opportunity_id: string;
  task_id: string | null;
  version: number;
  status: string;
  deleted_at: string | null;
  client_name: string;
  client_nif: string | null;
  client_phone: string | null;
  client_email: string | null;
  nsi: string | null;
  address: string;
  service_label: string | null;
  technician_name: string | null;
  visit_at: string | null;
  general_notes: string | null;
  groups: Array<{
    group_id: string;
    sort_index: number;
    product_type: string;
    product_label: string | null;
    material: string | null;
    model: string | null;
    ral: string | null;
    fabric: string | null;
    reference: string | null;
    activation: string | null;
    observations: string | null;
    dimension_mode: string | null;
    group_extra: Record<string, unknown>;
    rows: Array<{
      line_id: string;
      sort_index: number;
      qty: number;
      width_mm: number;
      height_mm: number;
      opening_width_mm: number | null;
      opening_height_mm: number | null;
      exterior_width_mm: number | null;
      exterior_height_mm: number | null;
      depth_mm: number | null;
      division: string | null;
      fixation: string | null;
      controls: string | null;
      notes: string | null;
      line_extra: Record<string, unknown>;
    }>;
  }>;
};

export async function buildQuotingIngestPayload(
  sheetId: string,
  eventType: QuotingIngestPayload["event_type"] = "sheet.updated"
): Promise<QuotingIngestPayload | null> {
  if (!isMeasurementsDbConfigured()) return null;

  const rows = await measurementsQuery<MeasurementSheetRow>(
    `SELECT * FROM measurement_sheet WHERE id = $1`,
    [sheetId]
  );
  const sheetRow = rows[0];
  if (!sheetRow) return null;

  if (sheetRow.deleted_at) {
    return {
      event_type: "sheet.deleted",
      sheet_id: sheetRow.id,
      opportunity_id: sheetRow.opportunity_id,
      task_id: sheetRow.task_id,
      version: sheetRow.version,
      status: sheetRow.status,
      deleted_at: new Date(sheetRow.deleted_at).toISOString(),
      client_name: sheetRow.client_name,
      client_nif: sheetRow.client_nif ?? null,
      client_phone: sheetRow.client_phone ?? null,
      client_email: sheetRow.client_email ?? null,
      nsi: sheetRow.nsi,
      address: sheetRow.address,
      service_label: sheetRow.service_label,
      technician_name: sheetRow.technician_name,
      visit_at: sheetRow.visit_at ? new Date(sheetRow.visit_at).toISOString() : null,
      general_notes: sheetRow.general_notes ?? null,
      groups: [],
    };
  }

  const sheet = await getSheetById(sheetId);
  if (!sheet) return null;

  const { groups: dbGroups, linesByGroup } = await loadGroupsAndLines(sheetId);

  const groups = sheet.groups.map((g, idx) => {
    const dbGroup = dbGroups[idx];
    const dbLines = dbGroup ? linesByGroup.get(dbGroup.id) ?? [] : [];
    return {
      group_id: dbGroup?.id ?? `missing-${idx}`,
      sort_index: dbGroup?.sort_index ?? idx,
      product_type: g.productType,
      product_label: g.productLabel,
      material: g.materialLabel ?? dbGroup?.material ?? null,
      model: dbGroup?.model ?? null,
      ral: g.colorLabel ?? dbGroup?.ral ?? null,
      fabric: g.fabricLabel ?? dbGroup?.fabric ?? null,
      reference: g.referenceLabel ?? dbGroup?.reference ?? null,
      activation: g.activationLabel ?? dbGroup?.activation ?? null,
      observations: g.observations ?? dbGroup?.observations ?? null,
      dimension_mode: g.dimensionMode ?? null,
      group_extra: (dbGroup?.group_extra as Record<string, unknown>) ?? {},
      rows: g.rows.map((row, rowIdx) => {
        const dbLine = dbLines[rowIdx];
        const extra = (dbLine?.line_extra as Record<string, unknown>) ?? {};
        return {
          line_id: row.lineId ?? dbLine?.id ?? `line-${rowIdx}`,
          sort_index: dbLine?.sort_index ?? rowIdx,
          qty: Number(row.qty) || 0,
          width_mm: Number(row.widthMm) || 0,
          height_mm: Number(row.heightMm) || 0,
          opening_width_mm: row.openingWidthMm ?? null,
          opening_height_mm: row.openingHeightMm ?? null,
          exterior_width_mm: row.exteriorWidthMm ?? null,
          exterior_height_mm: row.exteriorHeightMm ?? null,
          depth_mm: row.depthMm ?? null,
          division: row.division ?? dbLine?.division ?? null,
          fixation: row.fixation ?? dbLine?.fixation ?? null,
          controls: row.controls ?? dbLine?.controls ?? null,
          notes: row.notes ?? dbLine?.notes ?? null,
          line_extra: extra,
        };
      }),
    };
  });

  return {
    event_type: sheetRow.deleted_at ? "sheet.deleted" : eventType,
    sheet_id: sheetRow.id,
    opportunity_id: sheetRow.opportunity_id,
    task_id: sheetRow.task_id,
    version: sheetRow.version,
    status: sheetRow.status,
    deleted_at: sheetRow.deleted_at ? new Date(sheetRow.deleted_at).toISOString() : null,
    client_name: sheetRow.client_name,
    client_nif: sheetRow.client_nif ?? null,
    client_phone: sheetRow.client_phone ?? null,
    client_email: sheetRow.client_email ?? null,
    nsi: sheetRow.nsi,
    address: sheetRow.address,
    service_label: sheetRow.service_label,
    technician_name: sheetRow.technician_name,
    visit_at: sheetRow.visit_at ? new Date(sheetRow.visit_at).toISOString() : null,
    general_notes: sheetRow.general_notes ?? null,
    groups,
  };
}