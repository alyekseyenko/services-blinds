import "server-only";
import { serverTriggerMeasurementsReport } from "@/lib/notificationAction";
import {
  fetchPendingOutboxEvents,
  markOutboxFailed,
  markOutboxProcessed,
} from "./repo";
import { publishMeasurementSheetToQuoting } from "@/lib/integrations/quoting/publishIngest";
import { projectTwentyProdutosForSheet } from "./projectTwenty";

const BATCH_MUTEX = { running: false };

export const MEASUREMENTS_OUTBOX_BATCH_TIMEOUT_MS = 120_000;

function assertEnqueueSuccess(
  label: string,
  result: { success: boolean; error?: string }
): void {
  if (!result.success) {
    throw new Error(result.error?.trim() || label);
  }
}

export async function processMeasurementsOutboxBatch(): Promise<void> {
  if (BATCH_MUTEX.running) return;
  BATCH_MUTEX.running = true;
  try {
    const events = await fetchPendingOutboxEvents(15);
    for (const event of events) {
      try {
        if (event.event_type === "project_twenty_produtos") {
          await projectTwentyProdutosForSheet(event.sheet_id);
        } else if (event.event_type === "quoting_sheet_ingest") {
          await publishMeasurementSheetToQuoting(event.sheet_id);
        } else if (event.event_type === "n8n_measurements_report") {
          const payload = event.payload as {
            taskId?: string;
            opportunityId?: string;
            measurements?: unknown;
            clientName?: string;
            address?: string;
            nsi?: string;
            clientRequestId?: string;
          };
          const enqueueResult = await serverTriggerMeasurementsReport({
            taskId: payload.taskId,
            opportunityId: payload.opportunityId,
            measurements: payload.measurements,
            clientName: payload.clientName || "Cliente",
            address: payload.address || "",
            nsi: payload.nsi || "N/A",
            clientRequestId: payload.clientRequestId || event.client_request_id,
          });
          assertEnqueueSuccess(
            "Falha ao enfileirar relatório de medições na outbox n8n.",
            enqueueResult
          );
        }
        await markOutboxProcessed(event.id);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        await markOutboxFailed(event.id, message);
      }
    }
  } finally {
    BATCH_MUTEX.running = false;
  }
}

export async function processMeasurementsOutboxBatchWithTimeout(
  timeoutMs = MEASUREMENTS_OUTBOX_BATCH_TIMEOUT_MS
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      processMeasurementsOutboxBatch(),
      new Promise<void>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("Timeout ao processar outbox SQL das medições."));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}