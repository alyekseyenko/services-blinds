import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/server/healthProbes", () => ({
  probeMeasurementsDb: vi.fn(),
}));

vi.mock("@/lib/measurements/db/migrate", () => ({
  getMeasurementsMigrationStatus: vi.fn(),
}));

vi.mock("@/lib/auth/session.server", () => ({
  getAppSession: vi.fn(),
}));

import { GET } from "@/app/api/health/route";
import { probeMeasurementsDb } from "@/lib/server/healthProbes";
import { getMeasurementsMigrationStatus } from "@/lib/measurements/db/migrate";

describe("GET /api/health?probe=ready", () => {
  beforeEach(() => {
    vi.mocked(probeMeasurementsDb).mockResolvedValue({ status: "connected", latencyMs: 1 });
  });

  it("devolve 503 quando há migrações pendentes", async () => {
    vi.mocked(getMeasurementsMigrationStatus).mockResolvedValue({
      configured: true,
      migrationsDirFound: true,
      pending: ["009_pending.sql"],
      appliedCount: 1,
      expectedCount: 2,
    });

    const res = await GET(new Request("http://localhost/api/health?probe=ready"));
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.probe).toBe("ready");
    expect(body.status).toBe("unhealthy");
  });

  it("devolve 200 quando Postgres e migrações estão OK", async () => {
    vi.mocked(getMeasurementsMigrationStatus).mockResolvedValue({
      configured: true,
      migrationsDirFound: true,
      pending: [],
      appliedCount: 8,
      expectedCount: 8,
    });

    const res = await GET(new Request("http://localhost/api/health?probe=ready"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("healthy");
  });
});