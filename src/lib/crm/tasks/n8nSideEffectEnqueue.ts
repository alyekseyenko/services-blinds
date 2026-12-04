export type N8nEnqueueResult = {
  success?: boolean;
  error?: string;
};

export function n8nSideEffectFailureMessages(
  results: PromiseSettledResult<unknown>[]
): string[] {
  const messages: string[] = [];
  for (const result of results) {
    if (result.status === "rejected") {
      const reason = result.reason;
      messages.push(reason instanceof Error ? reason.message : String(reason));
      continue;
    }
    const value = result.value as N8nEnqueueResult | null | undefined;
    if (value && typeof value === "object" && value.success === false) {
      messages.push(value.error?.trim() || "Falha ao enfileirar automação n8n.");
    }
  }
  return messages;
}