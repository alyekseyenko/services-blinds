# Checklist RGPD (organizacional)

Complementa a página pública `/privacidade` e o [ADR 018](./adrs/018-field-rgpd-gps-voice.md). **Não substitui aconselhamento jurídico.**

## Responsável e contacto

| Campo | Onde definir |
|-------|----------------|
| Nome legal | `PRIVACY_CONTROLLER_NAME` em `.env.local` (VPS) |
| NIF | `PRIVACY_CONTROLLER_NIF` |
| Morada | `PRIVACY_CONTROLLER_ADDRESS` |
| E-mail privacidade | `PRIVACY_CONTACT_EMAIL` |

**Modelo preenchido (Estores Rainha):** ver [RGPD_REGISTO_ART30_ESTORES_RAINHA.md](./RGPD_REGISTO_ART30_ESTORES_RAINHA.md).

Sem estas variáveis, a página usa fallbacks genéricos — preencher antes de comunicar o link aos clientes.

## Registo de atividades de tratamento (art. 30.º)

Manter documento interno (Word/Notion) com, por atividade:

| Atividade | Dados | Finalidade | Base legal | Categorias de titulares | Subcontratantes | Retenção |
|-----------|-------|------------|------------|-------------------------|-----------------|----------|
| Agenda e visitas | Nome, morada, contacto, notas | Execução de serviço | Contrato / legítimo | Clientes, técnicos | Twenty, n8n, Hetzner | Relação + obrigações legais |
| Medições técnicas | Medidas, fotos, produtos | Instalação e garantia | Contrato | Clientes | Postgres app, Twenty | Obra + arquivo técnico |
| Portais públicos | Avaliação, motivo cancelamento | Qualidade / agendamento | Contrato / legítimo | Clientes | App + token HMAC | CRM |
| GPS técnicos | Coordenadas pontuais | Rotas em campo | Consentimento | Técnicos | App (`/api/location`) | Minutos (cache) |
| Ditada por voz | Áudio transitório | Notas de campo | Consentimento | Técnicos | Google ou OpenAI | Só transcrição guardada |
| Cópias de segurança | Dump DB + ficheiros | Continuidade | Legítimo | Todos os acima | Hetzner S3 | 14 d VPS / 5 snapshots S3 |

## DPAs (art. 28.º)

| Fornecedor | Finalidade | Estado (preencher) |
|------------|------------|-------------------|
| Hetzner | VPS + Object Storage | ☐ Pendente / ☐ Assinado |
| Google Cloud | Maps API, Speech (se activo) | ☐ |
| OpenAI | Whisper (se `VOICE_PROVIDER=openai`) | ☐ |
| Meta / WhatsApp (via n8n) | Mensagens a clientes | ☐ |

Twenty e n8n em infraestrutura própria: DPA interno ou cláusulas contratuais com clientes finais.

## Pedidos de titulares (acesso, apagamento, etc.)

1. Receber pedido em `PRIVACY_CONTACT_EMAIL` (identificar titular).
2. Prazo de resposta: **30 dias** (prorrogação +30 se complexo — informar o titular).
3. Onde procurar dados:
   - **Cliente:** Twenty CRM (`people`, `opportunities`, `tasks`, anexos S3).
   - **Medições:** Postgres `measurement_*` (contentor `technician-measurements-db`).
   - **Outbox / GPS cache:** volume `/app/data` (backups em `/root/backups/` e S3).
4. Documentar pedido e resposta (sem PII no Git).

## Violação de dados (art. 33.º / 34.º)

1. Conter e avaliar gravidade **no mesmo dia**.
2. Se risco para direitos das pessoas: notificar **CNPD em 72 h** ([cnpd.pt](https://www.cnpd.pt)).
3. Se alto risco: informar titulares afectados sem demora injustificada.
4. Registar incidente internamente (data, sistemas, medidas).

## Ligação técnica

- Página: `src/app/privacidade/page.tsx`
- Copy: `src/lib/privacy/copy.ts`
- Backups: [SERVER_BACKUPS.md](./SERVER_BACKUPS.md)