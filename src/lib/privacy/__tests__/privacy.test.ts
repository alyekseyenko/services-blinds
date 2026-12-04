import { describe, expect, it, afterEach } from "vitest";
import { getPrivacyController } from "@/lib/privacy/config";
import { buildPrivacySections } from "@/lib/privacy/copy";

const keys = [
  "PRIVACY_CONTROLLER_NAME",
  "PRIVACY_CONTROLLER_NIF",
  "PRIVACY_CONTROLLER_ADDRESS",
  "PRIVACY_CONTACT_EMAIL",
] as const;

describe("getPrivacyController", () => {
  afterEach(() => {
    for (const key of keys) delete process.env[key];
  });

  it("uses fallbacks when env vars are empty", () => {
    const c = getPrivacyController();
    expect(c.name.length).toBeGreaterThan(0);
    expect(c.nif).toBeNull();
    expect(c.contactEmail).toBeNull();
  });

  it("parses configured values", () => {
    process.env.PRIVACY_CONTROLLER_NAME = "Empresa Teste Lda";
    process.env.PRIVACY_CONTROLLER_NIF = "123456789";
    process.env.PRIVACY_CONTACT_EMAIL = "privacidade@example.com";
    const c = getPrivacyController();
    expect(c.name).toBe("Empresa Teste Lda");
    expect(c.nif).toBe("123456789");
    expect(c.contactEmail).toBe("privacidade@example.com");
  });
});

describe("buildPrivacySections", () => {
  it("returns all required section ids", () => {
    const sections = buildPrivacySections(getPrivacyController());
    const ids = sections.map((s) => s.id);
    expect(ids).toContain("responsavel");
    expect(ids).toContain("direitos");
    expect(sections.length).toBeGreaterThanOrEqual(6);
  });
});