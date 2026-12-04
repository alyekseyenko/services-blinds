import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

describe("fetchCeoWarehouseItemStatsFromDb SQL", () => {
  it("compara opportunity_id com uuid[] e não text[]", () => {
    const src = readFileSync(
      path.join(process.cwd(), "src/lib/measurements/warehouseQueries.ts"),
      "utf8"
    );
    expect(src).toContain("ANY($1::uuid[])");
    expect(src).not.toMatch(/opportunity_id = ANY\(\$1::text\[\]\)/);
  });
});
