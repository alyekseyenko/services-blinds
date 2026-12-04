import type { AppRole } from "@/lib/schemas/auth";
import type { ChangelogAudience, ChangelogEntry } from "./schema";

/**
 * Entrada reservada ao painel executivo (tag `ceo` sem público operacional).
 * Visível só a CEO e Admin Twenty — nunca a técnico, Member ou armazém.
 */
export function isCeoExclusiveAudience(audience: ChangelogAudience[]): boolean {
  if (!audience.includes("ceo")) return false;
  return (
    !audience.includes("todos") &&
    !audience.includes("tecnicos") &&
    !audience.includes("armazem")
  );
}

/** @deprecated Use isCeoExclusiveAudience */
export const isCeoOnlyAudience = isCeoExclusiveAudience;

/** Entrada só para Admin Twenty (não Member / técnico / armazém). */
export function isAdminOnlyAudience(audience: ChangelogAudience[]): boolean {
  if (audience.includes("todos")) return false;
  if (audience.includes("tecnicos") || audience.includes("armazem") || audience.includes("ceo")) {
    return false;
  }
  return audience.includes("admin");
}

export function canRoleSeeChangelogEntry(role: AppRole, audience: ChangelogAudience[]): boolean {
  if (role === "ceo") return true;
  if (isCeoExclusiveAudience(audience)) {
    return role === "admin";
  }
  if (audience.includes("todos")) return true;
  if (role === "admin") return true;
  if (isAdminOnlyAudience(audience)) return false;
  switch (role) {
    case "member":
      return audience.includes("tecnicos") || audience.includes("armazem");
    case "technician":
      return audience.includes("tecnicos");
    case "warehouse":
      return audience.includes("armazem");
    default:
      return false;
  }
}

export function filterChangelogEntriesForRole(
  entries: ChangelogEntry[],
  role: AppRole
): ChangelogEntry[] {
  return entries.filter((e) => canRoleSeeChangelogEntry(role, e.audience));
}

export function changelogNewestVisibleId(entries: ChangelogEntry[], role: AppRole): string {
  return filterChangelogEntriesForRole(entries, role)[0]?.id ?? "";
}