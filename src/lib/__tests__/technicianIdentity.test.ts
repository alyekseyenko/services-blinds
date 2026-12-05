import { describe, expect, it } from "vitest";
import {
  canonicalTechnicianName,
  mergeCountsByCanonicalTechnicianName,
} from "@/lib/technicianIdentity";

describe("canonicalTechnicianName", () => {
  it("passa Alex Antigo para Alex Demo", () => {
    expect(canonicalTechnicianName("Alex Antigo")).toBe("Alex Demo");
    expect(canonicalTechnicianName("Alex Antigoo")).toBe("Alex Demo");
    expect(canonicalTechnicianName("alex antigo")).toBe("Alex Demo");
    expect(canonicalTechnicianName("Alex Demo")).toBe("Alex Demo");
    expect(canonicalTechnicianName("Bruno Exemplo")).toBe("Bruno Exemplo");
  });
});

describe("mergeCountsByCanonicalTechnicianName", () => {
  it("junta fichas antigas do nome antigo com as do nome atual", () => {
    expect(
      mergeCountsByCanonicalTechnicianName([
        { name: "Alex Antigo", count: 4 },
        { name: "Alex Demo", count: 2 },
        { name: "Bruno Exemplo", count: 3 },
      ])
    ).toEqual([
      { name: "Alex Demo", count: 6 },
      { name: "Bruno Exemplo", count: 3 },
    ]);
  });
});
