# ADR 018: RGPD em campo — GPS e ditada

## Status
Aceite (2026-12-04)

## Contexto
Técnicos partilham GPS para rotas e usam ditada por voz com processamento em cloud (Google/OpenAI).

## Decisão

1. **GPS:** consentimento explícito (`location_sharing_consent`) com banner + modal RGPD; posições expiram em memória e em disco; `DELETE /api/location` no logout/recusa.
2. **Ditada:** modal na primeira gravação (`voice_dictation_consent`) com nome do fornecedor devolvido por `/api/voice/status`; áudio só após aceitação.
3. **Logs:** dead-letter outbox e alertas SRE sem payload de cliente; APIs com `apiRouteErrorMessage`.
4. **Backups:** `.env.local` e dumps fora do Git; restore trimestral documentado em `SERVER_BACKUPS.md`.

## Consequências

- Consentimentos persistem no dispositivo (incluídos em `PRESERVED_ON_LOGOUT` onde aplicável).
- DPA com fornecedores de voz é responsabilidade operacional da empresa (fora deste repo).