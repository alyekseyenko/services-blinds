"use client";

import { Sparkles, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { InAppNotification } from "@/lib/inAppNotifications";

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "agora";
  if (mins < 60) return `há ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return `há ${days} d`;
}

type ChangelogNotificationCardProps = {
  notification: InAppNotification;
  spacious?: boolean;
  onActivate: () => void;
};

export function ChangelogNotificationCard({
  notification,
  spacious = false,
  onActivate,
}: ChangelogNotificationCardProps) {
  return (
    <button
      type="button"
      onClick={onActivate}
      className={cn(
        "w-full rounded-2xl border-2 border-border-strong bg-card text-left transition-colors active:bg-muted",
        spacious ? "p-4" : "p-3",
        !notification.read && "border-primary/60 bg-primary/5"
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary-ink"
          aria-hidden
        >
          <Sparkles className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-black uppercase tracking-wide text-muted-foreground">
              Atualizações
            </p>
            <span className="shrink-0 text-xs font-semibold text-muted-foreground">
              {formatRelativeTime(notification.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-sm font-bold text-foreground">{notification.title}</p>
          <p className="mt-1 text-xs font-medium leading-snug text-muted-foreground">
            {notification.description}
          </p>
          <p className="mt-2 flex items-center gap-1 text-xs font-bold text-info-fg">
            Ver o que mudou
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          </p>
        </div>
      </div>
    </button>
  );
}