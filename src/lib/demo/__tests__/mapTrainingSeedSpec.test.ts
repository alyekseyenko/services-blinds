import { describe, expect, it } from "vitest";
import {
  MAP_TRAINING_SEED_ENTRIES,
  MAP_TRAINING_SEED_MARKER,
  mapTrainingSeedTitleToken,
  opportunityTitleHasMapTrainingSeed,
} from "@/lib/demo/mapTrainingSeedSpec";

describe("mapTrainingSeedSpec", () => {
  it("defines 20 fictional map training pins", () => {
    expect(MAP_TRAINING_SEED_ENTRIES).toHaveLength(20);
    const cities = new Set(MAP_TRAINING_SEED_ENTRIES.map((e) => e.city));
    expect(cities.has("Vila Demo")).toBe(true);
    expect(cities.has("Cidade Demo")).toBe(true);
    expect(cities.has("Porto Ficticio")).toBe(true);
    expect(MAP_TRAINING_SEED_ENTRIES.every((e) => e.street.startsWith("Rua do Exemplo"))).toBe(
      true
    );
  });

  it("uses stable title tokens for idempotent seeding", () => {
    expect(mapTrainingSeedTitleToken("cidade-2")).toBe(`[${MAP_TRAINING_SEED_MARKER}-cidade-2]`);
    expect(
      opportunityTitleHasMapTrainingSeed(
        `Medidas — Cliente Teste [${MAP_TRAINING_SEED_MARKER}-porto-1]`
      )
    ).toBe(true);
    expect(opportunityTitleHasMapTrainingSeed("Serviço normal")).toBe(false);
  });

  it("assigns 3–4 entries per main locality and 2 for the smaller one", () => {
    const count = (city: string) =>
      MAP_TRAINING_SEED_ENTRIES.filter((e) => e.city === city).length;
    expect(count("Vila Demo")).toBe(4);
    expect(count("Ribeira Exemplo")).toBe(3);
    expect(count("Monte Falso")).toBe(3);
    expect(count("Cidade Demo")).toBe(4);
    expect(count("Serra Teste")).toBe(2);
    expect(count("Porto Ficticio")).toBe(4);
  });
});
