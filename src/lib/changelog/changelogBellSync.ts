import { filterChangelogEntriesForRole } from "@/lib/changelog/changelogAudience";
import { projectChangelogEntryForRole } from "@/lib/changelog/changelogDisplay";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import { getChangelogLastSeenId } from "@/lib/changelog/readState";
import { countUnreadChangelogEntries, isChangelogEntryUnread } from "@/lib/changelog/changelogUtils";
import type { AppRole } from "@/lib/schemas/auth";
import { getChangelogBellAnnouncedId } from "./changelogBellState";

export type ChangelogBellSyncPayload = {
  shouldNotify: boolean;
  newestUnreadEntryId: string;
  unreadCount: number;
  title: string;
  description: string;
  /** CEO vê títulos executivos; operação vê texto sem menções CEO. */
  isExecutiveTone: boolean;
};

export function buildChangelogBellSyncPayload(role: AppRole): ChangelogBellSyncPayload | null {
  const visible = filterChangelogEntriesForRole(CHANGELOG_ENTRIES, role);
  const lastSeen = getChangelogLastSeenId(role);
  const unreadCount = countUnreadChangelogEntries(visible, lastSeen);
  if (unreadCount === 0) return null;

  const unreadEntries = visible.filter((e) => isChangelogEntryUnread(e, visible, lastSeen));
  const newest = unreadEntries[0];
  if (!newest) return null;

  const announced = getChangelogBellAnnouncedId(role);
  if (announced === newest.id) return null;

  const projected = projectChangelogEntryForRole(newest, role);
  const isExecutiveTone = role === "ceo" || role === "admin";

  const title =
    unreadCount > 1
      ? `${unreadCount} novas atualizações`
      : "Saiu uma nova atualização";

  const description = isExecutiveTone
    ? `${projected.title} — abre Atualizações para ver o que mudou.`
    : `${projected.title} — toca para ver o que mudou.`;

  return {
    shouldNotify: true,
    newestUnreadEntryId: newest.id,
    unreadCount,
    title,
    description,
    isExecutiveTone,
  };
}