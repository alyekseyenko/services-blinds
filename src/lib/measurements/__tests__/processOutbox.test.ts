import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchPending = vi.fn();
const markProcessed = vi.fn();
const markFailed = vi.fn();
const serverTriggerMeasurementsReport = vi.fn();

vi.mock("@/lib/measurements/repo", () => ({
  fetchPendingOutboxEvents: (...args: unknown[]) => fetchPending(...args),
  markOutboxProcessed: (...args: unknown[]) => markProcessed(...args),
  markOutboxFailed: (...args: unknown[]) => markFailed(...args),
}));

vi.mock("@/lib/notificationAction", () => ({
  serverTriggerMeasurementsReport: (...args: unknown[]) =>
    serverTriggerMeasurementsReport(...args),
}));

vi.mock("@/lib/integrations/quoting/publishIngest", () => ({
  publishMeasurementSheetToQuoting: vi.fn(),
}));

vi.mock("@/lib/measurements/projectTwenty", () => ({
  projectTwentyProdutosForSheet: vi.fn(),
}));

describe("processMeasurementsOutboxBatch", () => {
  beforeEach(() => {
    fetchPending.mockReset();
    markProcessed.mockReset();
    markFailed.mockReset();
    serverTriggerMeasurementsReport.mockReset();
  });

  it("marca falha quando o enqueue do relatório devolve success false", async () => {
    fetchPending.mockResolvedValue([
      {
        id: "evt-1",
        sheet_id: "sheet-1",
        event_type: "n8n_measurements_report",
        payload: { taskId: "t1" },
        client_request_id: "cr1",
      },
    ]);
    serverTriggerMeasurementsReport.mockResolvedValue({
      success: false,
      error: "Outbox cheia",
    });

    const { processMeasurementsOutboxBatch } = await import("@/lib/measurements/processOutbox");
    await processMeasurementsOutboxBatch();

    expect(markProcessed).not.toHaveBeenCalled();
    expect(markFailed).toHaveBeenCalledWith("evt-1", "Outbox cheia");
  });

  it("marca processado quando o enqueue do relatório tem sucesso", async () => {
    fetchPending.mockResolvedValue([
      {
        id: "evt-2",
        sheet_id: "sheet-2",
        event_type: "n8n_measurements_report",
        payload: { taskId: "t2" },
        client_request_id: null,
      },
    ]);
    serverTriggerMeasurementsReport.mockResolvedValue({ success: true, outboxId: "o1" });

    const { processMeasurementsOutboxBatch } = await import("@/lib/measurements/processOutbox");
    await processMeasurementsOutboxBatch();

    expect(markProcessed).toHaveBeenCalledWith("evt-2");
    expect(markFailed).not.toHaveBeenCalled();
  });
});