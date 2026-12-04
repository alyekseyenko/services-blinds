import { describe, expect, it } from "vitest";
import { CRM_TASK_STATUS } from "@/lib/crm/contract";
import { computeCeoFleetKmStats } from "@/lib/ceo/fleetKmStats";

describe("computeCeoFleetKmStats", () => {
  it("ignora visitas canceladas e oportunidades sem GPS", () => {
    const opps = [
      {
        moradaDeServico: undefined,
        taskTargets: {
          edges: [
            {
              node: {
                task: {
                  status: CRM_TASK_STATUS.CANCELADO,
                  technicianName: "Ana",
                  dueAt: "2020-01-01T10:00:00.000Z",
                },
              },
            },
          ],
        },
      },
      {
        moradaDeServico: { addressLat: 38.72, addressLng: -9.14 },
        taskTargets: {
          edges: [
            {
              node: {
                task: {
                  status: CRM_TASK_STATUS.CONCLUIDO,
                  technicianName: "Ana",
                  dueAt: "2020-06-01T10:00:00.000Z",
                },
              },
            },
          ],
        },
      },
    ];
    const { totalFleetKm, technicians } = computeCeoFleetKmStats(opps);
    expect(totalFleetKm).toBeGreaterThan(0);
    expect(technicians).toHaveLength(1);
  });
});