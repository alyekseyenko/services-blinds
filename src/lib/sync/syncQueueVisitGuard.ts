import { db } from "@/lib/db";

export type VisitSyncBlockReason =
  | "measurements"
  | "visit_service"
  | "note"
  | "photos";

export async function getVisitSyncBlockers(
  taskId: string,
  opportunityId?: string
): Promise<VisitSyncBlockReason[]> {
  const reasons: VisitSyncBlockReason[] = [];
  const items = await db.syncQueue.where("taskId").equals(taskId).toArray();
  const open = items.filter((i) => i.status === "pending" || i.status === "failed");

  for (const item of open) {
    if (item.action === "SAVE_MEASUREMENTS") {
      if (!opportunityId || String(item.payload?.opportunityId ?? "") === opportunityId) {
        reasons.push("measurements");
      }
    } else if (item.action === "CREATE_VISIT_SERVICE") {
      reasons.push("visit_service");
    } else if (item.action === "ADD_NOTE") {
      reasons.push("note");
    }
  }

  const photoOpen = await db.visitPhotoQueue
    .where("taskId")
    .equals(taskId)
    .filter((p) => p.status === "pending" || p.status === "failed")
    .count();
  if (photoOpen > 0) {
    reasons.push("photos");
  }

  return [...new Set(reasons)];
}

export function visitSyncBlockerMessage(reasons: VisitSyncBlockReason[]): string {
  if (reasons.includes("measurements")) {
    return "As medições ainda estão na fila de sincronização. Aguarde a rede ou abra a fila.";
  }
  if (reasons.includes("photos")) {
    return "Fotos da visita ainda a sincronizar. Aguarde ou abra a fila.";
  }
  if (reasons.includes("visit_service")) {
    return "Um serviço no local ainda não foi sincronizado. Aguarde antes de fechar a visita.";
  }
  if (reasons.includes("note")) {
    return "Uma nota ainda está na fila de sincronização.";
  }
  return "Alterações pendentes na fila. Sincronize antes de fechar a visita.";
}