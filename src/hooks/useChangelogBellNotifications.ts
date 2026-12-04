"use client";

import { useEffect, useRef } from "react";
import type { AppRole } from "@/lib/schemas/auth";
import { buildChangelogBellSyncPayload } from "@/lib/changelog/changelogBellSync";
import { setChangelogBellAnnouncedId } from "@/lib/changelog/changelogBellState";
import { CHANGELOG_READ_STATE_EVENT, getChangelogLastSeenId } from "@/lib/changelog/readState";
import {
  markChangelogInAppNotificationsRead,
  pushOrMergeChangelogInAppNotification,
} from "@/lib/inAppNotifications";
import { filterChangelogEntriesForRole } from "@/lib/changelog/changelogAudience";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import { countUnreadChangelogEntries } from "@/lib/changelog/changelogUtils";

type UseChangelogBellNotificationsOptions = {
  notificationScope: string;
  viewerRole: AppRole;
  enabled?: boolean;
  /** Mostra toast quando entra um aviso novo no sininho. */
  onNewUpdate?: (title: string, description: string) => void;
};

function syncChangelogBell(options: UseChangelogBellNotificationsOptions): void {
  const { notificationScope, viewerRole, enabled = true, onNewUpdate } = options;
  if (!enabled || !notificationScope || typeof window === "undefined") return;

  const visible = filterChangelogEntriesForRole(CHANGELOG_ENTRIES, viewerRole);
  const lastSeen = getChangelogLastSeenId(viewerRole);
  const unreadCount = countUnreadChangelogEntries(visible, lastSeen);

  if (unreadCount === 0) {
    markChangelogInAppNotificationsRead(notificationScope);
    return;
  }

  const payload = buildChangelogBellSyncPayload(viewerRole);
  if (!payload) return;

  pushOrMergeChangelogInAppNotification(notificationScope, {
    title: payload.title,
    description: payload.description,
    changelogEntryId: payload.newestUnreadEntryId,
    changelogUnreadCount: payload.unreadCount,
  });
  setChangelogBellAnnouncedId(viewerRole, payload.newestUnreadEntryId);
  onNewUpdate?.(payload.title, payload.description);
}

/**
 * Espelha novidades do painel Atualizações no sininho (técnico e admin).
 * Um cartão «Atualizações» abre sempre o painel de novidades.
 */
export function useChangelogBellNotifications(options: UseChangelogBellNotificationsOptions): void {
  const { notificationScope, viewerRole, enabled = true, onNewUpdate } = options;
  const onNewUpdateRef = useRef(onNewUpdate);
  onNewUpdateRef.current = onNewUpdate;

  useEffect(() => {
    syncChangelogBell({
      notificationScope,
      viewerRole,
      enabled,
      onNewUpdate: (title, description) => onNewUpdateRef.current?.(title, description),
    });
  }, [notificationScope, viewerRole, enabled]);

  useEffect(() => {
    if (!enabled || !notificationScope) return;
    const refresh = () =>
      syncChangelogBell({
        notificationScope,
        viewerRole,
        enabled,
        onNewUpdate: (title, description) => onNewUpdateRef.current?.(title, description),
      });
    window.addEventListener(CHANGELOG_READ_STATE_EVENT, refresh);
    return () => window.removeEventListener(CHANGELOG_READ_STATE_EVENT, refresh);
  }, [notificationScope, viewerRole, enabled]);
}