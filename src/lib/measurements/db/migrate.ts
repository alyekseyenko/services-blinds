import "server-only";
import { readFileSync } from "fs";
import { join } from "path";
import { getMeasurementsPool, isMeasurementsDbConfigured } from "./client";
import {
  listMeasurementMigrationFiles,
  resolveMeasurementsMigrationsDir,
} from "./migrationsDir";

let migrationsReady = false;

export function areMeasurementsMigrationsReady(): boolean {
  return migrationsReady;
}

export async function getMeasurementsMigrationStatus(): Promise<{
  configured: boolean;
  migrationsDirFound: boolean;
  pending: string[];
  appliedCount: number;
  expectedCount: number;
}> {
  if (!isMeasurementsDbConfigured()) {
    return {
      configured: false,
      migrationsDirFound: false,
      pending: [],
      appliedCount: 0,
      expectedCount: 0,
    };
  }

  const migrationsDir = resolveMeasurementsMigrationsDir();
  if (!migrationsDir) {
    return {
      configured: true,
      migrationsDirFound: false,
      pending: [],
      appliedCount: 0,
      expectedCount: 0,
    };
  }

  const expected = listMeasurementMigrationFiles(migrationsDir);
  const pool = getMeasurementsPool();
  const applied = await pool.query<{ name: string }>(
    "SELECT name FROM measurement_schema_migrations"
  );
  const appliedSet = new Set(applied.rows.map((r) => r.name));
  const pending = expected.filter((f) => !appliedSet.has(f));

  return {
    configured: true,
    migrationsDirFound: true,
    pending,
    appliedCount: applied.rows.length,
    expectedCount: expected.length,
  };
}

export async function runMeasurementsMigrations(): Promise<void> {
  if (!isMeasurementsDbConfigured()) {
    migrationsReady = true;
    return;
  }

  const migrationsDir = resolveMeasurementsMigrationsDir();
  if (!migrationsDir) {
    throw new Error("Pasta de migrações das medições não encontrada na imagem.");
  }

  const pool = getMeasurementsPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS measurement_schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const applied = await pool.query<{ name: string }>(
    "SELECT name FROM measurement_schema_migrations"
  );
  const appliedSet = new Set(applied.rows.map((r) => r.name));

  const files = listMeasurementMigrationFiles(migrationsDir);

  for (const file of files) {
    if (appliedSet.has(file)) continue;
    const sql = readFileSync(join(migrationsDir, file), "utf-8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("INSERT INTO measurement_schema_migrations (name) VALUES ($1)", [
        file,
      ]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  migrationsReady = true;
}
