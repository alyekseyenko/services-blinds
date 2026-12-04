# Backups no servidor (VPS)

Executar **apenas no servidor** (`/opt/demo-fieldops`). Não commitar dumps.

Ponto de restauro completo (app + medições + Twenty DB): [FULL_RESTORE_POINT.md](./FULL_RESTORE_POINT.md).

## O que fazer backup

| Dado | Como |
|------|------|
| Medições (Postgres) | `docker exec technician-measurements-db pg_dump -U measurements measurements` |
| Dados da app (outbox, cache) | volume montado em `/app/data` (nome efectivo tipo `demo-fieldops_technician-app-data`) → tar |
| Twenty CRM | já documentado em [DEPLOY_HETZNER.md](./DEPLOY_HETZNER.md) (`twenty-db`) |

## Cron diário (exemplo 03:15)

Criar `/root/backup-technician-app.sh`:

```bash
#!/bin/bash
set -euo pipefail
STAMP=$(date +%Y%m%d-%H%M)
DEST=/root/backups/technician-app
mkdir -p "$DEST"

docker exec technician-measurements-db pg_dump -U measurements measurements \
  | gzip -9 > "$DEST/measurements-$STAMP.sql.gz"

APP_DATA_VOL=$(docker inspect technician-app --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')
docker run --rm \
  -v "${APP_DATA_VOL}:/data:ro" \
  -v "$DEST":/backup \
  alpine tar -czf "/backup/app-data-$STAMP.tar.gz" -C /data .

find "$DEST" -type f -mtime +14 -delete

USED=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
if [ "$USED" -ge 85 ]; then
  echo "ALERTA: disco da VPS acima de 85% ($USED%)" >&2
fi
```

```bash
chmod 700 /root/backup-technician-app.sh
(crontab -l 2>/dev/null; echo "15 3 * * * /root/backup-technician-app.sh >> /var/log/technician-backup.log 2>&1") | crontab -
```

Garantir `MEASUREMENTS_DB_PASSWORD` em `.env.local` antes de `docker compose up`.

## Registo de restore (trimestral)

Manter **no servidor** (não commitar dumps), ficheiro `/root/backups/RESTORE_LOG.md`:

```markdown
| Data       | Operador | Origem do backup      | Medições OK | App-data OK | Notas |
|------------|----------|-------------------------|-------------|-------------|-------|
| YYYY-MM-DD | nome     | measurements-....sql.gz | sim         | sim         |       |
```

**Procedimento de prova (≈30 min):** em staging ou contentor temporário, `gunzip -c measurements-*.sql.gz | docker exec -i technician-measurements-db psql …` numa DB de teste; extrair um `app-data-*.tar.gz` para pasta vazia e confirmar `outbox_events.json` legível. Apagar artefactos de teste. Documentar linha na tabela.

## Histórico Git com PII (D-32)

Repo privado: aceitar risco ou correr `git filter-repo` offline com a equipa. **Não** commitar `docs/LINHA_DO_TEMPO_ATUALIZACOES.md` (já no `.gitignore`).
