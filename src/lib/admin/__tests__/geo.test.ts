import { describe, it, expect } from "vitest";
import {
  citiesMatch,
  normalizeLocationKey,
  resolveCityKeyFromOpportunity,
  resolveCityKeyFromRaw,
} from "../geo";

describe("geo city helpers", () => {
  it("normalizes accents and case", () => {
    expect(normalizeLocationKey("Árvore")).toBe("arvore");
    expect(normalizeLocationKey("LISBOA")).toBe("lisboa");
  });

  it("matches cities regardless of formatting", () => {
    expect(citiesMatch("Lisboa", "lisboa")).toBe(true);
    expect(citiesMatch("Árvore", "arvore")).toBe(true);
    expect(citiesMatch("Porto", "Lisboa")).toBe(false);
  });

  it("resolves city key from opportunity address fields", () => {
    expect(
      resolveCityKeyFromOpportunity({ addressCity: "LISBOA" })
    ).toEqual({ key: "lisboa", display: "Lisboa" });

    expect(
      resolveCityKeyFromOpportunity({ address: "Rua A, Porto Ficticio, Portugal" })
    ).toEqual({ key: "porto", display: "Porto Ficticio" });
  });

  it("title-cases display names", () => {
    expect(resolveCityKeyFromRaw("vila demo norte")).toEqual({
      key: "vila demo norte",
      display: "Vila Demo Norte",
    });
  });
});
