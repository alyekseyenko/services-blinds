import { describe, expect, it } from "vitest";
import { preservePricesForTechnicianSubmit } from "@/lib/measurements/preserveTechnicianPrices";

describe("preservePricesForTechnicianSubmit", () => {
  it("remove preços enviados pelo técnico e mantém os existentes", () => {
    const incoming = {
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [{ qty: 1, width: 100, height: 100, price: "999" }],
        },
      ],
    };
    const existing = {
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [{ qty: 1, width: 100, height: 100, price: "42" }],
        },
      ],
    };
    const out = preservePricesForTechnicianSubmit(incoming, existing);
    expect(out.groups[0].measurements[0].price).toBe("42");
  });

  it("sem ficha anterior, não grava preço do técnico", () => {
    const incoming = {
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [{ qty: 1, width: 100, height: 100, price: "50" }],
        },
      ],
    };
    const out = preservePricesForTechnicianSubmit(incoming, null);
    expect(out.groups[0].measurements[0].price).toBeUndefined();
  });

  it("preserva preço pela linha id quando a primeira linha é removida", () => {
    const lineB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const incoming = {
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [
            { id: lineB, qty: 1, width: 200, height: 200, price: "1" },
          ],
        },
      ],
    };
    const existing = {
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [
            { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", qty: 1, width: 100, height: 100, price: "10" },
            { id: lineB, qty: 1, width: 200, height: 200, price: "99" },
          ],
        },
      ],
    };
    const out = preservePricesForTechnicianSubmit(incoming, existing);
    expect(out.groups[0].measurements[0].price).toBe("99");
  });

  it("mantém as notas gerais da obra ao gravar pelo técnico", () => {
    const incoming = {
      generalNotes: "Acesso pela garagem.",
      groups: [
        {
          type: "ESTORE_EXTERIOR",
          measurements: [{ qty: 1, width: 100, height: 100 }],
        },
      ],
    };
    const withExisting = preservePricesForTechnicianSubmit(incoming, {
      groups: incoming.groups,
    });
    const firstSave = preservePricesForTechnicianSubmit(incoming, null);
    expect(withExisting.generalNotes).toBe("Acesso pela garagem.");
    expect(firstSave.generalNotes).toBe("Acesso pela garagem.");
  });
});
