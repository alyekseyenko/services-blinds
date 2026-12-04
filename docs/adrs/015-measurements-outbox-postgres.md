# ADR 015: Outbox Postgres das medições

## Status
Aceite (2026-12-04)

## Contexto
Eventos `measurements_outbox` (quoting, projeção Twenty) podiam ser claimed em duplicado entre drains; falhas definitivas eram marcadas como `processed_at`, escondendo dead-letters.

## Decisão

1. **Claim:** `SELECT … FOR UPDATE SKIP LOCKED` com `claimed_at`; um worker por linha.
2. **Falha definitiva:** coluna `failed_at` (migração `008_outbox_claim_failed.sql`) — nunca `processed_at` em erro.
3. **Drains:** timeout 30s no quoting; mutex/timeout no drain de medições; `processOutbox` trata `success: false` do relatório n8n como falha.
4. **CRM → outbox:** encadeamentos em `tasks/status.ts` e side-effects verificam `success` em fulfilled, não só `rejected`.

## Consequências

- Requer Postgres medições ativo (`MEASUREMENTS_DATABASE_URL`) e migrações na image Docker (ADR 016).
- Operação: rever linhas com `failed_at` no painel admin / SQL; requeue manual documentado em observabilidade.