# Registo de atividades de tratamento (art. 30.º RGPD)

**Responsável:** Estores Rainha - Materiais de Construção, Lda.  
**NIF:** 500734941  
**Morada:** R. Dr. Artur Figueirôa Rego 60, 2500-187 Caldas da Rainha  
**Contacto privacidade:** geral@estoresrainha.com  
**Documento interno** — não commitar dados de clientes. Última revisão: 2026-12-04.

---

## 1. App Técnicos (PWA) e operação de campo

| Campo | Conteúdo |
|-------|----------|
| **Finalidade** | Agenda, medições, fecho de visitas, sincronização offline, GPS (com consentimento), ditada por voz (com consentimento) |
| **Categorias de titulares** | Técnicos, operadores (admin/armazém/CEO) |
| **Dados** | Conta (e-mail, nome), agenda, medições, fotos/anexos, notas, posição GPS pontual, áudio de ditada (transitório até transcrição) |
| **Base legal** | Execução de contrato de trabalho/prestação de serviços (art. 6.º/1/b); consentimento para GPS e voz (art. 6.º/1/a) |
| **Destinatários** | Equipa interna; Twenty CRM (mesma VPS); Postgres medições; volume `/app/data` |
| **Transferências fora UE** | Possível via Google/OpenAI (voz) — DPA do fornecedor; minimizar dados |
| **Prazo** | Durante vínculo + obrigações legais; GPS em cache minutos; backups ver secção 6 |
| **Medidas** | HTTPS, RBAC, tokens portais, cópias de segurança, CSP |

## 2. Portais públicos (avaliação e cancelamento)

| Campo | Conteúdo |
|-------|----------|
| **Finalidade** | Recolher avaliação de serviço ou motivo de cancelamento de visita |
| **Titulares** | Clientes finais |
| **Dados** | Classificação 1–5, comentário opcional, motivo cancelamento; identificação via token HMAC (oportunidade) |
| **Base legal** | Execução de contrato / interesse legítimo (qualidade e gestão de agenda) |
| **Prazo** | Integração no CRM enquanto durar a relação comercial |
| **Medidas** | Link expirável; sem login; política em `/privacidade` |

## 3. Twenty CRM e comunicações (n8n / WhatsApp / e-mail)

| Campo | Conteúdo |
|-------|----------|
| **Finalidade** | CRM, agendamento, confirmações, relatórios, notificações acordadas |
| **Titulares** | Clientes, leads |
| **Dados** | Identificação, contacto, morada, histórico comercial, anexos |
| **Base legal** | Contrato; obrigação legal (faturação quando aplicável) |
| **Subcontratantes** | Hetzner (hosting); Meta/WhatsApp ou SMTP conforme fluxos n8n |
| **Prazo** | Definido pela política comercial da empresa |

## 4. Medições técnicas (Postgres dedicado)

| Campo | Conteúdo |
|-------|----------|
| **Finalidade** | Registo de medidas para fabrico/instalação |
| **Dados** | Dimensões, produtos, notas de obra, versões de ficha |
| **Prazo** | Histórico de obra + garantia; soft-delete com recuperação limitada (app) |

## 5. Subcontratantes — estado DPA

| Fornecedor | Tratamento | Estado | Data | Notas |
|------------|------------|--------|------|-------|
| Hetzner Online GmbH | VPS + Object Storage | ☐ Pendente / ☐ Assinado | | Painel → Legal / DPA |
| Google Cloud | Maps API, Speech (se activo) | ☐ Pendente / ☐ Assinado | | Console → DPA |
| OpenAI | Whisper (se `VOICE_PROVIDER=openai`) | ☐ Pendente / ☐ Assinado | | Enterprise/DPA ou termos |
| Meta / WhatsApp Business | Mensagens via n8n | ☐ Pendente / ☐ Assinado | | Conforme conta WABA |
| Google / Microsoft (e-mail) | SMTP alertas n8n | ☐ Pendente / ☐ Assinado | | Se usar Gmail/365 como relay |

**Infraestrutura própria (Twenty, n8n, app):** tratamento sob responsabilidade da Estores Rainha; acordos com clientes finais nos contratos de instalação.

## 6. Cópias de segurança

| Destino | Conteúdo | Retenção |
|---------|----------|----------|
| VPS `/root/backups/` | Medições, app-data, Twenty | ~14 dias (app), rotação Twenty local |
| Hetzner S3 `estoresrainha` | Snapshots app | 5 versões |
| Restore | Teste 2026-12-04 documentado em `RESTORE_LOG.md` (VPS) | — |

## 7. Direitos dos titulares e violações

- **Pedidos:** geral@estoresrainha.com (ou admin@habitarmos.com operacional) — prazo **30 dias**.
- **Localização de dados:** Twenty DB, Postgres `measurement_*`, `/app/data`, backups acima.
- **Violação grave:** notificar CNPD em **72 h** + titulares se alto risco (ver [RGPD_CHECKLIST.md](./RGPD_CHECKLIST.md)).

## 8. Revisão

| Data | Revisor | Alteração |
|------|---------|-----------|
| 2026-12-04 | | Criação inicial pós página `/privacidade` |
| | | |