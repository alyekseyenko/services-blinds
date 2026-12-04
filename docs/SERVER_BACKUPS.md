# Backups no servidor (VPS)

Executar **apenas no servidor** (`/root/app-tecnicos`). Não commitar dumps nem ficheiros com Access Keys.

Ponto de restauro completo (app + medições + Twenty CRM): [FULL_RESTORE_POINT.md](./FULL_RESTORE_POINT.md).  
Upload S3 (Hetzner Object Storage): [BACKUP_HETZNER_S3_VPS.md](./BACKUP_HETZNER_S3_VPS.md).

## O que fazer backup

| Dado | Como |
|------|------|
| Medições (Postgres) | `docker exec technician-measurements-db pg_dump -U measurements measurements` |
| Dados da app (outbox, cache) | volume montado em `/app/data` (nome efectivo tipo `app-tecnicos_technician-app-data`) → tar |
| Twenty CRM | já documentado em [DEPLOY_HETZNER.md](./DEPLOY_HETZNER.md) (`twenty-db`) |

## Política de retenção (recomendada)

| Destino | Regra |
|---------|--------|
| **VPS** `/root/backups/technician-app/` | Últimos **14 dias** (ficheiros locais para restore rápido) |
| **S3** `…/snapshots/<STAMP>/` | Últimos **5 snapshots** (cada um = medições + app-data); apagar automaticamente os mais antigos |

## Configuração S3 (uma vez na VPS)

Ficheiro `/root/.backup-technician-app.env` (`chmod 600`), **nunca** no Git. **Não** pões isto em `/root/app-tecnicos/.env.local` — a app não precisa de keys S3; só o script de backup.

O script faz `set -a` antes de `source` deste ficheiro para o `aws` CLI herdar credenciais (sem `set -a`, o upload falha com «Unable to locate credentials»).

### Opção A — Painel Hetzner (keys novas só para backup)

```bash
S3_BUCKET=estoresrainha
S3_ENDPOINT=https://nbg1.your-objectstorage.com
S3_PREFIX=backups/technician-app/snapshots
S3_SNAPSHOT_KEEP=5
AWS_ACCESS_KEY_ID=COLOCAR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=COLOCAR_SECRET_KEY
AWS_DEFAULT_REGION=us-east-1
```

### Opção B — Reutilizar o S3 do Twenty (recomendado na VPS actual)

Se o `twenty-server-1` já tem `STORAGE_S3_*` (anexos no mesmo bucket), podes **copiar** para o formato do `aws` CLI — mesmo bucket, sem segunda password no painel:

```bash
if [ -f /root/.backup-technician-app.env ]; then
  echo "Já existe — apagar manualmente se quiseres regenerar."
  exit 1
fi
eval "$(docker exec twenty-server-1 env | grep -E '^STORAGE_S3_' | sed 's/^/export /')"
: "${STORAGE_S3_ACCESS_KEY_ID:?Twenty sem STORAGE_S3_ACCESS_KEY_ID}"
: "${STORAGE_S3_SECRET_ACCESS_KEY:?Twenty sem secret}"
: "${STORAGE_S3_NAME:?Twenty sem bucket}"
: "${STORAGE_S3_ENDPOINT:?Twenty sem endpoint}"
umask 077
cat > /root/.backup-technician-app.env <<EOF
S3_BUCKET=${STORAGE_S3_NAME}
S3_ENDPOINT=${STORAGE_S3_ENDPOINT}
S3_PREFIX=backups/technician-app/snapshots
S3_SNAPSHOT_KEEP=5
AWS_ACCESS_KEY_ID=${STORAGE_S3_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${STORAGE_S3_SECRET_ACCESS_KEY}
AWS_DEFAULT_REGION=${STORAGE_S3_REGION:-us-east-1}
EOF
chmod 600 /root/.backup-technician-app.env
echo "Criado /root/.backup-technician-app.env"
```

**Importante:** isto é uma **cópia** no momento da criação. Se no futuro rodares as keys S3 **só** no Twenty (novo `docker compose` / `.env`), volta a correr o bloco acima (com backup do ficheiro antigo) ou actualiza as duas linhas `AWS_*` à mão.

### Testar

```bash
set -a && source /root/.backup-technician-app.env && set +a
aws s3 ls "s3://${S3_BUCKET}/backups/" --endpoint-url "${S3_ENDPOINT}"
/root/backup-technician-app.sh
tail -3 /var/log/technician-backup.log
```

## Estabilidade (uso diário, ~20 pessoas)

