export function logoutBlockedTitle(pendingSyncTotal: number, unsavedDraftCount: number): string {
  if (pendingSyncTotal > 0 && unsavedDraftCount > 0) {
    return "Alterações por enviar";
  }
  if (unsavedDraftCount > 0) {
    return "Medições por guardar";
  }
  return "Alterações por sincronizar";
}

export function logoutBlockedDescription(
  pendingSyncTotal: number,
  unsavedDraftCount: number
): string {
  const parts: string[] = [];
  if (pendingSyncTotal > 0) {
    parts.push(
      pendingSyncTotal === 1
        ? "Tem 1 alteração por enviar ao CRM."
        : `Tem ${pendingSyncTotal} alterações por enviar ao CRM.`
    );
  }
  if (unsavedDraftCount > 0) {
    parts.push(
      unsavedDraftCount === 1
        ? "Tem 1 rascunho de medições no telemóvel sem «Guardar»."
        : `Tem ${unsavedDraftCount} rascunhos de medições no telemóvel sem «Guardar».`
    );
  }
  parts.push(
    pendingSyncTotal > 0
      ? "Use «Tentar sincronizar» ou guarde as medições antes de terminar sessão."
      : "Abra a visita e toque em «Guardar» nas medições antes de terminar sessão."
  );
  return parts.join(" ");
}