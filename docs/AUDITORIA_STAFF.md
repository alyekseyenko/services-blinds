# Auditoria Staff — App Técnicos (FieldOps)

**Data:** 2026-12-04  
**Âmbito:** PWA offline-first, ~20 utilizadores, 1 instância VPS, Twenty CRM + Postgres medições + n8n  
**Método:** Leitura de código e documentação (ADRs/README/AGENTS verificados no código); testes Vitest temporários de reprodução (apagados após execução); **sem** `.env.local`, CRM, n8n, Postgres ou Redis reais; **sem** `LUXURY_E2E_ENABLED`.

---

## 1. Veredicto (uma página) e cinco maiores riscos

### Veredicto

A aplicação está **bem desenhada para o tamanho da equipa**: monólito modular, gateway de estágios, outbox ficheiro para n8n com mutex e dead-letter visível, RBAC técnico sólido, circuit breaker no CRM, e fitness functions (600 linhas, boundaries, cobertura E2E de registo). Para produção com **Postgres dedicado de medições (ADR 013)**, existem **lacunas críticas de deploy e concorrência** que podem fazer perder medições, notificações ao cliente e projeções CRM **sem aviso na UI do técnico**.

O risco dominante não é “falta de testes unitários” (776+ casos), mas **semântica da fila offline + outbox SQL sem claim + migrações ausentes na imagem Docker + falhas engolidas entre CRM e outbox**. Isto é corrigível com diffs pequenos e ADRs de comportamento, sem reescrever o monólito.

### Os cinco maiores riscos (ordenados)

| # | Risco | Porquê importa no terreno |
|---|--------|---------------------------|
| **R1** | **Migrações Postgres não existem no contentor Docker** | Medições podem falhar em silêncio ou com schema desatualizado após `docker compose build`; contraria ADR 013 como fonte de verdade. |
| **R2** | **Fila offline: gravação online não cancela pendentes antigos + coalescência de estado** | Versão nova no servidor é sobrescrita por replay atrasado; serviço extra offline pode nunca sincronizar após fecho. |
| **R3** | **`measurements_outbox` sem lock + dead-letter como `processed_at`** | Duplicados/apagados no Twenty; eventos perdidos após 8 tentativas sem alerta SRE. |
| **R4** | **Fecho de visita antes de medições/fotos + rascunho só em `localStorage`** | Técnico fecha “Concluído”; escritório e n8n não recebem medidas/fotos; utilizador acha que guardou. |
| **R5** | **Encadeamento CRM → outbox ignora `{ success: false }`** | Visita fechada no Twenty sem WhatsApp/PDF/avaliação; relatório de medições marcado processado sem entrar na fila n8n. |

---

## 2. Tabela de achados (Impacto × Probabilidade)

Escala: **Impacto** 1–5, **Probabilidade** 1–5, **Score** = I×P (ordenação decrescente).  
**Estado:** REPRODUZIDO (teste Vitest temporário ou prova determinística), CONFIRMADO NO CÓDIGO (leitura estática), HIPÓTESE (cenário plausível não exercitado em runtime real).

