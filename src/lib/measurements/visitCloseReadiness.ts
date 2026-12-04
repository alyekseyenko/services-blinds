import { hasValidMeasurements } from "@/lib/measurements/utils";
import { hasUnsavedMeasurementsDraft } from "@/lib/measurements/draftStatus";

export type MeasurementsCloseBlockReason = "missing" | "unsaved_draft";

export type MeasurementsCloseReadiness =
  | { ok: true }
  | { ok: false; reason: MeasurementsCloseBlockReason };

function readDraftBundle(draftKey: string): {
  draftStr: string | null;
  draftSaved: boolean;
} {
  if (typeof window === "undefined") {
    return { draftStr: null, draftSaved: false };
  }
  return {
    draftStr: localStorage.getItem(draftKey),
    draftSaved: localStorage.getItem(`${draftKey}_saved`) === "true",
  };
}

/** Concluir visita de medições: exige CRM/fila (draftSaved), não basta rascunho local. */
export function evaluateMeasurementsCloseReadiness(
  report: string | null | undefined,
  draftKey: string
): MeasurementsCloseReadiness {
  const { draftStr, draftSaved } = readDraftBundle(draftKey);
  const serverReady = hasValidMeasurements(report, null);

  if (serverReady || draftSaved) {
    return { ok: true };
  }

  if (draftStr && hasValidMeasurements(null, draftStr)) {
    return { ok: false, reason: "unsaved_draft" };
  }

  return { ok: false, reason: "missing" };
}

export function measurementsCloseBlockMessage(reason: MeasurementsCloseBlockReason): string {
  if (reason === "unsaved_draft") {
    return "Tem medições no telemóvel que ainda não foram guardadas. Toque em «Guardar» na aba Medições antes de concluir.";
  }
  return "Este serviço é de tirar medidas. Preencha e guarde as medidas na aba «Medições» antes de concluir a visita.";
}

/** Rascunhos locais com medidas válidas ainda não enviados (logout partilhado). */
export function countUnsavedMeasurementsDraftsWithData(): number {
  if (typeof window === "undefined") return 0;

  let count = 0;
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key?.startsWith("measurements_draft_") || key.endsWith("_saved")) continue;
    if (!hasUnsavedMeasurementsDraft(key)) continue;
    const raw = localStorage.getItem(key);
    if (raw && hasValidMeasurements(null, raw)) {
      count += 1;
    }
  }
  return count;
}