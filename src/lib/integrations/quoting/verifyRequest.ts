import { createHmac, timingSafeEqual } from "crypto";

const MAX_SKEW_SEC = 300;

export function verifyQuotingHmacRequest(
  rawBody: Buffer,
  timestampHeader: string | null,
  signatureHeader: string | null
): boolean {
  const secret = process.env.MEASUREMENTS_SYNC_SECRET || "";
  if (!secret || !timestampHeader || !signatureHeader) return false;
  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > MAX_SKEW_SEC) return false;
  const expected = createHmac("sha256", secret)
    .update(`${timestampHeader}.${rawBody.toString("utf8")}`)
    .digest("hex");
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}