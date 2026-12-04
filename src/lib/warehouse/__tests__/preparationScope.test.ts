import { beforeEach, describe, expect, it, vi } from "vitest";
import { CRM_STAGES } from "@/lib/crm/contract";

vi.mock("@/lib/crm/tasks/queries", () => ({
  fetchOpportunityPipelineContext: vi.fn(),
}));

vi.mock("@/lib/measurements/db/client", () => ({
  isMeasurementsDbConfigured: vi.fn(() => true),
  measurementsQuery: vi.fn(),
}));

import { fetchOpportunityPipelineContext } from "@/lib/crm/tasks/queries";
import { measurementsQuery } from "@/lib/measurements/db/client";
import { assertOpportunityInWarehousePreparation } from "@/lib/warehouse/preparationScope";

describe("assertOpportunityInWarehousePreparation", () => {
  beforeEach(() => {
    vi.mocked(fetchOpportunityPipelineContext).mockReset();
  });

  it("recusa oportunidade fora de PREPARACAO", async () => {
    vi.mocked(fetchOpportunityPipelineContext).mockResolvedValue({
      id: "opp-1",
      stage: CRM_STAGES.ENCOMENDA,
    } as Awaited<ReturnType<typeof fetchOpportunityPipelineContext>>);

    const result = await assertOpportunityInWarehousePreparation("opp-1");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("preparação");
    }
  });

  it("aceita PREPARACAO", async () => {
    vi.mocked(fetchOpportunityPipelineContext).mockResolvedValue({
      id: "opp-1",
      stage: CRM_STAGES.PREPARACAO,
    } as Awaited<ReturnType<typeof fetchOpportunityPipelineContext>>);

    const result = await assertOpportunityInWarehousePreparation("opp-1");
    expect(result).toEqual({ ok: true });
  });
});

describe("assertWarehouseMeasurementLineAccess", () => {
  beforeEach(() => {
    vi.mocked(fetchOpportunityPipelineContext).mockReset();
    vi.mocked(measurementsQuery).mockReset();
  });

  it("liga linha à oportunidade em PREPARACAO", async () => {
    const { assertWarehouseMeasurementLineAccess } = await import(
      "@/lib/warehouse/preparationScope"
    );
    vi.mocked(measurementsQuery).mockResolvedValue([
      { opportunity_id: "11111111-1111-4111-8111-111111111111" },
    ]);
    vi.mocked(fetchOpportunityPipelineContext).mockResolvedValue({
      id: "11111111-1111-4111-8111-111111111111",
      stage: CRM_STAGES.PREPARACAO,
    } as Awaited<ReturnType<typeof fetchOpportunityPipelineContext>>);

    const lineId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const result = await assertWarehouseMeasurementLineAccess(lineId);
    expect(result).toEqual({
      ok: true,
      opportunityId: "11111111-1111-4111-8111-111111111111",
    });
  });
});