| ID | Score | Título | Ficheiro(s) | Passos → resultado errado | Estado | Sev. | Correção mínima | Esf. | Teste anti-regressão |
|----|-------|--------|-----------|---------------------------|--------|------|-----------------|------|----------------------|
| **D-01** | 25 | Migrações SQL excluídas da imagem Docker | `.dockerignore:22`, `next.config.mjs:13`, `Dockerfile:64-69`, `migrate.ts:6,26` | Build image → arranque → `readdirSync(migrations)` → ENOENT ou schema vazio → gravações falham | CONFIRMADO | Crítica | Copiar `src/lib/measurements/db/migrations` para runner; remover `*.sql` do ignore; `await` migrações no boot | M | CI: `docker build` + assert ficheiros SQL na image; health com `schema_version` |
| **D-02** | 25 | Replay de fila sobrescreve medições mais recentes | `syncQueueEnqueue.ts:133-153`, `writes.ts:361-425` | Offline v1 na fila → online v2 OK → replay v1 → Postgres volta a v1 | CONFIRMADO | Crítica | Após sucesso online, `delete` pendentes/failed mesma `taskId`+ação+`opportunityId`; não substituir `client_request_id` em update | M | `syncQueueEnqueue.test.ts`: online success limpa fila |
| **D-03** | 25 | Serviço extra bloqueado por ordem da fila | `syncQueueEnqueue.ts:98-114`, `visit-services-actions.ts:46-52` | Offline: EM_CURSO → extra → CONCLUIDO (coalesce) → sync: extra antes de CONCLUIDO → falha permanente | REPRODUZIDO | Crítica | Não coalescer `EM_CURSO` se existir `CREATE_VISIT_SERVICE` pendente; ou sentinel “chegada” separado | M | Teste ordem `id` + requisito `EM_CURSO` |
| **D-04** | 20 | Concorrência em `measurements_outbox` | `repo/outbox.ts:15-23`, `processOutbox.ts:11-45`, `measurementsOutboxDrain.ts:28-39`, `writes.ts:133,165,182` | Dois drains/saves paralelos → mesmo row → `deleteProjectedTwentyProdutos` duplicado | CONFIRMADO | Alta | `FOR UPDATE SKIP LOCKED` + `claimed_at`; só um caminho de drain | M | Teste integração Postgres: 2 workers, 1 evento |
| **D-05** | 20 | Dead-letter SQL = `processed_at NOW()` | `repo/outbox.ts:33-53`, `outboxBackoff.ts:2` | 8 falhas quoting/CRM → linha desaparece de pendentes → zero UI/alerta | REPRODUZIDO | Alta | Coluna `failed_at`; nunca `processed_at` em falha; check SRE + requeue | S | Teste `markOutboxFailed` na 8.ª tentativa |
| **D-06** | 20 | Fechar visita com rascunho só em localStorage | `useTaskDrawerVisitActions.ts:185-188`, `useMeasurements.ts:72,188-193` | Medir → não “Guardar” → `hasValidMeasurements(draftStr)` true → CONCLUIDO sem servidor | CONFIRMADO | Alta | `measurementsReady` exige fila ou último save OK, não só draft | S | E2E/unit: draft sem queue bloqueia fecho |
| **D-07** | 20 | `n8n_measurements_report` marca processado se enqueue falhar | `processOutbox.ts:29-39`, `notificationAction.ts:96-126` | `serverTriggerMeasurementsReport` → `{ success: false }` → `markOutboxProcessed` | REPRODUZIDO | Alta | Se `!success`, `markOutboxFailed` ou rethrow | S | Mock enqueue failure → row pendente |
| **D-08** | 20 | Visita fechada ignora falha n8n | `tasks/status.ts:200-207` | `Promise.allSettled` só olha `rejected`; `triggerNotification` resolve com `success:false` | CONFIRMADO | Alta | Verificar `value.success` em fulfilled | S | Teste enqueue mock failure → warning/outbox |
| **D-09** | 16 | Pool Postgres sem `pool.on('error')` | `measurements/db/client.ts:17-22` | Queda idle connection → unhandled → crash Node | CONFIRMADO | Alta | Listener + `connectionTimeoutMillis` + `statement_timeout` | S | Teste simula erro idle |
| **D-10** | 16 | Quoting `fetch` sem timeout trava drain | `publishIngest.ts:24`, `measurementsOutboxDrain.ts:29-39` | Hang TCP → `drainRunning` true para sempre | CONFIRMADO | Alta | `AbortSignal.timeout(30_000)`; `finally` liberta flag | S | Teste mock hang não bloqueia 2.º tick |
| **D-11** | 16 | Sessão expirada = retry infinito | `proxy.ts:21-27`, `syncQueuePolicy.ts:59-83` | JWT 12h → 401 → “unexpected response” → transient forever | REPRODUZIDO | Alta | Mapear 401 action para `session`; toast + pausa com reset após login | M | Teste `resolveActionErrorCode` + integração fila |
| **D-12** | 15 | Last-write-wins medições (mestre+auxiliar) | `writes.ts:445-446,199-214` | Dois saves mesma visita → `DELETE` grupos → perde metade | CONFIRMADO | Alta | Bloquear contribuinte em sheet com save concorrente ou merge por linha id | L | Concorrência Vitest+Postgres |
| **D-13** | 15 | Preços admin por índice deslocados | `preserveTechnicianPrices.ts:22-26` | Apagar linha 0 → preço 10 na linha B | REPRODUZIDO | Média | Preservar por `lineId`/`product`, não `(gi,mi)` | M | Teste remoção linha 0 |
| **D-14** | 12 | Docker: 12 `NEXT_PUBLIC_*` em falta no build | `Dockerfile:29-40`, `docker-compose.yml:15-16`, `branding.ts`, `hq.ts` | Rebuild VPS → UI com defaults example.com/Lisboa | CONFIRMADO | Média | ARG/ENV + build.args para todas as `NEXT_PUBLIC_*` usadas | S | Script grep build args vs `src/` |
| **D-15** | 12 | Proxy anexo inline XSS same-origin | `files/[attachmentId]/route.ts:46-70`, `next.config.mjs:40-65` | Anexo HTML/SVG no CRM → abrir na app → script na origem | CONFIRMADO | Alta | `attachment` ou CSP sandbox; allowlist MIME | M | Teste header `Content-Disposition` |
| **D-16** | 12 | Técnico vê preços via query actions | `queryActions.ts:152-176,218-243` vs `283` strip | Action payload com `price` para técnico | CONFIRMADO | Média | `stripMeasurementSheetPrices` em todas as leituras técnicos | S | Teste role technician sem price |
| **D-17** | 10 | Armazém sem scope `PREPARACAO` | `warehouse-actions.ts:43-120` | UUID arbitrário → notas/linhas fora da fila | CONFIRMADO | Média | Validar estágio oportunidade ou ligação sheet | M | Teste warehouse + opp errado → 403 |
| **D-18** | 10 | Dead-letter ficheiro com PII em logs | `outboxQueue.ts:169-172`, `logger.ts:148-157` | Falha n8n → `logger.error` com payload cliente | CONFIRMADO | Alta | Log só `eventId`; redact payload | S | Assert log sem email/phone keys |
| **D-19** | 10 | GPS no disco não expira | `locationStore.ts:76-87` | `getActive(5m)` apaga RAM mas não reescreve ficheiro | REPRODUZIDO | Média | `staleRemoved` flag; `persistToFile()` se removeu | S | Teste unit `getActive` + mock fs |
| **D-20** | 10 | `.env.example` secrets vazios crasham | `.env.example:54,73`, `env.ts:18,23` | `cp .env.example .env.local` → Zod falha `""` | REPRODUZIDO | Média | `optionalEmpty` como `optionalUrl` | S | Teste parse `.env.example` keys |
| **D-21** | 9 | Soft-delete não sincroniza orçamentos | `publishIngest.ts:9-11`, `read.ts` `deleted_at IS NULL` | Delete admin → outbox quoting → “ficha não encontrada” → dead-letter | CONFIRMADO | Média | Payload `sheet.deleted` sem `getSheetById` | M | Teste delete → event type deleted |
| **D-22** | 8 | Fecho online ignora fila pendente | `syncQueueEnqueue.ts:66-88`, `useSyncQueue.ts:176-181` | 4G volta → CONCLUIDO directo com `SAVE_MEASUREMENTS` pendente | CONFIRMADO | Alta | Bloquear close se fila task/opportunity pendente | M | Teste fila non-empty + status update |
| **D-23** | 8 | `queuePausedReasonRef` nunca limpa | `useSyncQueue.ts` (~165,190) | Pausa session → retry → return imediato até reload | CONFIRMADO | Média | Reset após login/`/api/auth/session` OK | S | Teste hook session refresh |
| **D-24** | 8 | Logout apaga draft não na fila | `Header.tsx:130`, `clientPreferences.ts:141` | Medir sem guardar → logout → `localStorage.clear` | CONFIRMADO | Média | Bloquear logout se draft exists (como fila) | S | Teste draft key → dialog |
| **D-25** | 8 | Fila sem `technicianId` em tablet partilhado | `db.ts:11-36`, `useSyncQueue.ts` | Sessão A expira → login B → replay ações de A | CONFIRMADO | Média | `technicianId` em queue + match session | M | Teste enqueue owner |
| **D-26** | 6 | API devolve `error.message` | 16 rotas `src/app/api/**` | Erro Postgres/CRM → cliente vê detalhe | CONFIRMADO | Média | `toUserMessage` central; log server-side | M | Lint/grep test em routes |
| **D-27** | 6 | Login rate limit só email, RAM | `loginRateLimit.ts:1-41` | Spray passwords / lockout DoS email | CONFIRMADO | Média | IP+email; Redis se escalar | M | Teste limit por IP |
| **D-28** | 6 | Sem CSP global | `next.config.mjs` | XSS em qualquer página | CONFIRMADO | Média | CSP report-only → enforce | M | Header test build |
| **D-29** | 6 | CI sem Postgres / Docker build | `.github/workflows/ci.yml` | Regressão migrações/outbox não detectada | CONFIRMADO | Média | Service postgres:16 + job `docker build` | M | Workflow verde com migração |
| **D-30** | 6 | Alertas só com admin no browser | `useObservabilityAdminAlerts.ts`, `observabilityScheduler.ts` | Suite CRITICAL à noite → ninguém vê | CONFIRMADO | Média | Webhook n8n/email em CRITICAL | M | Mock alert on FAIL |
| **D-31** | 4 | Backup documentado, não versionado | `SERVER_BACKUPS.md` | Disco morre → sem restore testado | CONFIRMADO | Média | Script no servidor + teste trimestral restore | M | Checklist datado |
| **D-32** | 4 | PII em histórico git | commit `ca49a05`, ficheiro `crmNotePrint.test.ts` | `git show` expõe dados cliente | CONFIRMADO | Média | `git filter-repo` ou aceitar risco repo privado | L | Secret scan CI |
| **D-33** | 4 | Ditada voz sem aviso RGPD | `VoiceTextarea.tsx`, `google.ts`, `openai.ts` | Áudio para Google/OpenAI | CONFIRMADO | Média | Modal consentimento primeiro uso | S | Copy test |
| **D-34** | 4 | `logger.error` apaga `context.error` | `logger.ts:155` | Migração falha logada sem mensagem | REPRODUZIDO | Baixa | `error: context?.error ?? errorDetails` | S | Teste já descrito |
| **D-35** | 3 | `pruneStalePending` sem mutex | `outboxQueue.ts:291-299,367` | `getStats` race com enqueue | CONFIRMADO | Média | Mutex como `writeOutbox` | S | Teste concorrente ficheiro |
| **D-36** | 3 | Documentação deploy paths inconsistentes | `DEPLOY_HETZNER.md:59 vs 85` | Operador no path errado | CONFIRMADO | Baixa | Unificar path `/opt/demo-fieldops` | S | — |
| **D-37** | 3 | `@google-cloud/speech` pesado, streaming off | `package.json`, `googleStreaming.ts` | Imagem maior, CVE surface | CONFIRMADO | Baixa | Remover pacote se streaming desativado | S | — |
| **D-38** | 2 | E2E offline→online inexistente | `e2e/*.spec.ts` | Regressão PWA não captada | CONFIRMADO | Média | Playwright `setOffline` + fila | L | 1 spec CI |
| **D-39** | 2 | Health live não inclui migrações | `health/route.ts`, `Dockerfile:81` | Unhealthy DB mas live 200 | CONFIRMADO | Baixa | Readiness com migrações + PG | S | Probe test |
| **D-40** | 2 | Untracked doc com dados reais | `docs/LINHA_DO_TEMPO_ATUALIZACOES.md` (??) | Commit acidental | HIPÓTESE | Média | Gitignore ou anonimizar | S | — |

