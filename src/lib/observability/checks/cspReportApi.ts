import { defineE2ECheck } from "../checkHelpers";

export const cspReportApiCheck = defineE2ECheck({
  id: "csp-report-api",
  name: "CSP violation reports",
  category: "APP",
  description: "Browsers podem enviar violações CSP report-only para /api/csp-report",
  tier: "safe",
  covers: ["api:/api/csp-report"],
  remediation: "Confirmar rota pública POST e volume /app/data gravável.",
  async run() {
    const base =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      "http://127.0.0.1:3000";
    const url = new URL("/api/csp-report", base);

    const res = await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invalid: true }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.status !== 400) {
      return {
        status: "FAIL",
        message: `Esperado HTTP 400 para payload inválido; recebido ${res.status}.`,
        details: { url: url.toString() },
      };
    }

    const valid = await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "csp-report": {
          "document-uri": "https://example.test/dashboard",
          "violated-directive": "script-src",
          "blocked-uri": "https://evil.example/script.js",
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (valid.status !== 204) {
      return {
        status: "FAIL",
        message: `Esperado HTTP 204 para relatório válido; recebido ${valid.status}.`,
      };
    }

    return {
      status: "PASS",
      message: "API de relatório CSP aceita e valida payloads.",
      details: { url: url.toString() },
    };
  },
});