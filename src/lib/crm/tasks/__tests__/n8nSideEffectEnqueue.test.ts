import { describe, expect, it } from "vitest";
import { n8nSideEffectFailureMessages } from "../n8nSideEffectEnqueue";

describe("n8nSideEffectFailureMessages", () => {
  it("inclui rejeições e success false", () => {
    const results: PromiseSettledResult<unknown>[] = [
      { status: "fulfilled", value: { success: true } },
      { status: "fulfilled", value: { success: false, error: "Webhook em falta" } },
      { status: "rejected", reason: new Error("rede") },
    ];

    expect(n8nSideEffectFailureMessages(results)).toEqual([
      "Webhook em falta",
      "rede",
    ]);
  });

  it("ignora fulfilled com success true ou sem campo success", () => {
    const results: PromiseSettledResult<unknown>[] = [
      { status: "fulfilled", value: { success: true } },
      { status: "fulfilled", value: { outboxId: "x" } },
    ];
    expect(n8nSideEffectFailureMessages(results)).toEqual([]);
  });
});