### Confirmação dos sete indícios da revisão anterior

| Indício | Veredicto |
|---------|-----------|
| `syncQueueEnqueue` online não remove pendentes | **Confirmado** (D-02) |
| `processOutbox` concorrente mesmo evento | **Confirmado** (D-04) |
| `repo/outbox` max retries → `processed_at` | **Confirmado** (D-05) |
| `.env.example` vazios vs `env.ts` | **Reproduzido** (D-20) |
| Dockerfile `NEXT_PUBLIC_*` incompletos | **Confirmado** (D-14) |
| `loginRateLimit` email + memória | **Confirmado** (D-27) |
| API `error.message` ao cliente | **Confirmado** (D-26) |

---

## 3. O que está bem e não deve mudar

1. **Gateway de estágios** — [`pipelineTransitions.ts`](src/lib/crm/pipelineTransitions.ts) com leitura fresh do CRM, `preflight` no agendamento e ADR 001 (`EM_CURSO` não move funil). Manter um único ponto de escrita de `stage`.
2. **Outbox ficheiro para n8n** — [`outboxQueue.ts`](src/lib/outboxQueue.ts): escrita atómica, mutex de processo, `inFlightUntil`, backoff, estado `FAILED` recuperável no painel SRE, HMAC e idempotency nas entregas.
3. **Transporte CRM** — [`client.ts`](src/lib/crm/client.ts) + [`circuitBreaker.ts`](src/lib/crm/circuitBreaker.ts): mutações com `maxRetries: 0` por defeito, timeouts 12s, breaker que não confunde erro de negócio com infra.
4. **RBAC de terreno** — `assertCanControlVisitLifecycle` / `assertCanMutateTask`: assistente não fecha visita; técnico A não mexe na tarefa de B; Member ≠ admin de Twenty para CEO/SRE.
5. **Fotos offline-first** — compressão canvas (remove EXIF), fila Dexie antes da rede, ledger `clientRequestId` no servidor.
6. **Service Worker** — sem `skipWaiting` automático; caches versionados por `buildId`; [`AppUpdatePrompt`](src/components/AppUpdatePrompt.tsx) pede reload explícito.
7. **Fitness functions** — [`fileSizeFitness.test.ts`](src/lib/__tests__/fileSizeFitness.test.ts), [`eslint.boundaries.config.mjs`](eslint.boundaries.config.mjs), [`coverage.test.ts`](src/lib/observability/__tests__/coverage.test.ts): impedem god files e rotas/eventos sem observabilidade.
8. **Portais HMAC** — [`publicTokens.ts`](src/lib/publicTokens.ts): `timingSafeEqual`, expiração, propósito + id ligado ao token.
9. **Transação Postgres na gravação da ficha** — [`writes.ts`](src/lib/measurements/repo/writes.ts) `withMeasurementsTransaction` para sheet+grupos+linhas+outbox na mesma TX.
10. **Documentação de intenção** — ADRs 002, 003, 005, 013 alinham com o código auditado (salvo gaps de deploy/concorrência acima).

