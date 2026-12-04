import { describe, expect, it } from "vitest";
import {
  isOutboxDeadLetterAfterFailure,
  OUTBOX_MAX_ATTEMPTS,
} from "@/lib/measurements/outboxBackoff";

describe("outbox dead-letter semantics", () => {
  it("à 8.ª tentativa entra em dead-letter (failed_at), não processed_at", () => {
    expect(OUTBOX_MAX_ATTEMPTS).toBe(8);
    expect(isOutboxDeadLetterAfterFailure(7)).toBe(false);
    expect(isOutboxDeadLetterAfterFailure(8)).toBe(true);
  });
});