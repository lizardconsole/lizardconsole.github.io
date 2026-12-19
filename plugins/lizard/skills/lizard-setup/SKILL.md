---
name: lizard-setup
description: Deploy and configure Lizard Console with Docker, Docker Compose or Node: .env and docker-compose.yml, metadata (SQLite/Postgres), cache (Redis), storage and Delta Lake, DuckDB engine, LLM providers, single sign-on, backup, and startup errors.
---

# Lizard setup

Image `ghcr.io/lizardconsole/lizard:latest`, port `3111`, state in `/app/data`, health at `/api/health`. Configuration is environment variables only; connections and storages are added later in the UI. Exact settings are in [references/settings.md](references/settings.md); don't invent names.

## Rules

- `LIZARD_ENCRYPTION_KEY` is the only required setting: any random string, set once and never changed (a new key can't decrypt stored passwords). Never generate it inside a run command.
- AI is optional: everything but AI features works without `LIZARD_LLM_URL`.
- Path settings are URLs (`sqlite:///abs`, `sqlite://./rel`, `file:///abs`); credentials go in the URL's user and password, percent-encoded.
- Values are used exactly: an empty value or a stray space stops startup. Leave a setting out to get its default.
- Durations are milliseconds unless the name ends in `_SECONDS` or `_DAYS`.
- Several instances need the same key, Postgres metadata, Redis cache, and object storage for files.

## Minimal

```yaml
services:
  lizard:
    image: ghcr.io/lizardconsole/lizard:latest
    ports: ["3111:3111"]
    environment:
      LIZARD_ENCRYPTION_KEY: <a random string>
    volumes: ["lizard_data:/app/data"]
    restart: unless-stopped
volumes:
  lizard_data:
```

With `docker run`, keep the key in `.env` and pass `--env-file .env`. From source: put the key in `.env`, then `npm install && npm run dev`. The first visitor creates the admin, or set `LIZARD_ADMIN_PASSWORD`. In production add `LIZARD_COOKIE_SECURE=true`, HTTPS, and forwarded headers or `LIZARD_PUBLIC_URL`.

## Database users

A connection has read credentials and optional write ones; AI, chart and browse queries always use the read ones. Postgres and MySQL: a read-only user, plus a write user only if rows should be editable. **MongoDB needs separate users**: `read` role for reads, `readWrite` only for writes, because MongoDB can't enforce read-only queries any other way.

## Won't start

The error names the setting. Usually: missing key, an empty or spaced value, an invalid `LIZARD_LLM_URL` (no `model`, or no `provider` on a non-official host), `LIZARD_AUTH_MODE` contradicting `LIZARD_SSO_URL`, a DuckDB server URL without port or token, or an unknown name in `LIZARD_FEATURES`.