---

## 4. O que NÃO fazer (e porquê)

| Não fazer | Porquê |
|-----------|--------|
| **Microserviços / Kafka / fila distribuída** | ~20 users, 1 VPS; o problema é semântica local e SQL claim, não throughput. |
| **Reescrever para NextAuth v5 agora** | Risco de sessão/fila sem ganho imediato; JWT 12h + role refresh funciona. |
| **CRDT/Yjs em medições** | Complexidade >> benefício; basta versão otimista + aviso de conflito. |
| **Dual-write browser→CRM** | ADR 002/004 estão certos; não “simplificar” chamando GraphQL no cliente. |
| **Alerting só com mais dashboards** | Já existe SRE rico; falta **push** em falha, não mais gráficos. |
| **Apagar reexports legacy de uma vez** | 55+ imports; extrair quando tocar no domínio (regra modular-domains). |
| **Substituir outbox ficheiro por Redis sem plano** | Volume `/app/data` é backup obrigatório; Redis não resolve TX com Twenty. |
| **Ativar `LUXURY_E2E_ENABLED` em CI** | Cria dados reais no CRM (proibido nesta auditoria e arriscado). |

---

## 5. Plano de execução (semana, mês, trimestre)

### Semana 1 — “Não perder dados silenciosamente”

| Entrega | Critério de feito |
|---------|-------------------|
| Migrações na image Docker + boot `await` | `docker compose build` contém `*.sql`; `/api/health` falha se migração pendente; zero ENOENT em logs arranque |
| Fila: limpar pendentes após sucesso online | Teste `syncQueueEnqueue`: após mock online OK, fila vazia para task+action |
| Fila: ordem extra serviço | Teste repro D-03 invertido (CONCLUIDO só após extra ou chegada persistida) |
| Outbox SQL: `SKIP LOCKED` + `failed_at` | Dois `processMeasurementsOutboxBatch` paralelos não duplicam produtos; linha falhada visível em query admin |
| `processOutbox` + `status.ts`: respeitar `success:false` | Testes unitários mock; manual: enqueue falha → evento continua pendente |
| Pool PG: `on('error')` + timeouts | Container sobressai a restart Postgres sem crash total |

