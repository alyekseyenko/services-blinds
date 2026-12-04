import "server-only";

import { logger } from "@/lib/logger";
import type { E2ESuiteReport } from "@/lib/observability/e2eTypes";
import { getObservabilityStatus } from "@/lib/server/observabilityHistory";

/** Webhook opcional (n8n/Slack) quando a suite automática fica CRITICAL duas vezes seguidas. */
export async function maybeSendObservabilityCriticalAlert(
  report: E2ESuiteReport
): Promise<void> {
  if (report.overallStatus !== "CRITICAL") return;

  const url = process.env.OBSERVABILITY_ALERT_WEBHOOK_URL?.trim();
  if (!url) return;

  const { history } = getObservabilityStatus();
  const current = history[0];
  const previous = history[1];
  const consecutiveCritical =
    current?.overallStatus === "CRITICAL" && previous?.overallStatus === "CRITICAL";
  if (!consecutiveCritical) {
    logger.info(
      "[ObservabilityAlert] CRITICAL ignorado — aguardar segunda falha consecutiva antes do webhook."
    );
    return;
  }

  const failedChecks = report.checks
    .filter((check) => check.status === "FAIL")
    .map((check) => ({ id: check.id, message: check.message }));

  const body = JSON.stringify({
    overallStatus: report.overallStatus,
    score: report.score,
    trigger: report.trigger,
    timestamp: report.timestamp,
    deploymentId: report.deploymentId,
    failedChecks,
  });

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      logger.warn("[ObservabilityAlert] Webhook respondeu com erro.", {
        status: response.status,
      });
    }
  } catch (error) {
    logger.warn("[ObservabilityAlert] Falha ao enviar webhook.", {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}