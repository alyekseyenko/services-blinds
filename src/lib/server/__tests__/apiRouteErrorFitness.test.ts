import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function collectApiRouteFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectApiRouteFiles(full));
    } else if (entry.name === "route.ts") {
      files.push(full);
    }
  }
  return files;
}

describe("API routes não expõem error.message ao cliente", () => {
  it("rotas em src/app/api evitam leak directo", () => {
    const apiRoot = path.join(process.cwd(), "src", "app", "api");
    const offenders: string[] = [];
    for (const file of collectApiRouteFiles(apiRoot)) {
      const text = fs.readFileSync(file, "utf8");
      if (/error\.message/.test(text)) {
        offenders.push(path.relative(process.cwd(), file));
      }
      if (/error instanceof Error \? error\.message/.test(text)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });
});