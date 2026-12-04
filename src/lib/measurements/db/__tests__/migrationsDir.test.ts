import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import {
  listMeasurementMigrationFiles,
  resolveMeasurementsMigrationsDir,
} from "../migrationsDir";

describe("measurements migrations dir", () => {
  it("resolveMeasurementsMigrationsDir encontra ficheiros SQL no repo", () => {
    const dir = resolveMeasurementsMigrationsDir();
    expect(dir).not.toBeNull();
    const files = listMeasurementMigrationFiles(dir!);
    expect(files.length).toBeGreaterThanOrEqual(9);
    expect(files[0]).toMatch(/\.sql$/);
  });

  it(".dockerignore não exclui migrações das medições", () => {
    const dockerignore = readFileSync(join(process.cwd(), ".dockerignore"), "utf-8");
    expect(dockerignore).toContain("!src/lib/measurements/db/migrations/*.sql");
  });
});