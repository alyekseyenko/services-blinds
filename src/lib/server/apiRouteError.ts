import { toUserMessage } from "@/lib/userMessages";

/** Mensagem segura para respostas JSON de rotas API (sem detalhes internos). */
export function apiRouteErrorMessage(error: unknown, fallback: string): string {
  return toUserMessage(error, fallback);
}