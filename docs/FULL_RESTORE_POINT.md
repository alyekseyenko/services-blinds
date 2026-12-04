# Ponto de restauro completo (VPS + Twenty CRM)

Backup de referência criado em **2026-12-04** antes de mudanças de fiabilidade/segurança. **Não commitar dumps nem `.env.local`.**

## Onde está o backup

| Local | Caminho |
|-------|---------|
| **VPS** | `/root/backups/full-restore-20261204-125323/` |
| **Hetzner Object Storage** | `s3://estoresrainha/backups/full-restore/20261204-125323/` (endpoint `https://nbg1.your-objectstorage.com`) |

## Conteúdo

| Ficheiro | O quê |
|----------|--------|
| `measurements.sql.gz` | Postgres das medições (`technician-measurements-db`) |
| `app-data.tar.gz` | Volume `/app/data` (outbox, logs, cache GPS, ledger de fotos) |
| `twenty-crm.sql.gz` | Postgres do Twenty CRM (`twenty-db-1`) |
| `app-tecnicos.env.local` | Cópia do `.env.local` da VPS (**segredos** — tratar como credencial) |
| `manifest.txt` | Estado dos contentores no momento do backup |

**Anexos do Twenty** (ficheiros em campos FILES) continuam no bucket `estoresrainha`; este backup não copia o bucket inteiro — só o prefixo `backups/full-restore/…`. Depois de restaurar a base Twenty, os objectos S3 existentes mantêm-se ligados desde que o bucket e as keys de storage no `.env` do Twenty não mudem.

**Código da app:** o repositório Git (`/root/app-tecnicos` ou o teu PC). Este snapshot é **dados + env**, não imagem Docker.

### Volume correto da app

O contentor `technician-app` monta o volume com nome Compose **`app-tecnicos_technician-app-data`**, não o volume órfão `technician-app-data` (vazio). Sempre resolver com:

```bash
APP_DATA_VOL=$(docker inspect technician-app --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')
```

## Descarregar do S3 (na VPS)

Credenciais S3: painel Hetzner Object Storage ou variáveis `STORAGE_S3_*` no contentor `twenty-server-1` (apenas no servidor).

```bash
STAMP=20261204-125323
DEST=/root/backups/full-restore-$STAMP
mkdir -p "$DEST"
ENDPOINT="https://nbg1.your-objectstorage.com"
PREFIX="s3://estoresrainha/backups/full-restore/$STAMP"

aws s3 sync "$PREFIX" "$DEST" --endpoint-url "$ENDPOINT"
ls -lh "$DEST"
```

## Restauro (ordem sugerida)

Parar escritas antes de importar (janela de manutenção).

1. **Parar serviços que escrevem**

```bash
cd /root/app-tecnicos
docker compose stop technician-app
# Twenty: parar API/worker se fores repor a DB
docker stop twenty-server-1 twenty-worker-1 2>/dev/null || true
```

2. **Medições (Postgres)**

```bash
gunzip -c "$DEST/measurements.sql.gz" | docker exec -i technician-measurements-db \
  psql -U measurements -d measurements
```

(Se precisares de repor do zero: `dropdb`/`createdb` dentro do contentor — só em emergência.)

3. **Dados da app (`/app/data`)**

```bash
APP_DATA_VOL=$(docker inspect technician-app --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')
docker run --rm -v "${APP_DATA_VOL}:/data" -v "$DEST":/backup alpine \
  sh -c 'rm -rf /data/* && tar -xzf /backup/app-data.tar.gz -C /data'
```

4. **Twenty CRM (Postgres)**

```bash
gunzip -c "$DEST/twenty-crm.sql.gz" | docker exec -i twenty-db-1 psql -U postgres -d twenty
```

Confirma o nome da base (`twenty` vs `default`) no teu `docker-compose` do Twenty se o import falhar.

5. **Variáveis de ambiente da app**

```bash
cp "$DEST/app-tecnicos.env.local" /root/app-tecnicos/.env.local
chmod 600 /root/app-tecnicos/.env.local
```

6. **Relevar**

```bash
cd /root/app-tecnicos
docker compose up -d --build
docker start twenty-server-1 twenty-worker-1 2>/dev/null || true
```

7. **Verificação**

- `docker ps` — contentores healthy  
- App: login, uma ficha de medições, fila/outbox em SRE se aplicável  
- Twenty: oportunidades, anexos num registo antigo  

## Segurança

- `app-tecnicos.env.local` no S3 contém **segredos**. Preferir: manter só cópia em `/root/backups/…` com `chmod 600` e **apagar** o objeto S3 depois de confirmares outra cópia segura (password manager / cofre).
- Roda **password root VPS**, **keys S3** e **segredos do `.env`** se foram expostos em chats ou logs.
- Não partilhar o prefixo S3 publicamente.

## Repetir backup antes de outro deploy

Ver [SERVER_BACKUPS.md](./SERVER_BACKUPS.md) e [BACKUP_HETZNER_S3_VPS.md](./BACKUP_HETZNER_S3_VPS.md). Usar sempre `APP_DATA_VOL` (inspeção) no `tar`.