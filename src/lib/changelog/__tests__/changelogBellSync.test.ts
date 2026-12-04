import { describe, expect, it, vi, beforeEach } from "vitest";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import { filterChangelogEntriesForRole } from "@/lib/changelog/changelogAudience";
import { buildChangelogBellSyncPayload } from "@/lib/changelog/changelogBellSync";

describe("changelogBellSync", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {},
    });
  });

  it("propõe aviso no sininho quando há entrada por ler", () => {
    const payload = buildChangelogBellSyncPayload("technician");
    expect(payload).not.toBeNull();
    expect(payload!.shouldNotify).toBe(true);
    const newestVisible = filterChangelogEntriesForRole(CHANGELOG_ENTRIES, "technician")[0]!;
    expect(payload!.newestUnreadEntryId).toBe(newestVisible.id);
    expect(payload!.title.length).toBeGreaterThan(0);
    expect(payload!.description).toMatch(/ver o que mudou/i);
  });
});