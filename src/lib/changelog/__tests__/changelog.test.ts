import { describe, expect, it } from "vitest";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import { CHANGELOG_ENTRIES_SCHEMA } from "@/lib/changelog/schema";
import {
  canRoleSeeChangelogEntry,
  filterChangelogEntriesForRole,
} from "@/lib/changelog/changelogAudience";
import { projectChangelogEntryForRole } from "@/lib/changelog/changelogDisplay";
import { buildChangelogDigest, resolveChangelogDigestRange } from "@/lib/changelog/changelogDigest";
import {
  countUnreadChangelogEntries,
  filterChangelogEntries,
  groupChangelogByDay,
  groupChangelogByMonth,
  isChangelogEntryUnread,
  sortChangelogForTimeline,
} from "@/lib/changelog/changelogUtils";
import type { ChangelogEntry } from "@/lib/changelog/schema";

describe("changelog", () => {
  it("valida todas as entradas e mantém ids únicos", () => {
    const parsed = CHANGELOG_ENTRIES_SCHEMA.safeParse(CHANGELOG_ENTRIES);
    expect(parsed.success, parsed.success ? "" : JSON.stringify(parsed.error.flatten())).toBe(true);
    const ids = CHANGELOG_ENTRIES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("mantém ordem cronológica decrescente (mais recente primeiro)", () => {
    for (let i = 1; i < CHANGELOG_ENTRIES.length; i++) {
      expect(CHANGELOG_ENTRIES[i - 1]!.date >= CHANGELOG_ENTRIES[i]!.date).toBe(true);
    }
  });

  it("agrupa a timeline por mês e dia sem misturar tipos fora de ordem", () => {
    const sample = CHANGELOG_ENTRIES.slice(0, 12);
    const sorted = sortChangelogForTimeline(sample);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1]!;
      const curr = sorted[i]!;
      expect(prev.date >= curr.date).toBe(true);
      if (prev.date === curr.date) {
        const pi = CHANGELOG_ENTRIES.findIndex((e) => e.id === prev.id);
        const ci = CHANGELOG_ENTRIES.findIndex((e) => e.id === curr.id);
        expect(pi).toBeLessThan(ci);
      }
    }
    const monthGroups = groupChangelogByMonth(sample);
    for (const month of monthGroups) {
      const flat = month.entries.map((e) => e.date);
      for (let i = 1; i < flat.length; i++) {
        expect(flat[i - 1]! >= flat[i]!).toBe(true);
      }
      for (const day of groupChangelogByDay(month.entries)) {
        expect(day.entries.length).toBeGreaterThan(0);
        expect(day.entries.every((e) => e.date === day.dayKey)).toBe(true);
      }
    }
  });

  it("filtra por sistema e pesquisa", () => {
    const appOnly = filterChangelogEntries(CHANGELOG_ENTRIES, { system: "app" });
    expect(appOnly.every((e) => e.system === "app" || e.system === "both")).toBe(true);
    const twentyOnly = filterChangelogEntries(CHANGELOG_ENTRIES, { system: "twenty" });
    expect(twentyOnly.every((e) => e.system === "twenty" || e.system === "both")).toBe(true);
    const found = filterChangelogEntries(CHANGELOG_ENTRIES, { query: "IVA" });
    expect(found.some((e) => e.id.includes("montante"))).toBe(true);
    const bugs = filterChangelogEntries(CHANGELOG_ENTRIES, { category: "correcao" });
    expect(bugs.length).toBeGreaterThan(0);
    expect(bugs.every((e) => e.category === "correcao")).toBe(true);
  });

  it("gera digest de e-mail por intervalo de datas", () => {
    const range = resolveChangelogDigestRange({
      from: "2026-11-01",
      to: "2026-11-30",
    });
    expect("error" in range).toBe(false);
    const digest = buildChangelogDigest({ range: range as Exclude<typeof range, { error: string }> });
    expect(digest.entryCount).toBeGreaterThan(0);
    expect(digest.subject).toMatch(/11\/2026|2026-11/);
    expect(digest.html).toContain("Atualizações da equipa");
    expect(digest.entries.every((e) => e.id.length > 0)).toBe(true);
  });

  it("remove a palavra CEO do texto mostrado a técnicos", () => {
    const entry = CHANGELOG_ENTRIES.find((e) => e.id === "2026-11-27-atualizacoes-painel-executivo");
    expect(entry).toBeDefined();
    const projected = projectChangelogEntryForRole(entry!, "technician");
    expect(JSON.stringify(projected)).not.toMatch(/CEO/);
    const forCeo = projectChangelogEntryForRole(entry!, "ceo");
    expect(forCeo.summary).toContain("CEO");
  });

  it("filtra entradas por perfil (CEO vê tudo; resto não vê CEO-only nem admin-only)", () => {
    const ceoOnly: ChangelogEntry = {
      id: "2099-01-01-test-ceo",
      date: "2099-01-01",
      system: "app",
      category: "novidade",
      audience: ["ceo"],
      title: "Teste CEO",
      summary: "Resumo de teste só para o painel executivo.",
      highlights: ["Detalhe de teste."],
    };
    const adminOnly: ChangelogEntry = {
      id: "2099-01-02-test-admin",
      date: "2099-01-02",
      system: "app",
      category: "novidade",
      audience: ["admin"],
      title: "Teste Admin",
      summary: "Resumo de teste só para o admin principal.",
      highlights: ["Detalhe de teste."],
    };
    expect(canRoleSeeChangelogEntry("ceo", ceoOnly.audience)).toBe(true);
    expect(canRoleSeeChangelogEntry("admin", ceoOnly.audience)).toBe(true);
    expect(canRoleSeeChangelogEntry("member", ceoOnly.audience)).toBe(false);
    expect(canRoleSeeChangelogEntry("technician", ceoOnly.audience)).toBe(false);
    expect(canRoleSeeChangelogEntry("admin", adminOnly.audience)).toBe(true);
    expect(canRoleSeeChangelogEntry("member", adminOnly.audience)).toBe(false);
    const techVisible = filterChangelogEntriesForRole(CHANGELOG_ENTRIES, "technician");
    expect(techVisible.every((e) => canRoleSeeChangelogEntry("technician", e.audience))).toBe(true);
  });

  it("calcula não lidas e destaque «Novo»", () => {
    const newest = CHANGELOG_ENTRIES[0]!.id;
    const second = CHANGELOG_ENTRIES[1]!.id;
    expect(countUnreadChangelogEntries(CHANGELOG_ENTRIES, null)).toBe(CHANGELOG_ENTRIES.length);
    expect(countUnreadChangelogEntries(CHANGELOG_ENTRIES, newest)).toBe(0);
    expect(countUnreadChangelogEntries(CHANGELOG_ENTRIES, second)).toBe(1);
    expect(isChangelogEntryUnread(CHANGELOG_ENTRIES[0]!, CHANGELOG_ENTRIES, second)).toBe(true);
    expect(isChangelogEntryUnread(CHANGELOG_ENTRIES[1]!, CHANGELOG_ENTRIES, second)).toBe(false);
  });
});