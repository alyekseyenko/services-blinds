import type { MeasurementsPayload } from "@/lib/schemas";

function priceByLineIdMap(existing: MeasurementsPayload): Map<string, string> {
  const map = new Map<string, string>();
  for (const group of existing.groups) {
    for (const row of group.measurements) {
      const lineId = row.id?.trim();
      if (!lineId) continue;
      const price = row.price;
      if (price == null || String(price).trim() === "") continue;
      map.set(lineId, String(price));
    }
  }
  return map;
}

function preservedPrice(
  row: MeasurementsPayload["groups"][number]["measurements"][number],
  groupIndex: number,
  rowIndex: number,
  existing: MeasurementsPayload,
  byLineId: Map<string, string>
): string | undefined {
  const lineId = row.id?.trim();
  if (lineId) {
    const matched = byLineId.get(lineId);
    return matched;
  }
  const prev = existing.groups[groupIndex]?.measurements[rowIndex]?.price;
  if (prev != null && String(prev).trim() !== "") {
    return String(prev);
  }
  return undefined;
}

/** Técnicos não podem alterar preços — mantém os valores já gravados (por `id` da linha). */
export function preservePricesForTechnicianSubmit(
  incoming: MeasurementsPayload,
  existing: MeasurementsPayload | null | undefined
): MeasurementsPayload {
  if (!existing?.groups?.length) {
    return {
      ...incoming,
      groups: incoming.groups.map((g) => ({
        ...g,
        measurements: g.measurements.map((m) => ({ ...m, price: undefined })),
      })),
    };
  }

  const byLineId = priceByLineIdMap(existing);

  return {
    ...incoming,
    groups: incoming.groups.map((g, gi) => ({
      ...g,
      measurements: g.measurements.map((m, mi) => ({
        ...m,
        price: preservedPrice(m, gi, mi, existing, byLineId),
      })),
    })),
  };
}
