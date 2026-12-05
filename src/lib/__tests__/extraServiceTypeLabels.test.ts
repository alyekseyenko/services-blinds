import { describe, expect, it } from "vitest";
import { buildOnSiteExtraOpportunityName } from "@/lib/extraServiceTypeLabels";

describe("buildOnSiteExtraOpportunityName", () => {
  it("diz que é extra no local e se foi feito ou fica para agendar", () => {
    expect(buildOnSiteExtraOpportunityName("REPARACAO", "Cliente Teste", "now")).toBe(
      "Serviço extra no local (Reparação, feito agora) — Cliente Teste"
    );
    expect(buildOnSiteExtraOpportunityName("REPARACAO", "Cliente Teste", "later")).toBe(
      "Serviço extra no local (Reparação, a agendar) — Cliente Teste"
    );
  });
});