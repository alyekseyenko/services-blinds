"use client";

import { Printer } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  opportunityToCrmNotePrintContext,
  printCrmNoteSheet,
  type CrmNotePrintNote,
} from "@/lib/visits/crmNotePrint";
import type { Opportunity } from "@/types/admin";

export function PrintCrmNoteButton(props: {
  opportunity: Opportunity;
  note: CrmNotePrintNote;
  className?: string;
}) {
  const { opportunity, note, className } = props;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        const ctx = opportunityToCrmNotePrintContext(opportunity);
        printCrmNoteSheet(ctx, note);
      }}
      className={cn(
        "flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl border-2 border-border-strong bg-card text-foreground transition-all hover:bg-muted",
        "pointer-events-none opacity-0 md:pointer-events-auto",
        "group-hover/note:pointer-events-auto group-hover/note:opacity-100",
        "group-focus-within/note:pointer-events-auto group-focus-within/note:opacity-100",
        "focus:pointer-events-auto focus:opacity-100",
        className
      )}
      aria-label="Imprimir nota com dados do cliente"
      title="Imprimir nota com dados do cliente"
    >
      <Printer className="h-5 w-5 text-primary-ink" aria-hidden />
    </button>
  );
}