import { getN8nWebhookSecret } from "@/lib/n8nPost";
import { defineE2ECheck } from "../checkHelpers";

export const changelogDigestApiCheck = defineE2ECheck({
  id: "changelog-digest-api",
  name: "Changelog Digest API (n8n)",
  category: "APP",
  description: "n8n pode obter o resumo semanal de Atualizações via /api/changelog/digest",
  tier: "safe",
  covers: ["system:n8n-reports", "api:/api/changelog/digest"],
  remediation:
    "Defina N8N_WEBHOOK_SECRET na app e no header X-Webhook-Secret no workflow n8n.",
  async run() {
    const secret = getN8nWebhookSecret();
    if (!secret) {
      return {
        status: "WARN",
        message: "N8N_WEBHOOK_SECRET não definido — digest indisponível para n8n.",
      };
    }

    const base =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      "http://127.0.0.1:3000";
    const url = new URL("/api/changelog/digest", base);
    url.searchParams.set("period", "week");

    const unauth = await fetch(url.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(8000),
    });

    if (unauth.status !== 401) {
      return {
        status: "FAIL",
        message: `Esperado HTTP 401 sem segredo; recebido ${unauth.status}.`,
        details: { url: url.toString() },
      };
    }

    return {
      status: "PASS",
      message: "API de digest de Atualizações rejeita pedidos não autenticados.",
      details: { url: url.toString() },
    };
  },
});