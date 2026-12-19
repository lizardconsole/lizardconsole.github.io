# Deploying Lizard

The image is `ghcr.io/lizardconsole/lizard:latest` for `linux/amd64` and `linux/arm64`. It listens on `3111`, keeps state in `/app/data` (declared as a volume), and answers health checks on `/api/health`.

## Docker

Write the key to `.env` once, then start from that file so every restart reuses it:

```sh
echo "LIZARD_ENCRYPTION_KEY=<a random string>" > .env
docker run -d --name lizard \
  -p 3111:3111 \
  --env-file .env \
  -v lizard_data:/app/data \
  ghcr.io/lizardconsole/lizard:latest
```

Add `LIZARD_LLM_URL=…` to `.env` to turn on AI.

## Docker Compose, single instance

Settings can sit directly under `environment:`; no `.env` is needed. Replace the key with a random string before the first start, then keep it.

```yaml
services:
  lizard:
    image: ghcr.io/lizardconsole/lizard:latest
    ports:
      - "3111:3111"
    environment:
      LIZARD_ENCRYPTION_KEY: <a random string>
    volumes:
      - lizard_data:/app/data
    restart: unless-stopped

volumes:
  lizard_data:
```

## Docker Compose, ready to scale out

Postgres holds metadata so replicas share it, Redis shares cache and events, and DuckDB spills large joins to disk. The metadata password must match in both places.

```yaml
services:
  lizard:
    image: ghcr.io/lizardconsole/lizard:latest
    ports:
      - "3111:3111"
    environment:
      LIZARD_ENCRYPTION_KEY: <a random string>
      LIZARD_METADATA_URL: postgres://lizard:<password>@metadata:5432/lizard
      LIZARD_CACHE_URL: redis://cache:6379
      LIZARD_DUCKDB_URL: file:///app/data/duckdb
      LIZARD_COOKIE_SECURE: "true"
    volumes:
      - lizard_data:/app/data
    depends_on:
      metadata:
        condition: service_healthy
      cache:
        condition: service_started
    restart: unless-stopped

  metadata:
    image: postgres:18
    environment:
      POSTGRES_USER: lizard
      POSTGRES_PASSWORD: <password>
      POSTGRES_DB: lizard
    volumes:
      - metadata_data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U lizard -d lizard"]
      interval: 5s
      retries: 10
    restart: unless-stopped

  cache:
    image: redis:8
    restart: unless-stopped

volumes:
  lizard_data:
  metadata_data:
```

To run several replicas, point them all at the same `metadata` and `cache`, and keep uploaded files in S3, GCS or Azure (see storage.md) so every replica sees them.

## Node

From a checkout of the Lizard repository, put `LIZARD_ENCRYPTION_KEY=…` in `.env` at the project root (Next.js loads it automatically), then:

```sh
npm install
npm run dev
```

## Bootstrapping an admin

By default the first visitor to `/setup` creates the admin. For unattended installs set `LIZARD_ADMIN_PASSWORD` (and optionally `LIZARD_ADMIN_EMAIL`, lowercase, default `admin@lizard.local`). While it is set, that account is created or reset on every start, so changes to it made in the UI don't stick. Remove it once you no longer need it.

## Production checklist

- Persist `/app/data`, or move metadata to Postgres and uploads to object storage.
- Serve over HTTPS and set `LIZARD_COOKIE_SECURE=true`.
- Behind a proxy, forward `X-Forwarded-Proto` and `X-Forwarded-Host`, or set `LIZARD_PUBLIC_URL`. SSO redirect URIs depend on it.
- Keep `LIZARD_ENCRYPTION_KEY` in a secret store, never in the image.
- Give each target database least-privilege users (see databases.md).
