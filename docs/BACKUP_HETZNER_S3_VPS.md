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

## 4. Variável `7UWPPI4SNOGDOBDYVHY0EIY0UNL6PCXL`

Se isto não for o **Secret Key** do par S3 no painel Hetzner → Object Storage → **Access keys**, ignora-o para o `aws s3`. Usa apenas **Access Key** + **Secret Key** do mesmo cartão no painel.

## 5. Notas Hetzner

- Bucket em **nbg1** → endpoint `https://nbg1.your-objectstorage.com` (mesmo que a VPS esteja noutra região).
- Incidentes HEL/NBG no [status Hetzner](https://status.hetzner.com) podem afetar latência pontual; não invalidam as keys.