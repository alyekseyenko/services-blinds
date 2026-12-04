import { CLIENT_PREF_KEYS } from "@/lib/clientPreferences";
import type { AppRole } from "@/lib/schemas/auth";

export const CHANGELOG_READ_STATE_EVENT = "fieldops-changelog-read-state";

export function changelogLastSeenStorageKey(role: AppRole): string {
  return `${CLIENT_PREF_KEYS.CHANGELOG_LAST_SEEN_ID}:${role}`;
}

export function getChangelogLastSeenId(role: AppRole): string | null {
  if (typeof window === "undefined") return null;
  const scoped = localStorage.getItem(changelogLastSeenStorageKey(role));
  if (scoped !== null) return scoped;
  return localStorage.getItem(CLIENT_PREF_KEYS.CHANGELOG_LAST_SEEN_ID);
}

export function setChangelogLastSeenId(entryId: string, role: AppRole): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(changelogLastSeenStorageKey(role), entryId);
  window.dispatchEvent(new CustomEvent(CHANGELOG_READ_STATE_EVENT));
}