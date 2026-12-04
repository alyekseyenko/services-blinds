"use client";

import { Printer } from "lucide-react";
import { useToast } from "@/components/ui/ToastContext";
import {
  opportunityToCrmNotePrintContext,
  printCrmNoteSheet,
  type CrmNotePrintNote,
} from "@/lib/visits/crmNotePrint";
import type { Opportunity } from "@/types/admin";

export function PrintCrmNoteButton(props: {
  opportunity: Opportunity;
  note: CrmNotePrintNote;
}) {
  const toast = useToast();
  const { opportunity, note } = props;

  return (
    <button
      type="button"
      onClick={() => {
        const ctx = opportunityToCrmNotePrintContext(opportunity);
        const result = printCrmNoteSheet(ctx, note);
        if (result === "popup_blocked") {
          toast.warning(
            "Impressão bloqueada",
            "Permita pop-ups para este site ou use Imprimir / Guardar PDF na janela."
          );
          return;
        }
      }}
      className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl border-2 border-border-strong bg-card text-foreground transition-colors hover:bg-muted"
      aria-label="Imprimir nota com dados do cliente"
      title="Imprimir nota com dados do cliente"
    >
      <Printer className="h-5 w-5 text-primary-ink" aria-hidden />
    </button>
  );
}