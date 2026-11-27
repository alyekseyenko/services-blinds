import { describe, expect, it } from "vitest";
import { collectLegendTechnicianNames } from "@/lib/map/legendTechnicians";

describe("collectLegendTechnicianNames", () => {
  it("lista nomes únicos ordenados e ignora não atribuído", () => {
    const names = collectLegendTechnicianNames({
      taskTechnicians: ["Alex Demo", "Bruno Exemplo", "Não atribuído", ""],
      liveTechnicianNames: ["Bruno Exemplo", "Rita Exemplo"],
    });
    expect(names).toEqual(["Alex Demo", "Rita Exemplo", "Bruno Exemplo"]);
  });

  it("trata Alex Antigo como Alex Demo", () => {
    const names = collectLegendTechnicianNames({
      taskTechnicians: ["Alex Antigoo", "Alex Demo"],
      liveTechnicianNames: ["Alex Antigo"],
    });
    expect(names).toEqual(["Alex Demo"]);
  });
});
