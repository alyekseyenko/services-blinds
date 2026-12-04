import "server-only";
import { quotingSigningHeaders } from "./hmac";
import { buildQuotingIngestPayload } from "./buildIngestPayload";
import { isQuotingSyncEnabled, quotingApiBaseUrl } from "./config";

export async function publishMeasurementSheetToQuoting(sheetId: string): Promise<void> {
  if (!isQuotingSyncEnabled()) return;

  const payload = await buildQuotingIngestPayload(sheetId, "sheet.updated");
  if (!payload) {
    throw new Error(`Ficha ${sheetId} não encontrada para sync de orçamentos.`);
  }

  const rawBody = JSON.stringify(payload);
  const secret = process.env.MEASUREMENTS_SYNC_SECRET || "";
  const url = `${quotingApiBaseUrl()}/api/v1/measurements/ingest`;
  const headers: Record<string, string> = {
    ...quotingSigningHeaders(secret, rawBody),
  };
  if (url.includes("ngrok")) {
    headers["Ngrok-Skip-Browser-Warning"] = "true";
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: rawBody,
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Orçamentos ingest (${res.status}): ${text.slice(0, 400)}`);
  }
}