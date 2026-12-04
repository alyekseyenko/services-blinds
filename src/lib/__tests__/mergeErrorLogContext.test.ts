import { describe, expect, it } from "vitest";
import { mergeErrorLogContext } from "@/lib/logger";

describe("mergeErrorLogContext", () => {
  it("mantém context.error quando não há Error no 3.º argumento", () => {
    const merged = mergeErrorLogContext({ error: "falha de migração" });
    expect(merged?.error).toBe("falha de migração");
  });

  it("substitui por detalhes estruturados quando há Error", () => {
    const err = new Error("timeout");
    const merged = mergeErrorLogContext({ step: "migrate" }, err);
    expect(merged?.step).toBe("migrate");
    expect(merged?.error).toMatchObject({ message: "timeout" });
  });
});