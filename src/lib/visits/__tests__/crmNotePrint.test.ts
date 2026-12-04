import { describe, expect, it } from "vitest";
import {
  buildCrmNotePrintHtml,
  opportunityToCrmNotePrintContext,
} from "@/lib/visits/crmNotePrint";
import type { Opportunity } from "@/types/admin";

const baseOpp = {
  id: "1",
  twentyId: "tw-1",
  title: "Instalação estores",
  client: "Cliente Exemplo",
  address: "Morada exemplo, Cidade",
  coordinates: null,
  stage: "INCOMPLETE",
  status: "INCOMPLETE",
  scheduledAt: null,
  dueDate: null,
  hasScheduledTask: true,
  taskStatus: "INCOMPLETE",
  taskId: "task-1",
  serviceNumber: "236",
  nsi: "NSI-99",
  pointOfContactEmail: "cliente@example.com",
  pointOfContactPhones: ["+351900000000"],
  clientNif: "123456789",
} satisfies Opportunity;

describe("crmNotePrint", () => {
  it("inclui dados do cliente e texto da nota no HTML", () => {
    const ctx = opportunityToCrmNotePrintContext(baseOpp);
    const html = buildCrmNotePrintHtml(ctx, {
      title: "Falta de material",
      body: "Necessário trocar réguas.\nNecessário substituir peças. Contacto de exemplo.",
      createdAt: "2026-12-04T10:00:00.000Z",
    });

    expect(html).toContain("N.º 236");
    expect(html).toContain("Cliente Exemplo");
    expect(html).toContain("cliente@example.com");
    expect(html).toContain("+351900000000");
    expect(html).toContain("Necessário trocar réguas.");
    expect(html).toContain("Necessário substituir peças. Contacto de exemplo.");
    expect(html).not.toContain("<script");
  });

  it("escapa HTML malicioso no corpo da nota", () => {
    const ctx = opportunityToCrmNotePrintContext(baseOpp);
    const html = buildCrmNotePrintHtml(ctx, {
      body: "<img onerror=alert(1)>",
      createdAt: "2026-12-04T10:00:00.000Z",
    });
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });
});