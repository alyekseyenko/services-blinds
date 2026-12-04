import "server-only";

import { existsSync, readdirSync } from "fs";
import { join } from "path";

const RELATIVE_MIGRATIONS = "src/lib/measurements/db/migrations";

export function resolveMeasurementsMigrationsDir(): string | null {
  const candidates = [join(process.cwd(), RELATIVE_MIGRATIONS)];

  for (const dir of candidates) {
    if (!existsSync(dir)) continue;
    const hasSql = readdirSync(dir).some((f) => f.endsWith(".sql"));
    if (hasSql) return dir;
  }

  return null;
}

export function listMeasurementMigrationFiles(migrationsDir: string): string[] {
  return readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}