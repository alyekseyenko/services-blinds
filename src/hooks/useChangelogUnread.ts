"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import { changelogNewestVisibleId, filterChangelogEntriesForRole } from "@/lib/changelog/changelogAudience";
import { countUnreadChangelogEntries } from "@/lib/changelog/changelogUtils";
import {
  CHANGELOG_READ_STATE_EVENT,
  getChangelogLastSeenId,
  setChangelogLastSeenId,
} from "@/lib/changelog/readState";
import type { AppRole } from "@/lib/schemas/auth";

export function useChangelogUnread(viewerRole: AppRole) {
  const [lastSeenId, setLastSeenId] = useState<string | null>(null);
  const visibleEntries = useMemo(
    () => filterChangelogEntriesForRole(CHANGELOG_ENTRIES, viewerRole),
    [viewerRole]
  );

  const refresh = useCallback(() => {
    setLastSeenId(getChangelogLastSeenId(viewerRole));
  }, [viewerRole]);

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener(CHANGELOG_READ_STATE_EVENT, onChange);
    return () => window.removeEventListener(CHANGELOG_READ_STATE_EVENT, onChange);
  }, [refresh]);

  const unreadCount = countUnreadChangelogEntries(visibleEntries, lastSeenId);

  const markAllRead = useCallback(() => {
    const newest = changelogNewestVisibleId(CHANGELOG_ENTRIES, viewerRole);
    if (!newest) return;
    setChangelogLastSeenId(newest, viewerRole);
  }, [viewerRole]);

  return {
    lastSeenId,
    unreadCount,
    hasUnread: unreadCount > 0,
    markAllRead,
    refresh,
    visibleEntries,
  };
}