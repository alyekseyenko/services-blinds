import { describe, expect, it } from "vitest";
import { envSchema } from "@/lib/env";

/** Valores típicos de `.env.example` com segredos opcionais vazios — não deve rebentar o Zod. */
describe("envSchema com chaves opcionais vazias", () => {
  it("aceita N8N_WEBHOOK_SECRET e PUBLIC_LINK_SECRET como string vazia", () => {
    const parsed = envSchema.safeParse({
      TWENTY_API_URL: "http://127.0.0.1:3000",
      TWENTY_API_KEY: "ci-placeholder-twenty-api-key-32ch",
      NEXTAUTH_SECRET: "ci-nextauth-secret-at-least-16",
      N8N_WEBHOOK_URL: "",
      N8N_WEBHOOK_SECRET: "",
      PUBLIC_LINK_SECRET: "",
      VAPID_PUBLIC_KEY: "",
      VAPID_PRIVATE_KEY: "",
      OPENAI_API_KEY: "",
      GOOGLE_SPEECH_API_KEY: "",
    });
    expect(parsed.success).toBe(true);
  });
});