### Mês 1 — “Terreno e segurança proportionais”

| Entrega | Critério de feito |
|---------|-------------------|
| Bloquear fecho com fila/draft | UI pt-PT: não deixa CONCLUIDO com `SAVE_MEASUREMENTS`/`visitPhotoQueue` pendentes ou draft dirty |
| Sessão expirada na fila | Toast “sessão expirada”; pausa com recovery após login sem reload obrigatório |
| Strip preços em todas as query actions técnicos | Grep + teste role `technician` |
| Armazém scoped a `PREPARACAO` | 403 em nota/item fora do estágio |
| Proxy ficheiros: attachment + MIME allowlist | Pen test SVG/HTML inline falha |
| CI: Postgres service + `docker build` job | PR vermelho se migração ou build args em falta |
| Alerta webhook CRITICAL observabilidade | 1 mensagem n8n/Slack quando suite falha 2× seguidas |

### Trimestre 1 — “Operação e conformidade”

| Entrega | Critério de feito |
|---------|-------------------|
| Backup `measurements-db` + `/app/data` automatizado | Último restore testado documentado (&lt; 90 dias) |
| Playwright offline→online (1 fluxo) | `setOffline` → guardar medição → online → assert CRM/Postgres mock |
| ADRs 014–017 escritas e aceites | Ver secção 6 |
| Redacção logs (sem PII em dead-letter) | Amostra 100 logs sem emails/telefones/tokens |
| RGPD ditada + GPS | Modal voz; GPS `keepalive` DELETE; retenção disco 5 min alinhada com copy |
| Higiene repositório | PII removido do histórico ou decisão escrita; untracked docs sensíveis ignorados ou limpos |

