# Production environment (not in Git)

Keep real domains, branding, and secrets **only** on the VPS in `.env.local`.
The Git repository uses generic placeholders so nothing sensitive is published.

## Container names (Docker)

Production uses: `technician-app`, `technician-redis`, `technician-nginx`.

Optional (not started by default): **Ministral** VALORANT Discord bot — service `ministral-bot`, profile `ministral`, container name `ministral-bot`. See `ministral/README.md`.

Deploy scripts automatically stop/remove legacy containers before starting the new stack.
Expect ~30 seconds downtime during the first migration deploy.

## Required on the server

Copy from `.env.example` and set your real values:

```env
# CRM
TWENTY_API_URL=...
TWENTY_API_KEY=...
TWENTY_AUTH_ORIGIN=https://crm.your-real-domain.com

# Auth
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://technicians.your-real-domain.com
NEXT_PUBLIC_APP_URL=https://technicians.your-real-domain.com

# Branding (shown in UI, PWA, emails)
NEXT_PUBLIC_APP_NAME=Your App Name
NEXT_PUBLIC_APP_SHORT_NAME=Your Short Name
NEXT_PUBLIC_COMPANY_WEBSITE=https://your-company.com
NEXT_PUBLIC_COMPANY_LABEL=Your Company Name
NEXT_PUBLIC_LOGIN_EMAIL_PLACEHOLDER=user@yourcompany.com
NEXT_PUBLIC_HQ_LABEL=Your HQ Name
NEXT_PUBLIC_HQ_ADDRESS=Your full HQ address
NEXT_PUBLIC_HQ_LAT=39.41595
NEXT_PUBLIC_HQ_LNG=-9.13266

# Why HQ moved after anonymization?
# The public Git repo uses generic Lisbon defaults in src/lib/hq.ts.
# Production MUST set the variables above in .env.local and rebuild Docker
# (NEXT_PUBLIC_* are baked in at build time).
# After changing NEXT_PUBLIC_* vars, rebuild on the server:
# cd /root/app-tecnicos && docker compose up -d --build
```

## n8n webhooks (production)

The app container **cannot** reach n8n via `localhost:5678`. Set public HTTPS webhook URLs in `.env.local`:

```env
# Required for full automation coverage
N8N_WEBHOOK_URL=https://n8n.your-real-domain.com/webhook/your-general-workflow
N8N_AGENDAMENTO_WEBHOOK_URL=https://n8n.your-real-domain.com/webhook/your-scheduling-workflow

# Recommended
N8N_WEBHOOK_URL_REPORTS=https://n8n.your-real-domain.com/webhook/your-reports-workflow
# Optional — client visit confirmation form
N8N_FORM_CONFIRM_URL=https://n8n.your-real-domain.com/form/confirm-technical-visit
```

| Variable | If missing in production |
|----------|--------------------------|
| `N8N_AGENDAMENTO_WEBHOOK_URL` | Scheduling notifications fail (falls back to general URL, then localhost) |
| `N8N_WEBHOOK_URL` | Login, task status, measurement reports stuck in outbox |
| `N8N_WEBHOOK_URL_REPORTS` | Photo / Drive reports not sent |
After updating n8n env vars:

```bash
cd /root/app-tecnicos
docker compose up -d --build
```

Then open `/admin/observabilidade` → reprocess failed outbox events, or run **Complete E2E Suite** (depth `full`).

Full catalog: [N8N_SETUP.md](./N8N_SETUP.md).

## Voice (ditada / resumo)

Runtime only — **do not** put `GOOGLE_SPEECH_API_KEY` or `OPENAI_API_KEY` in Docker build args or Git.

```env
VOICE_PROVIDER=google
GOOGLE_SPEECH_API_KEY=...
# Optional — resumo no fecho da visita
OPENAI_API_KEY=...
```

**Google Cloud (recommended restrictions for server-side STT):**

1. Enable **Cloud Speech-to-Text API** only on the key.
2. Restrict the key by **server IP** (VPS egress), not only HTTP referrer — the app transcribes on the server, not in the browser.
3. Optionally add referrer `https://your-field-app.example.com/*` only if you later call Google from the client (current design does not).
4. Rotate or delete test keys when finished.

After changing voice vars, `docker compose --env-file .env.local up -d --build` (no `NEXT_PUBLIC_*` needed for voice).

## Deploy on the server

After editing `.env.local` on the VPS:

```bash
cd /root/app-tecnicos
docker compose up -d --build
curl -sS http://127.0.0.1:3005/api/health
```

After changing branding env vars (`NEXT_PUBLIC_*`), rebuild the Docker image on the server.

Deploy from your machine: use **SSH** to the VPS, `git pull` in the deploy checkout, sync to the runtime directory if you use a two-folder layout, then `docker compose up -d --build`. **Never commit** SSH passwords or `.env.local` to Git.

Production uses **host nginx** → app must listen on **127.0.0.1:3005** only (`docker-compose.yml`). The optional `technician-nginx` container is behind profile `with-docker-nginx` and is not started by default.

## Ministral (bot Discord opcional)

Não faz parte do stack Twenty / técnicos. Usa a imagem `ghcr.io/mistralwz/ministral:latest` e guarda estado no volume Docker `ministral-data` (SQLite `users.db` — **não** é Postgres).

1. No servidor: `cp ministral/config.json.example ministral/config.json` e definir o `token` do bot Discord.
2. Arranque: `docker compose --profile ministral --env-file .env.local up -d`
3. Logs: `docker compose logs -f ministral-bot`

Para ver contas Riot ligadas (nome, região): `sqlite3` dentro do contentor (ver `ministral/README.md`). Não commits de `ministral/config.json` nem exportação de tokens.

## VPS hardening (host)

### Bind app port (in Git `docker-compose.yml`)

