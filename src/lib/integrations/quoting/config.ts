import "server-only";

export function isQuotingSyncEnabled(): boolean {
  return (
    process.env.QUOTING_SYNC_ENABLED === "1" &&
    Boolean((process.env.QUOTING_API_URL || "").trim()) &&
    Boolean((process.env.MEASUREMENTS_SYNC_SECRET || "").trim())
  );
}

export function quotingApiBaseUrl(): string {
  return (process.env.QUOTING_API_URL || "").replace(/\/$/, "");
}

export function quotingPublicBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_QUOTING_URL || "").replace(/\/$/, "");
}