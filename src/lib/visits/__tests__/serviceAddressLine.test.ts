import { describe, expect, it } from "vitest";
import { formatNavigationAddressLine, formatServiceAddressLine } from "../serviceAddressLine";

describe("formatServiceAddressLine", () => {
  it("inclui o endereço 2 entre a rua e a cidade", () => {
    expect(
      formatServiceAddressLine({
        addressStreet1: "Rua do Exemplo 10",
        addressStreet2: "7º DT",
        addressCity: "cidade demo",
        addressPostcode: "1000-001",
      })
    ).toBe("Rua do Exemplo 10, 7º DT, cidade demo, 1000-001");
  });

  it("a navegação fica sem o andar", () => {
    expect(
      formatNavigationAddressLine({
        addressStreet1: "RUA 1º DE EXEMPLO, Nº1",
        addressStreet2: "2ºDIREITO",
        addressCity: "Cidade Demo",
        addressPostcode: "1000-002",
      })
    ).toBe("RUA 1º DE EXEMPLO, Nº1, Cidade Demo, 1000-002");
  });

  it("omite o endereço 2 quando está vazio", () => {
    expect(
      formatServiceAddressLine({
        addressStreet1: "Rua A",
        addressStreet2: "  ",
        addressCity: "Lisboa",
      })
    ).toBe("Rua A, Lisboa");
  });
});