---

## 6. SLOs propostos e ADRs a escrever

### SLOs (realistas para 20 utilizadores, 1 instância)

| SLI | Objetivo | Janela | Notas |
|-----|----------|--------|-------|
| Disponibilidade `/api/health` (readiness) | ≥ 99,5% | 30 dias | Exclui janelas deploy &lt; 15 min |
| Sync fila: p95 tempo até `success` após online | &lt; 5 min | 7 dias | Telemetria `sync-telemetry` |
| Outbox ficheiro: eventos `PENDING` &gt; 1 h | 0 | contínuo | Alerta se &gt; 0 |
| Outbox SQL: linhas `failed_at` não requeued | 0 | contínuo | SRE review semanal |
| Fecho visita sem medições quando obrigatórias | 0 casos confirmados | 30 dias | Suporte + auditoria amostral |
| Restore backup medições | RTO &lt; 4 h, RPO &lt; 24 h | trimestral | Teste documentado |

### ADRs recomendadas

| ADR | Título | Decisão esperada |
|-----|--------|------------------|
| **014** | Semântica da fila offline IndexedDB | Sucesso online cancela pendentes mesma chave; ordenação visita/extra; sessão vs transient |
| **015** | Outbox Postgres medições | `SKIP LOCKED`, `failed_at` vs `processed_at`, único drainer |
| **016** | Deploy Docker e `NEXT_PUBLIC_*` | Lista fechada de build args; migrações na image; readiness |
| **017** | Alertas e backups operacionais | Webhook em CRITICAL; backup+restore medições e `/app/data` |
| **018** (opcional) | RGPD terreno (GPS, voz, retenção) | TTL, consentimento ditada, minimização logs |

---

## 7. Perguntas que só o Operador Exemplo pode responder

