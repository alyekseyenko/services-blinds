import { describe, expect, it, beforeEach } from "vitest";
import {
  TECHNICIAN_COLOR_PALETTE,
  UNASSIGNED_TECHNICIAN_COLOR,
  getTechnicianColor,
  resetTechnicianColorRoster,
  syncTechnicianColorRoster,
} from "@/lib/map/technicianPalette";

describe("technicianPalette", () => {
  beforeEach(() => {
    resetTechnicianColorRoster();
  });

  it("dá uma cor diferente a cada técnico da lista", () => {
    const names = ["Ana Exemplo", "Carlos Exemplo", "Carla Exemplo", "Alex Demo"];
    syncTechnicianColorRoster(names);
    const colors = names.map((name) => getTechnicianColor(name));
    expect(new Set(colors).size).toBe(names.length);
    expect(colors.every((color) => color !== UNASSIGNED_TECHNICIAN_COLOR)).toBe(true);
  });

  it("mantém a mesma cor para o mesmo nome", () => {
    syncTechnicianColorRoster(["João", "Maria"]);
    expect(getTechnicianColor("João")).toBe(getTechnicianColor("João"));
  });

  it("não usa o verde das visitas sem técnico na paleta", () => {
    expect(TECHNICIAN_COLOR_PALETTE.map((c) => c.toLowerCase())).not.toContain(
      UNASSIGNED_TECHNICIAN_COLOR.toLowerCase()
    );
    expect(getTechnicianColor(null)).toBe(UNASSIGNED_TECHNICIAN_COLOR);
    expect(getTechnicianColor("Não atribuído")).toBe(UNASSIGNED_TECHNICIAN_COLOR);
  });

  it("não encolhe a lista quando chega um conjunto mais pequeno", () => {
    syncTechnicianColorRoster(["Ana", "Bruno", "Carla"]);
    const ana = getTechnicianColor("Ana");
    syncTechnicianColorRoster(["Ana", "Bruno"]);
    expect(getTechnicianColor("Ana")).toBe(ana);
  });
});
