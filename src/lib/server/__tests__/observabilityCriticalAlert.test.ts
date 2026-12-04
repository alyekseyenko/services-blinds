import { afterEach, describe, expect, it, vi } from "vitest";
import type { E2ESuiteReport } from "@/lib/observability/e2eTypes";
import { maybeSendObservabilityCriticalAlert } from "@/lib/server/observabilityCriticalAlert";

function criticalReport(): E2ESuiteReport {
  return {
    id: "test-run",
    timestamp: new Date().toISOString(),
    depth: "safe",
    trigger: "scheduled",
    overallStatus: "CRITICAL",
    totalDurationMs: 100,
    score: {
      passed: 0,
      warned: 0,
      failed: 1,
      skipped: 0,
      total: 1,
      percentage: 0,
    },
    regressions: [],
    checks: [
      {
        id: "check-a",
        name: "Check A",
        status: "FAIL",
        message: "falhou",
        latencyMs: 1,
        category: "APP",
        tier: "safe",
      },
    ],
    logs: [],
  };
}

describe("maybeSendObservabilityCriticalAlert", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.OBSERVABILITY_ALERT_WEBHOOK_URL;
  });

  it("não envia quando o estado não é CRITICAL", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    const report = { ...criticalReport(), overallStatus: "HEALTHY" as const };
    await maybeSendObservabilityCriticalAlert(report);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envia POST quando CRITICAL e URL definida", async () => {
    process.env.OBSERVABILITY_ALERT_WEBHOOK_URL = "https://n8n.example.com/webhook/alert";
    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValue(new Response("", { status: 200 }));
    await maybeSendObservabilityCriticalAlert(criticalReport());
    expect(fetchMock).toHaveBeenCalledWith(
      "https://n8n.example.com/webhook/alert",
      expect.objectContaining({ method: "POST" })
    );
  });
});