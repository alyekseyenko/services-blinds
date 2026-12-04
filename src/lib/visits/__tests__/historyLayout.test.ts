import { describe, expect, it } from "vitest";
import {
  historyCardGridClass,
  parseHistoryCardDensity,
} from "@/lib/visits/historyLayout";

describe("historyCardDensity", () => {
  it("aceita 1 a 4 e ignora valores inválidos", () => {
    expect(parseHistoryCardDensity("1")).toBe(1);
    expect(parseHistoryCardDensity("4")).toBe(4);
    expect(parseHistoryCardDensity("9")).toBe(2);
    expect(parseHistoryCardDensity(null)).toBe(2);
  });

  it("usa uma coluna em largura total e várias em ecrã largo", () => {
    expect(historyCardGridClass(1)).toContain("grid-cols-1");
    expect(historyCardGridClass(1)).not.toContain("lg:grid-cols-2");
    expect(historyCardGridClass(2)).toContain("lg:grid-cols-2");
    expect(historyCardGridClass(3)).toContain("xl:grid-cols-3");
    expect(historyCardGridClass(4)).toContain("2xl:grid-cols-4");
  });
});
