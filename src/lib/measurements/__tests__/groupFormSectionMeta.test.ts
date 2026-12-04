import { describe, expect, it } from "vitest";
import {
  measurementGroupHasStartedWindows,
  measurementMaterialSectionStatus,
  measurementProductSectionShouldDefaultOpen,
  measurementProductSectionSummary,
  measurementWindowsSectionMeta,
  nextExclusiveSection,
} from "@/lib/measurements/groupFormSectionMeta";
import type { MeasurementRow, ProductGroup } from "@/types";

function emptyRow(overrides?: Partial<MeasurementRow>): MeasurementRow {
  return {
    qty: 1,
    width: "",
    height: "",
    fixation: "",
    controls: "",
    notes: "",
    price: "",
    ...overrides,
  };
}

function baseGroup(overrides?: Partial<ProductGroup>): ProductGroup {
  return {
    id: 1,
    type: "ESTORE_EXTERIOR",
    isOpen: true,
    details: {
      material: "",
      otherMaterial: "",
      ral: "",
      activation: "",
      model: "",
      fabric: "",
      reference: "",
      observations: "",
      exteriorInstallType: "COMPLETO",
      customName: "",
    },
    measurements: [emptyRow()],
    ...overrides,
  };
}

describe("groupFormSectionMeta", () => {
  it("escrever só o nome não conta como ter começado as janelas", () => {
    expect(
      measurementGroupHasStartedWindows(
        baseGroup({ details: { ...baseGroup().details, customName: "V" } })
      )
    ).toBe(false);
    expect(
      measurementGroupHasStartedWindows(
        baseGroup({ measurements: [emptyRow({ width: "800" })] })
      )
    ).toBe(true);
  });

  it("secção produto abre sempre por defeito no telemóvel", () => {
    expect(measurementProductSectionShouldDefaultOpen(baseGroup())).toBe(true);
    expect(
      measurementProductSectionShouldDefaultOpen(
        baseGroup({ details: { ...baseGroup().details, customName: "Varanda" } })
      )
    ).toBe(true);
    expect(
      measurementProductSectionShouldDefaultOpen(
        baseGroup({ measurements: [emptyRow({ width: "1000", height: "1200" })] })
      )
    ).toBe(true);
  });

  it("resume produto com nome e tipo", () => {
    const g = baseGroup({
      details: {
        ...baseGroup().details,
        customName: "Varanda",
      },
    });
    expect(measurementProductSectionSummary(g)).toContain("Varanda");
    expect(measurementProductSectionSummary(g)).toContain("Estore");
  });

  it("avisa material em falta", () => {
    const status = measurementMaterialSectionStatus(baseGroup());
    expect(status.tone).toBe("warning");
  });

  it("conta janelas prontas", () => {
    const meta = measurementWindowsSectionMeta(
      baseGroup({
        measurements: [
          emptyRow({ width: "1000", height: "1200" }),
          emptyRow(),
        ],
      })
    );
    expect(meta.summary).toBe("1/2 prontas");
    expect(meta.statusBadge.tone).toBe("warning");
  });

  it("abre um tópico e fecha os outros", () => {
    expect(nextExclusiveSection(1, 2, true)).toBe(2);
    expect(nextExclusiveSection(2, 2, false)).toBe(null);
    expect(nextExclusiveSection(3, 1, false)).toBe(3);
  });
});
