import { createHmac } from "crypto";

export function quotingSigningHeaders(secret: string, rawBody: string): Record<string, string> {
  const ts = String(Math.floor(Date.now() / 1000));
  const payload = `${ts}.${rawBody}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return {
    "Content-Type": "application/json",
    "X-Quote-Timestamp": ts,
    "X-Quote-Signature": sig,
  };
}