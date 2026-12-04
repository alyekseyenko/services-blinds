"use client";

import { VoiceTextarea } from "@/components/ui/VoiceTextarea";
import { formatNotesLocalDraftHint } from "@/lib/measurements/formStatusHelpers";

type Props = {
  value: string;
  locked: boolean;
  onChange: (value: string) => void;
  lastLocalSave?: string | null;
  isDirty?: boolean;
};

export function MeasurementsProjectNotesCard({
  value,
  locked,
  onChange,
  lastLocalSave = null,
  isDirty = false,
}: Props) {
  const draftHint = formatNotesLocalDraftHint({ locked, lastLocalSave, isDirty });

  return (
    <div className="space-y-2 rounded-2xl border-2 border-border-strong bg-card p-4">
      <div>
        <p className="text-sm font-black text-foreground">Notas gerais da obra</p>
        <p className="mt-1 text-xs font-semibold text-muted-foreground">
          O que faltar nos produtos: apontamentos, resumo ou extra para o escritório. Sai no PDF e no
          Excel.
        </p>
      </div>
      {locked ? (
        <p className="whitespace-pre-wrap rounded-xl border border-border bg-muted p-4 text-sm font-bold italic text-foreground">
          {value.trim() || "Nenhuma nota geral registada."}
        </p>
      ) : (
        <VoiceTextarea
          textareaId="measurement-project-general-notes"
          placeholder="Ex.: acesso pela garagem, falta a cave, cliente pede orçamento urgente…"
          rows={4}
          value={value}
          onChange={onChange}
          className="w-full"
          textareaClassName="w-full min-h-12 flex-1 bg-card border-2 border-border rounded-xl p-3 text-sm font-bold text-foreground focus:border-info-solid outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          dataTour="tech-measurements-general-notes"
        />
      )}
      {draftHint ? (
        <p
          className={`text-xs font-bold ${
            lastLocalSave ? "text-success-fg" : isDirty ? "text-warning-solid" : "text-muted-foreground"
          }`}
          data-tour="tech-measurements-notes-draft-status"
          aria-live="polite"
        >
          {draftHint}
        </p>
      ) : null}
    </div>
  );
}