import type { AppRole } from "@/lib/schemas/auth";
import type { ChangelogEntry } from "./schema";

const EXECUTIVE_CHANGELOG_ROLES: readonly AppRole[] = ["ceo", "admin"];

/** Remove referências ao painel CEO no texto visível a técnicos, armazém e Member. */
function scrubCeoMentions(text: string): string {
  return text
    .replace(/\s*\(admin\/CEO\)/gi, " (escritório)")
    .replace(/admin\/CEO/gi, "escritório")
    .replace(/painel CEO/gi, "painel operacional")
    .replace(/,\s*CEO\s+e\s+/gi, ", ")
    .replace(/\(técnico,\s*admin,\s*CEO\s+e\s*armazém\)/gi, "(todos os perfis)")
    .replace(/\bCEO\s+e\s+Admin\b/gi, "gestão")
    .replace(/,\s*CEO\b/gi, "")
    .replace(/\bCEO\b/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.])/g, "$1")
    .trim();
}

export function projectChangelogEntryForRole(
  entry: ChangelogEntry,
  role: AppRole
): ChangelogEntry {
  if (EXECUTIVE_CHANGELOG_ROLES.includes(role)) return entry;

  const title = scrubCeoMentions(entry.title);
  const summary = scrubCeoMentions(entry.summary);
  const highlights = entry.highlights
    .map(scrubCeoMentions)
    .filter((line) => line.length > 0 && !/^(painel\s+)?executivo$/i.test(line));

  return { ...entry, title, summary, highlights };
}