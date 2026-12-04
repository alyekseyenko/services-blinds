import { describe, expect, it } from "vitest";

const measurementsDbUrl = process.env.MEASUREMENTS_DATABASE_URL?.trim();

describe.skipIf(!measurementsDbUrl)("measurements migrations (Postgres CI)", () => {
  it("aplica todas as migrações SQL sem pendentes", async () => {
    const { runMeasurementsMigrations, getMeasurementsMigrationStatus } = await import(
      "../migrate"
    );
    await runMeasurementsMigrations();
    const status = await getMeasurementsMigrationStatus();
    expect(status.migrationsDirFound).toBe(true);
    expect(status.pending).toEqual([]);
    expect(status.appliedCount).toBeGreaterThan(0);
    expect(status.appliedCount).toBe(status.expectedCount);
  });
});