1. **Postgres medições em produção:** o contentor `technician-measures-db` está ativo e `MEASUREMENTS_DATABASE_URL` preenchido na VPS? Houve deploy após ADR 013 sem verificar migrações na image?
2. **Backups:** existe cron para `pg_dump` + tarball `/app/data`? Quando foi o último **restore testado**?
3. **Alertas:** quem recebe aviso hoje se a suite observabilidade falha às 03:00? Aceitam webhook n8n para o grupo WhatsApp interno?
4. **Preços na PWA:** técnicos **nunca** devem ver preços de escritório, ou só esconder na ficha “mobile”?
5. **Armazém:** utilizadores warehouse devem ler notas de **qualquer** oportunidade ou só `PREPARACAO`?
6. **Tablets partilhados:** há dispositivos onde dois técnicos alternam sem “logout completo”? Com que frequência?
7. **Orçamentos (quoting):** `QUOTING_SYNC_ENABLED` e URL em produção? O hang do ingest já ocorreu?
8. **RGPD ditada:** há DPA com Google/OpenAI para voz em campo? É aceitável modal de consentimento no primeiro uso?
9. **Repositório:** o histórico git com PII (commit `ca49a05`) exige `filter-repo` ou repo é estritamente privado e aceitam o risco?
10. **`docs/LINHA_DO_TEMPO_ATUALIZACOES.md`:** deve entrar no Git anonimizado ou ficar só local?
11. **`NEXT_DEPLOYMENT_ID`:** está fixo `fieldops-production` em produção? (Impacta deteção de deploy no SW.)
12. **Redis:** está sempre ligado na VPS? Aceitam rate-limit login em Redis?

### Suposições registadas (auditoria)

- Produção segue [`docker-compose.yml`](docker-compose.yml) com volume `technician-app-data` montado em `/app/data`.
- ~20 utilizadores, um processo Node (`technician-app`), sem réplicas horizontais.
- Twenty e n8n são saudáveis na maior parte do tempo; falhas são intermitentes (rede van, CRM lento, quoting opcional).
- Técnicos usam medições Postgres quando `MEASUREMENTS_DATABASE_URL` configurado (leitura dupla Twenty ainda presente).
- Não foi validado estado real da VPS, backups, nem métricas de produção.

---

## Apêndice A — Mapa rápido de escrita (referência)

| Domínio | UI → local → servidor → persistência |
|---------|--------------------------------------|
| Medições | `MeasurementsForm` → `localStorage` draft / `syncQueue` → `submitMeasurementsAction` → Postgres TX + `measurements_outbox` → Twenty produtos stub / quoting / n8n |
| Estado visita | Drawer → `syncQueue` → `syncUpdateTaskStatusAction` → Twenty task + pipeline + notas + **outbox ficheiro** n8n |
| Fotos | `VisitPhotoTray` → `visitPhotoQueue` (Dexie) → `uploadVisitPhotoAction` → ledger JSON + Twenty attachment |
| Notas | Drawer → `syncQueue` / direto → `createOpportunityNoteAction` → Twenty |
| Extra serviço | Sheet → `syncQueue` → `createVisitServiceAction` → várias mutações CRM sequenciais |
| Armazém | `/armazem` → actions → Postgres `measurement_line` (prep) |

---

## Apêndice B — Prova de reprodução temporária (2026-12-04)

Foi executado `npx vitest run src/lib/__tests__/_audit_repro.tmp.test.ts` (10 testes, todos verdes). O ficheiro foi **removido** em seguida, conforme regras da auditoria. Achados marcados **REPRODUZIDO** na tabela baseiam-se nessa execução ou em simulação determinística equivalente.

---

## Apêndice C — Estado de implementação (2026-12-04)

| Faixa | Itens | Notas |
|-------|--------|--------|
| Semana 1 | D-01–D-11, D-07–D-10 | Deploy + CI migrações |
| Mês 1 | D-15–D-18, D-22–D-28, D-30 | APIs seguras, armazém, alertas webhook (2× CRITICAL) |
| Fecho | D-12–D-14, D-19–D-21, D-31–D-40, ADR 014–018 | Concorrência medições, soft-delete quoting, backup doc |

**Em aberto / decisão operacional:** D-32 (`git filter-repo` ou aceitar repo privado), D-37 (remover `@google-cloud/speech` só se streaming Google descontinuado), D-28 (CSP em *enforce* após revistar report-only), E2E completo offline→online com sessão real (credenciais CI).

---

*Documento gerado no âmbito da auditoria staff. Não substitui pentest externo nem revisão legal RGPD.*