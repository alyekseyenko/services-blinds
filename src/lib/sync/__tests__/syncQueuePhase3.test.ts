import { describe, expect, it } from "vitest";
import {
  matchesMeasurementsSaveQueueItem,
  matchesStatusUpdateQueueItem,
} from "@/lib/sync/syncQueuePurge";
import { shouldReplacePendingStatusUpdate } from "@/lib/sync/syncQueueStatusCoalesce";
import { visitSyncBlockerMessage } from "@/lib/sync/syncQueueVisitGuard";
import { resolveActionErrorCode } from "@/lib/sync/syncQueuePolicy";
import type { SyncQueueItem } from "@/lib/db";

describe("sync queue phase 3 helpers", () => {
  it("D-02: identifica medições e estado para limpar após sucesso online", () => {
    const meas: SyncQueueItem = {
      taskId: "t1",
      action: "SAVE_MEASUREMENTS",
      status: "pending",
      payload: { opportunityId: "o1" },
      timestamp: 1,
    };
    const status: SyncQueueItem = {
      taskId: "t1",
      action: "UPDATE_STATUS",
      status: "failed",
      payload: {},
      timestamp: 2,
    };
    expect(matchesMeasurementsSaveQueueItem(meas, "t1", "o1")).toBe(true);
    expect(matchesMeasurementsSaveQueueItem(meas, "t1", "o2")).toBe(false);
    expect(matchesStatusUpdateQueueItem(status, "t1")).toBe(true);
    expect(matchesStatusUpdateQueueItem(status, "t2")).toBe(false);
  });

  it("D-03: não substitui UPDATE_STATUS pendente com serviço extra na fila", () => {
    expect(shouldReplacePendingStatusUpdate(false)).toBe(true);
    expect(shouldReplacePendingStatusUpdate(true)).toBe(false);
  });

  it("D-11: unexpected response mapeia para sessão", () => {
    expect(resolveActionErrorCode("An unexpected response was received from the server.")).toBe(
      "session"
    );
  });

  it("D-22: mensagem de bloqueio prioriza medições", () => {
    expect(visitSyncBlockerMessage(["measurements", "photos"])).toContain("medições");
  });
});