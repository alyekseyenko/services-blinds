/** Não substituir UPDATE_STATUS pendente se um serviço no local ainda não foi sincronizado (ordem da fila). */
export function shouldReplacePendingStatusUpdate(visitServicePending: boolean): boolean {
  return !visitServicePending;
}