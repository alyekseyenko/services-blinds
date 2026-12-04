import type { MeasurementSheet } from "@/lib/schemas/measurementSheet";
import type { MeasurementsPayload } from "@/lib/schemas";

/** Ficha que o técnico pode ver: mesmas medidas, sem preços do escritório. */
export function stripMeasurementSheetPrices(sheet: MeasurementSheet): MeasurementSheet {
  return {
    ...sheet,
    groups: sheet.groups.map((group) => ({
      ...group,
      rows: group.rows.map((row) => ({ ...row, price: undefined })),
    })),
  };
}

export function stripMeasurementPayloadPrices(payload: MeasurementsPayload): MeasurementsPayload {
  return {
    ...payload,
    groups: payload.groups.map((group) => ({
      ...group,
      measurements: group.measurements.map((row) => {
        const { price: _removed, ...rest } = row;
        return rest;
      }),
    })),
  };
}
