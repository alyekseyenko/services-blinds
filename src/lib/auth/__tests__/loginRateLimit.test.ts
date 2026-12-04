import { describe, expect, it } from "vitest";
import {
  clearLoginAttempts,
  isLoginRateLimited,
  recordFailedLoginAttempt,
} from "@/lib/auth/loginRateLimit";

describe("loginRateLimit", () => {
  it("limita por combinação email+IP, não só email", () => {
    const email = "tecnico@example.com";
    clearLoginAttempts(email, "1.2.3.4");
    clearLoginAttempts(email, "5.6.7.8");

    for (let i = 0; i < 20; i++) {
      recordFailedLoginAttempt(email, "1.2.3.4");
    }
    expect(isLoginRateLimited(email, "1.2.3.4")).toBe(true);
    expect(isLoginRateLimited(email, "5.6.7.8")).toBe(false);
  });
});