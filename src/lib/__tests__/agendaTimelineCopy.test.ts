import { describe, expect, it } from "vitest";
import {
  concluidaTimelineDetail,
  emCursoTimelineDetail,
  isArrivalStatusNote,
  resolveTimelineEntryDetail,
} from "../agendaTimelineCopy";

describe("agendaTimelineCopy", () => {
  it("reconhece nota de chegada automática", () => {
    expect(isArrivalStatusNote("Técnico chegou ao local.")).toBe(true);
    expect(isArrivalStatusNote("Bruno Exemplo chegou ao local")).toBe(true);
    expect(isArrivalStatusNote("Cliente ausente")).toBe(false);
  });

  it("em curso descreve chegada ao local", () => {
    expect(emCursoTimelineDetail("Bruno Exemplo")).toBe("Bruno Exemplo chegou ao local.");
    expect(emCursoTimelineDetail()).toBe("Técnico chegou ao local.");
  });

  it("concluída ignora nota de chegada e descreve saída", () => {
    expect(
      concluidaTimelineDetail("Bruno Exemplo", "Técnico chegou ao local.")
    ).toBe("Bruno Exemplo terminou o serviço e saiu do local.");
    expect(concluidaTimelineDetail(undefined, "Cliente ausente")).toBe("Cliente ausente");
  });

  it("corrige detalhe legado no cartão", () => {
    expect(
      resolveTimelineEntryDetail(
        { kind: "concluida", detail: "Técnico chegou ao local." },
        "Bruno Exemplo"
      )
    ).toBe("Bruno Exemplo terminou o serviço e saiu do local.");
    expect(
      resolveTimelineEntryDetail({ kind: "em_curso", detail: undefined }, "Ana")
    ).toBe("Ana chegou ao local.");
  });
});
