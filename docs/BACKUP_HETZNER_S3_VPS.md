# Backup VPS → Hetzner Object Storage (teste e upload)

**Não commitar credenciais.** Correr na VPS como `root`. Bucket exemplo: `estoresrainha`, endpoint `nbg1`.

## 1. Instalar AWS CLI (uma vez)

```bash
apt-get update && apt-get install -y awscli
```

## 2. Testar credenciais (escrever keys só no terminal da VPS)

```bash
export AWS_ACCESS_KEY_ID='COLOCAR_ACCESS_KEY_AQUI'
export AWS_SECRET_ACCESS_KEY='COLOCAR_SECRET_AQUI'
export AWS_DEFAULT_REGION='us-east-1'

aws s3 ls "s3://estoresrainha" --endpoint-url "https://nbg1.your-objectstorage.com"
```

- Lista objetos ou pasta vazia → **OK**
- `InvalidAccessKeyId` / `SignatureDoesNotMatch` → keys ou endpoint errados
- `NoSuchBucket` → nome do bucket errado

Upload de teste:

```bash
echo "backup-test $(date -Is)" > /tmp/s3-ping.txt
aws s3 cp /tmp/s3-ping.txt "s3://estoresrainha/backups/technician-app/_ping.txt" \
  --endpoint-url "https://nbg1.your-objectstorage.com"
aws s3 ls "s3://estoresrainha/backups/technician-app/" \
  --endpoint-url "https://nbg1.your-objectstorage.com"
```

## 3. Dump app (medições + /app/data) e enviar

```bash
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

aws s3 cp "$DEST/measurements-$STAMP.sql.gz" \
  "s3://estoresrainha/backups/technician-app/measurements-$STAMP.sql.gz" \
  --endpoint-url "https://nbg1.your-objectstorage.com"

aws s3 cp "$DEST/app-data-$STAMP.tar.gz" \
  "s3://estoresrainha/backups/technician-app/app-data-$STAMP.tar.gz" \
  --endpoint-url "https://nbg1.your-objectstorage.com"
```

**Retenção:** o script oficial em [SERVER_BACKUPS.md](./SERVER_BACKUPS.md) envia cada corrida para `…/snapshots/<STAMP>/` e **mantém só 5 snapshots** no S3 (apaga os mais antigos). Na VPS ficam ~14 dias em `/root/backups/technician-app/`.

**Credenciais:** na VPS de produção podes gerar `/root/.backup-technician-app.env` a partir das variáveis `STORAGE_S3_*` do `twenty-server-1` (opção B em SERVER_BACKUPS) — não é preciso duplicar keys no `.env.local` da app.

## 4. Notas Hetzner

- Bucket em **nbg1** → endpoint `https://nbg1.your-objectstorage.com` (mesmo que a VPS esteja noutra região).
- Incidentes HEL/NBG no [status Hetzner](https://status.hetzner.com) podem afetar latência pontual; não invalidam as keys.