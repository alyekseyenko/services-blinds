import { describe, expect, it } from "vitest";
import {
  isOpportunityClosedLateFromPreviousDay,
  isVisitClosedLateFromPreviousDay,
} from "@/lib/visits/pendingClosure";

function siteTimes(arrivedAt: string, closedAt: string) {
  return {
    arrivedAt,
    closedAt,
    segments: [{ arrivedAt, closedAt }],
  };
}

describe("isVisitClosedLateFromPreviousDay", () => {
  it("detecta chegada num dia e fecho no dia seguinte (Europe/Lisbon)", () => {
    expect(
      isVisitClosedLateFromPreviousDay({
        dueAt: "2026-01-15T09:00:00.000Z",
        siteTimes: siteTimes("2026-01-15T22:00:00.000Z", "2026-01-16T09:00:00.000Z"),
      })
    ).toBe(true);
  });

  it("detecta visita agendada num dia e fecho só no dia seguinte", () => {
    expect(
      isVisitClosedLateFromPreviousDay({
        dueAt: "2026-01-15T09:00:00.000Z",
        siteTimes: siteTimes("2026-01-16T08:00:00.000Z", "2026-01-16T08:05:00.000Z"),
      })
    ).toBe(true);
  });

  it("não marca visita normal no mesmo dia", () => {
    expect(
      isVisitClosedLateFromPreviousDay({
        dueAt: "2026-01-15T09:00:00.000Z",
        siteTimes: siteTimes("2026-01-15T10:00:00.000Z", "2026-01-15T11:00:00.000Z"),
      })
    ).toBe(false);
  });

  it("não marca retoma reagendada fechada no dia da retoma", () => {
    expect(
      isVisitClosedLateFromPreviousDay({
        dueAt: "2026-01-20T09:00:00.000Z",
        siteTimes: siteTimes("2026-01-20T14:00:00.000Z", "2026-01-20T16:00:00.000Z"),
      })
    ).toBe(false);
  });

  it("a nível de oportunidade compara fecho (qualquer tarefa) com o agendamento representativo", () => {
    const marker = (a: string, b: string) => ({
      bodyV2: {
        markdown: `x\n\n<!-- [VISIT_SITE_TIMES]${JSON.stringify({
          arrivedAt: a,
          closedAt: b,
          segments: [{ arrivedAt: a, closedAt: b }],
        })} -->`,
      },
    });
    expect(
      isOpportunityClosedLateFromPreviousDay(
        [
          { dueAt: "2026-12-03T09:00:00.000Z", bodyV2: { markdown: "sem tempos" } },
          { dueAt: "2026-12-04T09:00:00.000Z", ...marker("2026-12-04T08:00:00.000Z", "2026-12-04T08:02:00.000Z") },
        ],
        "2026-12-03T09:00:00.000Z"
      )
    ).toBe(true);
  });

  it("aceita marcador no markdown da tarefa", () => {
    const markdown = `notas\n\n<!-- [VISIT_SITE_TIMES]${JSON.stringify(
      siteTimes("2026-01-15T22:00:00.000Z", "2026-01-16T09:00:00.000Z")
    )} -->`;
    expect(
      isVisitClosedLateFromPreviousDay({
        dueAt: "2026-01-15T09:00:00.000Z",
        markdown,
      })
    ).toBe(true);
  });
});