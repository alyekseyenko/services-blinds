import { db, type SyncQueueItem } from "@/lib/db";

export function matchesMeasurementsSaveQueueItem(
  item: SyncQueueItem,
  taskId: string,
  opportunityId: string
): boolean {
  return (
    item.action === "SAVE_MEASUREMENTS" &&
    item.taskId === taskId &&
    String(item.payload?.opportunityId ?? "") === opportunityId
  );
}

export function matchesStatusUpdateQueueItem(item: SyncQueueItem, taskId: string): boolean {
  return item.action === "UPDATE_STATUS" && item.taskId === taskId;
}

export async function purgeSyncQueueItems(
  predicate: (item: SyncQueueItem) => boolean
): Promise<void> {
  const rows = await db.syncQueue.toArray();
  for (const item of rows) {
    if (!predicate(item) || !item.id) continue;
    if (item.status !== "pending" && item.status !== "failed") continue;
    await db.syncQueue.delete(item.id);
  }
}

export async function purgeMeasurementsQueueAfterOnlineSuccess(
  taskId: string,
  opportunityId: string
): Promise<void> {
  await purgeSyncQueueItems(
    (item) =>
      matchesMeasurementsSaveQueueItem(item, taskId, opportunityId)
  );
}

export async function purgeStatusUpdateQueueAfterOnlineSuccess(taskId: string): Promise<void> {
  await purgeSyncQueueItems((item) => matchesStatusUpdateQueueItem(item, taskId));
}

export async function purgeVisitServiceQueueAfterOnlineSuccess(
  taskId: string,
  clientRequestId: string
): Promise<void> {
  await purgeSyncQueueItems(
    (item) =>
      item.action === "CREATE_VISIT_SERVICE" &&
      item.taskId === taskId &&
      String(item.payload?.clientRequestId ?? "") === clientRequestId
  );
}