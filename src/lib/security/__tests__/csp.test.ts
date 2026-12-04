import { describe, expect, it } from "vitest";
import { appendCspViolationReport, listCspViolationReportsForAdmin } from "@/lib/security/cspReportStore";
import { buildContentSecurityPolicy } from "@/lib/security/csp";
import fs from "fs";
import os from "os";
import path from "path";

describe("buildContentSecurityPolicy", () => {
  it("includes report-uri and Google Maps origins", () => {
    const policy = buildContentSecurityPolicy({ reportUri: "/api/csp-report" });
    expect(policy).toContain("report-uri /api/csp-report");
    expect(policy).toContain("https://maps.googleapis.com");
    expect(policy).toContain("object-src 'none'");
  });
});

describe("cspReportStore", () => {
  it("stores violation host without query string on document", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csp-report-"));
    const prev = process.env.APP_DATA_DIR;
    process.env.APP_DATA_DIR = dir;

    try {
      const entry = appendCspViolationReport({
        "csp-report": {
          "document-uri": "https://app.test/dashboard?tab=1",
          "violated-directive": "script-src 'self'",
          "blocked-uri": "https://blocked.example/evil.js",
        },
      });
      expect(entry?.blockedHost).toBe("blocked.example");
      expect(entry?.documentPath).toBe("/dashboard");

      const listed = listCspViolationReportsForAdmin(5);
      expect(listed[0]?.violatedDirective).toContain("script-src");
    } finally {
      if (prev === undefined) delete process.env.APP_DATA_DIR;
      else process.env.APP_DATA_DIR = prev;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects invalid report shape", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csp-report-"));
    const prev = process.env.APP_DATA_DIR;
    process.env.APP_DATA_DIR = dir;
    try {
      expect(appendCspViolationReport({ foo: 1 })).toBeNull();
    } finally {
      if (prev === undefined) delete process.env.APP_DATA_DIR;
      else process.env.APP_DATA_DIR = prev;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});