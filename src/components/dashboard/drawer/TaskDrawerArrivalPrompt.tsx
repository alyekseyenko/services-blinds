"use client";

import { Button } from "@/components/ui/button";

type Props = {
  onStartVisit: () => void;
  isStartingVisit: boolean;
};

export function TaskDrawerArrivalPrompt({ onStartVisit, isStartingVisit }: Props) {
  return (
    <div
      className="space-y-3 rounded-2xl border-2 border-warning-border bg-warning-surface px-4 py-3 text-sm font-semibold text-warning-fg dark:bg-ink/40"
      role="status"
    >
      <div>
        <p className="text-xs font-black uppercase tracking-wide">Passo obrigatório</p>
        <p className="mt-1 leading-snug">
          Registe a chegada à morada do cliente para desbloquear medições e fecho da visita.
        </p>
      </div>
      <Button
        data-tour="tech-drawer-start-visit"
        onClick={onStartVisit}
        disabled={isStartingVisit}
        className="min-h-12 w-full border-2 border-border-strong bg-primary font-black text-primary-foreground hover:bg-primary-hover"
        loading={isStartingVisit}
        loadingText="A iniciar visita..."
      >
        Cheguei ao local
      </Button>
    </div>
  );
}