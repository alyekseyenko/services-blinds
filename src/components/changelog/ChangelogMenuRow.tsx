"use client";

import { ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

export function ChangelogMenuRow(props: {
  onClick: () => void;
  unreadCount?: number;
  className?: string;
  variant?: "tech" | "admin";
}) {
  const { onClick, unreadCount = 0, className, variant = "tech" } = props;
  const itemClass =
    variant === "admin"
      ? "flex w-full min-h-12 items-center gap-3 rounded-xl border-2 border-border bg-card px-3 py-3 text-left transition-colors hover:bg-muted/50"
      : "flex w-full min-h-14 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left";

  return (
    <button
      type="button"
      data-tour="changelog-menu-item"
      onClick={onClick}
      className={cn(itemClass, className)}
    >
      <span
        className={cn(
          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          variant === "admin" ? "border-2 border-border bg-muted" : "bg-muted"
        )}
      >
        <Sparkles className="h-5 w-5 text-primary-ink" aria-hidden />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-black text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-foreground">Atualizações</span>
        <span className="text-xs font-medium text-muted-foreground">
          {unreadCount > 0
            ? `${unreadCount} novidade${unreadCount === 1 ? "" : "s"} por ler`
            : "Histórico da app e do Twenty CRM"}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
    </button>
  );
}