"use client";

import { useCallback, useState } from "react";
import { useChangelogUnread } from "@/hooks/useChangelogUnread";
import type { AppRole } from "@/lib/schemas/auth";

/** Estado partilhado para abrir o painel e marcar como lido ao fechar. */
export function useChangelogSheet(viewerRole: AppRole) {
  const [open, setOpen] = useState(false);
  const [lastSeenIdAtOpen, setLastSeenIdAtOpen] = useState<string | null>(null);
  const { lastSeenId, unreadCount, hasUnread, markAllRead } = useChangelogUnread(viewerRole);

  const openChangelog = useCallback(() => {
    setLastSeenIdAtOpen(lastSeenId);
    setOpen(true);
  }, [lastSeenId]);

  const closeChangelog = useCallback(() => {
    markAllRead();
    setOpen(false);
  }, [markAllRead]);

  return {
    changelogOpen: open,
    openChangelog,
    closeChangelog,
    changelogUnreadCount: unreadCount,
    changelogHasUnread: hasUnread,
    changelogLastSeenIdAtOpen: lastSeenIdAtOpen,
  };
}