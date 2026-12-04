# ADR 017: Alertas operacionais e backups

## Status
Aceite (2026-12-04)

## Contexto
A suite de observabilidade (SRE) corria em cron no servidor mas só era vista com admin ligado no browser. Backups estavam documentados em `docs/SERVER_BACKUPS.md` sem validação automática no CI.

## Decisão

1. **Alertas CRITICAL:** variável opcional `OBSERVABILITY_ALERT_WEBHOOK_URL` — POST JSON após cada execução automática da suite `safe` com `overallStatus: CRITICAL` (`observabilityCriticalAlert.ts`).
2. **CI:** job Postgres aplica migrações SQL de medições; job `docker build` verifica que `src/lib/measurements/db/migrations/*.sql` existem na image (`dockerPublicBuildArgs` + fitness tests).
3. **Backups em produção:** operador segue `docs/SERVER_BACKUPS.md` e `docs/FULL_RESTORE_POINT.md`; restore trimestral manual documentado (RPO/RTO em `AUDITORIA_STAFF.md`).

## Consequências

- Sem webhook configurado, o comportamento anterior mantém-se (histórico em `/app/data`).
- Webhook não inclui PII — apenas ids de checks falhados e score.
- Backups continuam fora do repositório (sem dumps commitados).