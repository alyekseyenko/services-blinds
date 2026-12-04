import { describe, expect, it, vi, beforeEach } from "vitest";
import type { MeasurementSheetRow } from "@/lib/measurements/types";

vi.mock("@/lib/measurements/db/client", () => ({
  isMeasurementsDbConfigured: vi.fn(() => true),
  measurementsQuery: vi.fn(),
}));

vi.mock("@/lib/measurements/repo", () => ({
  getSheetById: vi.fn(),
}));

import { measurementsQuery } from "@/lib/measurements/db/client";
import { getSheetById } from "@/lib/measurements/repo";
import { buildQuotingIngestPayload } from "@/lib/integrations/quoting/buildIngestPayload";

describe("buildQuotingIngestPayload", () => {
  beforeEach(() => {
    vi.mocked(getSheetById).mockReset();
    vi.mocked(measurementsQuery).mockReset();
  });

  it("emite sheet.deleted sem depender de getSheetById", async () => {
    const deletedAt = new Date("2026-01-01T12:00:00.000Z");
    const row = {
      id: "sheet-del",
      opportunity_id: "opp-1",
      task_id: "task-1",
      version: 2,
      status: "submitted",
      deleted_at: deletedAt,
      client_name: "Cliente",
      client_nif: null,
      client_phone: null,
      client_email: null,
      nsi: null,
      address: "Rua",
      service_label: null,
      technician_name: null,
      technician_user_id: null,
      client_request_id: null,
      visit_at: null,
      general_notes: null,
      created_at: deletedAt,
    } satisfies MeasurementSheetRow;

    vi.mocked(measurementsQuery).mockResolvedValueOnce([row]);

    const payload = await buildQuotingIngestPayload("sheet-del");
    expect(payload?.event_type).toBe("sheet.deleted");
    expect(payload?.groups).toEqual([]);
    expect(getSheetById).not.toHaveBeenCalled();
  });
});