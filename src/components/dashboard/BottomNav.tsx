"use client";
import React from "react";
import { Map as MapIcon, List, Calendar as CalendarIcon, History } from "lucide-react";
import { cn } from "@/lib/cn";

interface BottomNavProps {
  view: string;
  setView: (v: string) => void;
  setSelectedTask: (t: any) => void;
  pendingClosureCount?: number;
}

function BottomNav({
  view,
  setView,
  setSelectedTask,
  pendingClosureCount = 0,
}: BottomNavProps) {
  const navItems = [
    { id: "map", label: "Mapa", icon: MapIcon },
    { id: "list", label: "Lista", icon: List },
    { id: "calendar", label: "Calendário", icon: CalendarIcon },
    { id: "history", label: "Histórico", icon: History },
  ];

  return (
    <nav
      aria-label="Navegação Principal"
      data-tour="tech-bottom-nav"
      data-tech-bottom-nav
      className="fixed bottom-0 left-0 z-40 flex min-h-[var(--tech-bottom-nav-h)] w-full shrink-0 select-none items-center border-t-2 border-border-strong bg-ink px-3 py-2 text-ink-foreground safe-bottom touch-manipulation max-md:landscape:py-1 md:px-6"
    >
      <div className="mx-auto flex w-full max-w-3xl items-center justify-around max-md:landscape:grid max-md:landscape:max-w-none max-md:landscape:grid-cols-4 max-md:landscape:gap-1.5 max-md:landscape:[&_button]:min-h-10 md:max-w-2xl lg:max-w-3xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-tour={`tech-nav-${item.id}`}
              onClick={() => {
                setView(item.id);
                setSelectedTask(null);
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-12 min-w-[4.2rem] flex-col items-center justify-center gap-1 rounded-full border-2 border-transparent px-2 py-1.5 transition-all active:scale-95",
                isActive
                  ? "border-border-strong bg-neon font-black text-neon-foreground"
                  : "text-ink-foreground/70 hover:text-ink-foreground"
              )}
            >
              <Icon className={cn("h-6 w-6", isActive ? "text-neon-foreground" : "currentColor")} strokeWidth={2} />
              {item.id === "list" && pendingClosureCount > 0 ? (
                <span
                  className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-solid px-1 text-xs font-black text-ink-foreground"
                  aria-label={`${pendingClosureCount} por fechar`}
                >
                  {pendingClosureCount > 9 ? "9+" : pendingClosureCount}
                </span>
              ) : null}
              <span className={cn("text-xs font-black uppercase tracking-wider", isActive ? "text-neon-foreground" : "currentColor")}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default React.memo(BottomNav);
