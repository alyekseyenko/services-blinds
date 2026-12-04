import "server-only";

import fs from "fs";
import { ensureAppDataDir, resolveAppDataFile } from "@/lib/server/scratchPath";

const MAX_ENTRIES = 500;
const REPORT_FILE = "csp_violation_reports.json";

export type CspViolationEntry = {
  at: string;
  violatedDirective: string;
  blockedHost: string | null;
  documentPath: string | null;
};

function readEntries(): CspViolationEntry[] {
  ensureAppDataDir();
  const file = resolveAppDataFile(REPORT_FILE);
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as CspViolationEntry[];
  } catch {
    return [];
  }
}

function blockedHostFromUri(uri: unknown): string | null {
  if (typeof uri !== "string" || !uri.trim()) return null;
  try {
    const u = new URL(uri, "https://placeholder.local");
    return u.host || null;
  } catch {
    return null;
  }
}

function documentPathFromUri(uri: unknown): string | null {
  if (typeof uri !== "string" || !uri.trim()) return null;
  try {
    const u = new URL(uri);
    return u.pathname || null;
  } catch {
    return null;
  }
}

export function appendCspViolationReport(body: unknown): CspViolationEntry | null {
  const root =
    body && typeof body === "object" && "csp-report" in body
      ? (body as { "csp-report"?: Record<string, unknown> })["csp-report"]
      : null;
  if (!root || typeof root !== "object") return null;

  const entry: CspViolationEntry = {
    at: new Date().toISOString(),
    violatedDirective:
      typeof root["violated-directive"] === "string"
        ? root["violated-directive"].slice(0, 200)
        : typeof root["effective-directive"] === "string"
          ? root["effective-directive"].slice(0, 200)
          : "unknown",
    blockedHost: blockedHostFromUri(root["blocked-uri"]),
    documentPath: documentPathFromUri(root["document-uri"]),
  };

  const entries = readEntries();
  entries.unshift(entry);
  const trimmed = entries.slice(0, MAX_ENTRIES);
  ensureAppDataDir();
  fs.writeFileSync(resolveAppDataFile(REPORT_FILE), JSON.stringify(trimmed, null, 0), "utf8");
  return entry;
}

export function listCspViolationReportsForAdmin(limit = 50): CspViolationEntry[] {
  return readEntries().slice(0, Math.max(1, Math.min(limit, MAX_ENTRIES)));
}