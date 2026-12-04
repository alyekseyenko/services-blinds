# ADR 019: Content-Security-Policy (duas fases)

## Status
Aceite (2026-12-04)

## Contexto
Cabeçalhos mínimos não reflectiam o uso real de Google Maps, fontes e scripts inline do Next.js. Passar a bloquear de imediato partiria o mapa.

## Decisão

1. **Fase A (deploy):** política completa em `Content-Security-Policy-Report-Only`, construída em [`src/lib/security/cspPolicy.mjs`](../src/lib/security/cspPolicy.mjs), com `report-uri /api/csp-report` e armazenamento rotativo em `/app/data/csp_violation_reports.json`.
2. **Fase B:** rever relatórios em `APP_DATA_DIR/csp_violation_reports.json`; ajustar `cspPolicy.mjs` se necessário; `CSP_ENFORCE=true` em `.env.local` + `docker compose --env-file .env.local up -d --build` (passa `CSP_ENFORCE` como build arg no `Dockerfile`). O header passa a `Content-Security-Policy` (sem `-Report-Only`).
3. **`unsafe-inline` em `script-src`:** aceite como compromisso até eventual refactor com nonces (fora de âmbito).

## Verificação pós-fase B

Smoke test: mapa admin/técnico, fotos, ditada, portais `/avaliacao` e `/cancelamento`, login.

## Consequências

- Relatórios CSP podem ser consultados no ficheiro em `/app/data` (SRE).
- Check E2E `csp-report-api` cobre a rota pública.