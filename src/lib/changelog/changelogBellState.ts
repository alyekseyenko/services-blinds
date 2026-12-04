import type { AppRole } from "@/lib/schemas/auth";

const PREFIX = "changelog_bell_announced_id";

export function changelogBellAnnouncedStorageKey(role: AppRole): string {
  return `${PREFIX}:${role}`;
}

export function getChangelogBellAnnouncedId(role: AppRole): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(changelogBellAnnouncedStorageKey(role));
}

export function setChangelogBellAnnouncedId(role: AppRole, entryId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(changelogBellAnnouncedStorageKey(role), entryId);
}