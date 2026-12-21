# `06-n8n`

Stack **n8n** + **Postgres 16** cho workflow automation (Swarm trên Dokploy).

| Service   | Image                         | Port host (mặc định) |
|-----------|-------------------------------|----------------------|
| `postgres`| `postgres:16-alpine`          | (internal)           |
| `n8n`     | `docker.n8n.io/n8nio/n8n`     | `25678` → `5678`     |

## Chuẩn bị host (travis)

```bash
mkdir -p /home/travis/10-docker-data/06-n8n-postgres \
  /home/travis/10-docker-data/06-n8n-data
```

## Cấu hình

```bash
cd 06-n8n
cp .env.example .env
# Đổi POSTGRES_PASSWORD, N8N_ENCRYPTION_KEY (≥ 32 ký tự), port nếu cần
```

Trên `dokploy-network`, service `n8n` có alias **`n8n-<DEPLOY_ENV>`** (mặc định `n8n-dev`) — dùng làm origin tunnel, vd. `http://n8n-dev:5678`.

Khi truy cập qua HTTPS (tunnel / reverse proxy), cập nhật trong `.env`:

- `N8N_HOST` — hostname public (vd. `n8n.wmamedia.qzz.io`)
- `N8N_PROTOCOL=https`
- `WEBHOOK_URL=https://<host>/`
- `N8N_EDITOR_BASE_URL=https://<host>/` (tùy chọn, khớp editor URL)
- `N8N_SECURE_COOKIE=true`

Sync Dokploy: copy từ `.env` hoặc `.env.dokploy.generated` → `compose-saveEnvironment`, `createEnvFile: false` (Stack).

**Dokploy (chưa tạo):** project gợi ý **labs** hoặc project mới; GitHub `menincode/home-lab` @ `main`, path `./06-n8n/docker-compose.yml`, `composeType: stack`.

Volume host: `…/${N8N_FOLDER}-postgres`, `…/${N8N_FOLDER}-data` (mặc định `06-n8n-*`).