```yaml
ports:
  - "127.0.0.1:3005:3000"
```

Host nginx should proxy to `http://127.0.0.1:3005` (not `0.0.0.0:3005`).

### UFW

```bash
bash scripts/vps-ufw-hardening.sh
```

Keep SSH (22), HTTP (80), HTTPS (443). Twenty CRM should bind **localhost only**:

```bash
bash scripts/vps-twenty-bind-localhost.sh
```

Host nginx must keep `proxy_pass http://127.0.0.1:3000` for the CRM vhost. After bind, `ss` should show `127.0.0.1:3000`, not `0.0.0.0:3000`.

### Nginx logs (7 days)

```bash
cp scripts/nginx-logrotate-7days.snippet /etc/logrotate.d/nginx
# One-time cleanup if logs grew huge (example):
du -sh /var/log/nginx
find /var/log/nginx -type f -name '*.gz' -mtime +7 -delete
truncate -s 0 /var/log/nginx/access.log /var/log/nginx/error.log 2>/dev/null || true
logrotate -f /etc/logrotate.d/nginx
du -sh /var/log/nginx
```

### Secret rotation checklist (coordinate with the team)

Do in this order; **everyone must log out and log in** after auth/CRM key changes.

1. **App auth (automated on VPS):** `bash scripts/vps-rotate-app-secrets.sh` — copies the old `NEXTAUTH_SECRET` into `PUBLIC_LINK_SECRET` if missing, then rotates `NEXTAUTH_SECRET`. **Notify the team to log in again.**
2. **Twenty API key (manual in CRM UI):** Settings → APIs → create key → `bash scripts/vps-update-twenty-api-key.sh 'eyJ…'` (updates app + n8n). Revoke the old key in Twenty when smoke tests pass.
3. **Portal-only rotation:** change `PUBLIC_LINK_SECRET` alone → outstanding `/avaliacao` and `/cancelamento` links expire.
4. Google Maps / n8n secrets as needed → rebuild when `NEXT_PUBLIC_*` changes. (Web push/VAPID removidos — agenda usa sininho in-app.)
5. Re-run `/admin/observabilidade` E2E (depth `full`) and `curl -sS http://127.0.0.1:3005/api/health`.

### Observabilidade e branding no build Docker

- **`OBSERVABILITY_ALERT_WEBHOOK_URL`** (opcional): webhook n8n/Slack quando a suite automática SRE fica **CRITICAL** (cron no contentor).
- Todas as **`NEXT_PUBLIC_*`** usadas na UI devem estar no `.env.local` **antes** do `docker compose build` — são passadas como `build.args` em `docker-compose.yml` (ver `src/lib/server/dockerPublicBuildArgs.ts`).

### Redis on `twenty_default`

App must use `REDIS_URL=redis://technician-cache:6379` (service `technician-cache`, container `technician-redis`). Never use hostname `redis` in this app — that name points at Twenty’s Redis on the shared network.

After deploy, verify:

```bash
docker exec technician-app printenv REDIS_URL
docker exec technician-app getent hosts technician-cache
curl -sS http://127.0.0.1:3005/api/health
```

### Security rotation (manual, after leaks)

If VPS root password or API keys were exposed in chat, logs, or screen shares:

1. **SSH:** change root password (`passwd`), add your SSH public key to `~/.ssh/authorized_keys`, set `PasswordAuthentication no` in `/etc/ssh/sshd_config`, restart `sshd`.
2. **Google Speech:** revoke the old key in Google Cloud Console, create a new one restricted to Speech-to-Text API, update `GOOGLE_SPEECH_API_KEY` in server `.env.local`, rebuild the app container.
3. **Never commit** terminal capture logs (`deploy-*.log`); they are gitignored. Delete any copies on disk.

## Monitorização externa

Configurar fora da VPS (UptimeRobot ou Better Stack, plano gratuito):

- URL: `https://<NEXT_PUBLIC_APP_URL>/api/health`
- Intervalo: 1–5 minutos
- Alerta após 2 falhas consecutivas (email + Telegram)
- Alerta de expiração do certificado HTTPS

O endpoint público devolve `503` se o Twenty ou a base de medições falharem.

## Alertas operacionais (webhook n8n)

Quando escolheres o canal (email, Telegram, etc.):

1. Criar workflow n8n **`alertas-ops`**: nó **Webhook** (POST, path secreto) → nó de notificação.
2. Copiar o URL do webhook para:
   - **`OBSERVABILITY_ALERT_WEBHOOK_URL`** em `.env.local` (app — lido em runtime; `docker compose up -d` recria o contentor).
   - **`BACKUP_ALERT_WEBHOOK_URL`** em `/root/.backup-technician-app.env` (scripts de backup no host).
3. Payload JSON sem PII (campos `source`, `stage`/`message`, `host`, `timestamp`).

## Privacidade (RGPD)

Preencher no `.env.local` da VPS (sem rebuild):

```env
PRIVACY_CONTROLLER_NAME=…
PRIVACY_CONTROLLER_NIF=…
PRIVACY_CONTROLLER_ADDRESS=…
PRIVACY_CONTACT_EMAIL=privacidade@…
```

Checklist organizacional: [RGPD_CHECKLIST.md](./RGPD_CHECKLIST.md).

## CSP (fase B)

Após 5–7 dias em report-only, rever `/app/data/csp_violation_reports.json` e activar bloqueio:

```env
CSP_ENFORCE=true
```

Rebuild: `docker compose --env-file .env.local up -d --build`. Ver [adrs/019-csp-enforcement.md](./adrs/019-csp-enforcement.md).

## Backups

Ver [SERVER_BACKUPS.md](./SERVER_BACKUPS.md) para cron de `measurements-db` e volume `technician-app-data`.