| Aspecto | Comportamento |
|---------|----------------|
| **Cron** | `15 3 * * *` → medições + app-data locais + upload S3 + poda a 5 snapshots |
| **Twenty CRM** | Cron separado `0 3 * * *` → `/var/backups/twenty-db/` (inalterado) |
| **Carga** | `pg_dump` + tarball à noite; não para contentores; típico &lt;1 min para o tamanho actual |
| **S3** | Prefixo `backups/technician-app/snapshots/` distinto de `backups/full-restore/` — não mistura com o restore pontual |
| **Legado** | `/usr/local/bin/backup-technician-app-data.sh` ainda pode estar no crontab (só app-data noutra pasta). Redundante mas inofensivo; podes remover **uma** linha do crontab quando confirmares 3–5 noites seguras em `technician-backup.log` com `Backup OK` |
| **Rotação keys** | Alteraste `STORAGE_S3_*` do Twenty → regenera `/root/.backup-technician-app.env` |
| **Falha silenciosa** | Se o cron falhar, só no log; ver secção abaixo «Verificação rápida» |

### Verificação rápida (operador)

```bash
grep 'Backup OK' /var/log/technician-backup.log | tail -1    # último sucesso
set -a && . /root/.backup-technician-app.env && set +a
aws s3 ls "s3://${S3_BUCKET}/${S3_PREFIX%/}/" --endpoint-url "$S3_ENDPOINT" | wc -l   # ≤5 pastas
```

Restore de prova trimestral: ver tabela em `RESTORE_LOG.md`.

## Alertas de falha (webhook opcional)

Em `/root/.backup-technician-app.env` (opcional):

```bash
# Mesmo URL que OBSERVABILITY_ALERT_WEBHOOK_URL (n8n/Slack) quando definires o canal
BACKUP_ALERT_WEBHOOK_URL=
```

Sem URL, só logs (comportamento actual).

### `/root/check-backup-freshness.sh` (cron `0 9 * * *`)

```bash
#!/bin/bash
set -euo pipefail
if [[ -f /root/.backup-technician-app.env ]]; then
  set -a
  # shellcheck disable=SC1091
  source /root/.backup-technician-app.env
  set +a
fi

WEBHOOK="${BACKUP_ALERT_WEBHOOK_URL:-}"
ALERT=0
MSG=""

last_ok() {
  local file="$1"
  local pattern="$2"
  grep -E "$pattern" "$file" 2>/dev/null | tail -1 || true
}

TECH=$(last_ok /var/log/technician-backup.log 'Backup OK')
TWENTY=$(last_ok /var/log/twenty-backup.log ' OK ')
if [[ -n "$TECH" ]]; then
  TECH_TS=$(echo "$TECH" | grep -oE '[0-9]{8}-[0-9]{4}' | tail -1 || true)
  if [[ -n "$TECH_TS" ]]; then
    TECH_EPOCH=$(date -d "${TECH_TS:0:8} ${TECH_TS:9:2}:${TECH_TS:11:2}" +%s 2>/dev/null || echo 0)
    NOW=$(date +%s)
    if (( NOW - TECH_EPOCH > 26 * 3600 )); then
      ALERT=1
      MSG="${MSG} backup app antigo; "
    fi
  fi
else
  ALERT=1
  MSG="${MSG} sem Backup OK no log app; "
fi

if [[ -z "$TWENTY" ]]; then
  ALERT=1
  MSG="${MSG} sem backup Twenty no log; "
fi

USED=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
if [[ "$USED" -ge 85 ]]; then
  ALERT=1
  MSG="${MSG} disco ${USED}%; "
fi

if [[ "$ALERT" -eq 1 ]]; then
  echo "ALERTA backup: $MSG" >&2
  if [[ -n "$WEBHOOK" ]]; then
    curl -sf -X POST -H 'Content-Type: application/json' \
      -d "{\"source\":\"backup-freshness\",\"message\":\"${MSG}\",\"host\":\"$(hostname)\",\"timestamp\":\"$(date -Is)\"}" \
      --max-time 15 "$WEBHOOK" || true
  fi
  exit 1
fi
echo "backup freshness OK"
```

```bash
chmod 700 /root/check-backup-freshness.sh
(crontab -l 2>/dev/null | grep -v check-backup-freshness.sh; echo '0 9 * * * /root/check-backup-freshness.sh >> /var/log/backup-freshness.log 2>&1') | crontab -
```

Workflow n8n: ver [PRODUCTION_ENV.md](./PRODUCTION_ENV.md) (secção alertas).

## Script `/root/backup-technician-app.sh`

