import "server-only";
import { isMeasurementsDbConfigured, measurementsQuery } from "@/lib/measurements/db/client";

export type MeasurementQuoteLink = {
  sheetId: string;
  sheetVersion: number;
  opportunityId: string;
  budgetId: string | null;
  budgetNumber: string | null;
  budgetStatus: string | null;
  totalWithTax: number | null;
  budgetUrl: string | null;
  updatedAt: string;
};

export async function upsertMeasurementQuoteLink(row: {
  opportunity_id: string;
  sheet_id: string;
  sheet_version: number;
  budget_id: string | null;
  budget_number: string | null;
  budget_status: string;
  total_with_tax: number;
  budget_url: string | null;
}): Promise<void> {
  if (!isMeasurementsDbConfigured()) return;
  await measurementsQuery(
    `INSERT INTO measurement_quote_link (
       opportunity_id, sheet_id, sheet_version, budget_id, budget_number,
       budget_status, total_with_tax, budget_url, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
     ON CONFLICT (sheet_id, sheet_version) DO UPDATE SET
       budget_id = EXCLUDED.budget_id,
       budget_number = EXCLUDED.budget_number,
       budget_status = EXCLUDED.budget_status,
       total_with_tax = EXCLUDED.total_with_tax,
       budget_url = EXCLUDED.budget_url,
       updated_at = NOW()`,
    [
      row.opportunity_id,
      row.sheet_id,
      row.sheet_version,
      row.budget_id,
      row.budget_number,
      row.budget_status,
      row.total_with_tax,
      row.budget_url,
    ]
  );
}

export async function getQuoteLinksByOpportunityIds(
  opportunityIds: string[]
): Promise<Map<string, MeasurementQuoteLink>> {
  const out = new Map<string, MeasurementQuoteLink>();
  if (!isMeasurementsDbConfigured() || opportunityIds.length === 0) return out;

  const rows = await measurementsQuery<{
    opportunity_id: string;
    sheet_id: string;
    sheet_version: number;
    budget_id: string | null;
    budget_number: string | null;
    budget_status: string | null;
    total_with_tax: string | null;
    budget_url: string | null;
    updated_at: Date;
  }>(
    `SELECT DISTINCT ON (opportunity_id)
       opportunity_id, sheet_id, sheet_version, budget_id, budget_number,
       budget_status, total_with_tax, budget_url, updated_at
     FROM measurement_quote_link
     WHERE opportunity_id = ANY($1::uuid[])
     ORDER BY opportunity_id, updated_at DESC`,
    [opportunityIds]
  );

  for (const r of rows) {
    out.set(r.opportunity_id, {
      sheetId: r.sheet_id,
      sheetVersion: r.sheet_version,
      opportunityId: r.opportunity_id,
      budgetId: r.budget_id,
      budgetNumber: r.budget_number,
      budgetStatus: r.budget_status,
      totalWithTax: r.total_with_tax != null ? Number(r.total_with_tax) : null,
      budgetUrl: r.budget_url,
      updatedAt: new Date(r.updated_at).toISOString(),
    });
  }
  return out;
}

export async function getQuoteLinksBySheetIds(
  sheetIds: string[]
): Promise<Map<string, MeasurementQuoteLink>> {
  const out = new Map<string, MeasurementQuoteLink>();
  if (!isMeasurementsDbConfigured() || sheetIds.length === 0) return out;

  const rows = await measurementsQuery<{
    sheet_id: string;
    sheet_version: number;
    opportunity_id: string;
    budget_id: string | null;
    budget_number: string | null;
    budget_status: string | null;
    total_with_tax: string | null;
    budget_url: string | null;
    updated_at: Date;
  }>(
    `SELECT DISTINCT ON (sheet_id)
       sheet_id, sheet_version, opportunity_id, budget_id, budget_number,
       budget_status, total_with_tax, budget_url, updated_at
     FROM measurement_quote_link
     WHERE sheet_id = ANY($1::uuid[])
     ORDER BY sheet_id, sheet_version DESC`,
    [sheetIds]
  );

  for (const r of rows) {
    out.set(r.sheet_id, {
      sheetId: r.sheet_id,
      sheetVersion: r.sheet_version,
      opportunityId: r.opportunity_id,
      budgetId: r.budget_id,
      budgetNumber: r.budget_number,
      budgetStatus: r.budget_status,
      totalWithTax: r.total_with_tax != null ? Number(r.total_with_tax) : null,
      budgetUrl: r.budget_url,
      updatedAt: new Date(r.updated_at).toISOString(),
    });
  }
  return out;
}