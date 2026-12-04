# ADR 014: Semântica da fila offline (IndexedDB)

## Status
Aceite (2026-12-04)

## Contexto
A fila Dexie (`syncQueue`) reexecutava entradas antigas depois de mutações online bem-sucedidas, coalescia estados de visita de forma a bloquear serviços extra, e não associava entradas ao técnico da sessão.

## Decisão

1. **Sucesso online cancela pendentes** da mesma chave lógica (`taskId` + ação + `opportunityId` onde aplicável) — ver `syncQueueEnqueue` / purge após sucesso.
2. **Ordem visita / serviço extra:** não coalescer atualizações de estado (`EM_CURSO`, fecho) se existir `CREATE_VISIT_SERVICE` pendente na mesma visita.
3. **Sessão:** entradas na fila guardam `technicianId`; o worker só reexecuta as do utilizador autenticado; 401 mapeia para pausa até nova sessão (`probeAuthSession`).
4. **Fecho de visita:** UI bloqueia estados terminais com fila pendente (medições, fotos, serviços) — alinhado com ADR 002.

## Consequências

- Replay atrasado já não sobrescreve versões mais recentes no servidor.
- Tablets partilhados deixam de misturar filas entre técnicos.
- Requer testes em `syncQueueEnqueue`, `useSyncQueue`, `useTaskDrawerVisitActions`.