```bash
#!/bin/bash
set -euo pipefail

backup_alert() {
  local stage="$1"
  if [[ -z "${BACKUP_ALERT_WEBHOOK_URL:-}" ]]; then return 0; fi
  curl -sf -X POST -H 'Content-Type: application/json' \
    -d "{\"source\":\"technician-backup\",\"stage\":\"${stage}\",\"host\":\"$(hostname)\",\"timestamp\":\"$(date -Is)\"}" \
    --max-time 15 "${BACKUP_ALERT_WEBHOOK_URL}" || true
}
trap 'backup_alert failed' ERR

STAMP=$(date +%Y%m%d-%H%M)
DEST=/root/backups/technician-app
mkdir -p "$DEST"

if [[ -f /root/.backup-technician-app.env ]]; then
  set -a
  # shellcheck disable=SC1091
  source /root/.backup-technician-app.env
  set +a
fi

S3_SNAPSHOT_KEEP="${S3_SNAPSHOT_KEEP:-5}"

docker exec technician-measurements-db pg_dump -U measurements measurements \
  | gzip -9 > "$DEST/measurements-$STAMP.sql.gz"

APP_DATA_VOL=$(docker inspect technician-app --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')
if [[ -z "${APP_DATA_VOL}" ]]; then
  echo "ERRO: volume /app/data do technician-app não encontrado." >&2
  exit 1
fi

docker run --rm \
  -v "${APP_DATA_VOL}:/data:ro" \
  -v "$DEST":/backup \
  alpine tar -czf "/backup/app-data-$STAMP.tar.gz" -C /data .

# Retenção local: 14 dias
find "$DEST" -type f -mtime +14 -delete

USED=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
if [[ "$USED" -ge 85 ]]; then
  echo "ALERTA: disco da VPS acima de 85% ($USED%)" >&2
fi

# S3 opcional (se env completo)
if [[ -n "${S3_BUCKET:-}" && -n "${S3_ENDPOINT:-}" && -n "${AWS_ACCESS_KEY_ID:-}" && -n "${AWS_SECRET_ACCESS_KEY:-}" ]]; then
  PREFIX="${S3_PREFIX:-backups/technician-app/snapshots}"
  S3_BASE="s3://${S3_BUCKET}/${PREFIX%/}/${STAMP}"

  aws s3 cp "$DEST/measurements-$STAMP.sql.gz" "${S3_BASE}/measurements.sql.gz" --endpoint-url "$S3_ENDPOINT"
  aws s3 cp "$DEST/app-data-$STAMP.tar.gz" "${S3_BASE}/app-data.tar.gz" --endpoint-url "$S3_ENDPOINT"

  mapfile -t SNAPSHOT_DIRS < <(
    aws s3 ls "s3://${S3_BUCKET}/${PREFIX%/}/" --endpoint-url "$S3_ENDPOINT" \
      | awk '{print $2}' | sed 's:/$::' | sort
  )
  COUNT=${#SNAPSHOT_DIRS[@]}
  if (( COUNT > S3_SNAPSHOT_KEEP )); then
    DELETE_N=$((COUNT - S3_SNAPSHOT_KEEP))
    for ((i = 0; i < DELETE_N; i++)); do
      OLD="${SNAPSHOT_DIRS[$i]}"
      echo "S3: apagar snapshot antigo ${OLD}"
      aws s3 rm "s3://${S3_BUCKET}/${PREFIX%/}/${OLD}/" --recursive --endpoint-url "$S3_ENDPOINT"
    done
  fi
  echo "S3: snapshot ${STAMP} enviado (mantidos ${S3_SNAPSHOT_KEEP} no prefixo ${PREFIX})."
else
  echo "S3: ignorado (defina /root/.backup-technician-app.env para activar)."
fi

echo "Backup OK ${STAMP}"
```

```bash
chmod 700 /root/backup-technician-app.sh
(crontab -l 2>/dev/null | grep -v backup-technician-app.sh; echo "15 3 * * * /root/backup-technician-app.sh >> /var/log/technician-backup.log 2>&1") | crontab -
touch /var/log/technician-backup.log
chmod 640 /var/log/technician-backup.log
```

Garantir `MEASUREMENTS_DB_PASSWORD` em `.env.local` antes de `docker compose up`.

## Registo de restore (trimestral)

Manter **no servidor** (não commitar dumps), ficheiro `/root/backups/RESTORE_LOG.md`:

```markdown
| Data       | Operador | Origem do backup      | Medições OK | App-data OK | Notas |
|------------|----------|-------------------------|-------------|-------------|-------|
| YYYY-MM-DD | nome     | measurements-....sql.gz | sim         | sim         |       |
```

**Procedimento de prova (≈30 min):** extrair um par do S3 ou de `/root/backups/technician-app/`; `gunzip -c measurements-*.sql.gz` para BD de teste ou validar tarball com `tar tzf`. Documentar linha na tabela.

## Histórico Git com PII (D-32)

Repo privado: aceitar risco ou correr `git filter-repo` offline com a equipa. **Não** commitar `docs/LINHA_DO_TEMPO_ATUALIZACOES.md` (já no `.gitignore`).