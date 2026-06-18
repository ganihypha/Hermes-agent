---
title: Hermes n8n Automation
emoji: 🔗
colorFrom: indigo
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# Hermes External Automation — n8n

No-code workflow automation (webhooks, scheduler, 400+ integrations) for the
Hermes Agent edge platform. Runs as the official `n8nio/n8n` Docker image on HF
Spaces because n8n needs a long-running process + disk (impossible on CF edge).

## Wiring
- Worker → n8n: `POST https://<user>-hermes-n8n.hf.space/webhook/<path>`
  (the Worker route `/api/ext/n8n` forwards `{ path, payload }`).
- n8n → Worker: a "Respond/HTTP Request" node can call
  `POST https://my-hermes-agnt.pages.dev/api/ext/n8n-callback`
  with `Authorization: Bearer <PROXY_TOKEN>`.

## Required HF Space secrets (Settings → Variables and secrets)
```
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=<user>
N8N_BASIC_AUTH_PASSWORD=<strong-password>
N8N_HOST=<hf-user>-hermes-n8n.hf.space
WEBHOOK_URL=https://<hf-user>-hermes-n8n.hf.space/
N8N_ENCRYPTION_KEY=<random-32-char>
```

### Durable persistence (recommended — avoid data loss on rebuild)
```
DB_TYPE=postgresdb
DB_POSTGRESDB_HOST=<postgres-host>      # e.g. Supabase
DB_POSTGRESDB_DATABASE=<db>
DB_POSTGRESDB_USER=<user>
DB_POSTGRESDB_PASSWORD=<pass>
```

## Guardrails
- **Basic Auth must be ON** — never expose the n8n UI publicly without auth.
- The first webhook node should verify a shared secret (`Authorization` /
  `X-Proxy-Token`) before doing anything.
- Risky external actions (send WA, transactions) → HITL confirmation node.

> ⚠️ HF free tier sleeps after ~48h idle; the scheduler stops while asleep.
> Keep-alive cron + webhook triggers are a patch, not an SLA. For critical
> automation use a paid VPS / n8n Cloud.
