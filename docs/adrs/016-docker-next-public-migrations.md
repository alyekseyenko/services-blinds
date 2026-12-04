# ADR 016: Deploy Docker, `NEXT_PUBLIC_*` e migrações

## Status
Aceite (2026-12-04)

## Contexto
Migrações SQL não entravam na image; variáveis de branding/HQ baked no build faltavam nos `ARG` do Docker; health `live` não validava readiness das medições.

## Decisão

1. **Migrações:** copiar `src/lib/measurements/db/migrations` para o runner; não excluir `*.sql` do build; `await runMeasurementsMigrations()` no `instrumentation.ts` antes dos drains.
2. **Readiness:** `/api/health?probe=ready` inclui estado das migrações; `HEALTHCHECK` do Dockerfile usa `probe=ready` com `start-period` 60s.
3. **`NEXT_PUBLIC_*`:** lista fechada em `src/lib/server/dockerPublicBuildArgs.ts`, espelhada em `Dockerfile`, `docker-compose.yml` e teste fitness; valores vêm do `.env.local` no `docker compose build`.
4. **CI:** job `docker-production` + Postgres 16 para aplicar migrações.

## Consequências

- Qualquer nova `NEXT_PUBLIC_*` usada no cliente exige atualização do catálogo e rebuild na VPS.
- `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` estável entre deploys (já documentado em `.env.example`).