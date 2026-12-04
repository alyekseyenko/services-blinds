import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  countUnsavedMeasurementsDraftsWithData,
  evaluateMeasurementsCloseReadiness,
} from "@/lib/measurements/visitCloseReadiness";

function createStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const sample = JSON.stringify({
  groups: [
    {
      measurements: [{ width: "100", height: "200" }],
    },
  ],
});

describe("visitCloseReadiness", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorage());
    vi.stubGlobal("window", { ...globalThis.window });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("bloqueia conclusão com rascunho válido não guardado", () => {
    localStorage.setItem("measurements_draft_t1_o1", sample);
    const result = evaluateMeasurementsCloseReadiness(null, "measurements_draft_t1_o1");
    expect(result).toEqual({ ok: false, reason: "unsaved_draft" });
  });

  it("permite após Guardar (draftSaved)", () => {
    localStorage.setItem("measurements_draft_t1_o1", sample);
    localStorage.setItem("measurements_draft_t1_o1_saved", "true");
    expect(evaluateMeasurementsCloseReadiness(null, "measurements_draft_t1_o1")).toEqual({
      ok: true,
    });
  });

  it("conta rascunhos por guardar para logout", () => {
    localStorage.setItem("measurements_draft_a", sample);
    localStorage.setItem("measurements_draft_b", sample);
    localStorage.setItem("measurements_draft_b_saved", "true");
    expect(countUnsavedMeasurementsDraftsWithData()).toBe(1);
  });
});