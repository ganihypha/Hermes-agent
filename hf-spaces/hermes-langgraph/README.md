---
title: Hermes LangGraph State Machine
emoji: 🕸️
colorFrom: indigo
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# Hermes — LangGraph Self-Healing State Machine (L6 external)

A LangGraph state machine wrapping the LLM/tool work with a **bounded self-healing
retry loop** (conditional edges, `retry ≤ MAX_RETRY`). Self-healing = retry on
rate-limit/timeout/provider-down, then **give up honestly** — NOT an infinite
bypass of any protection (D-1 Truth-Lock, skill `sovereign-langgraph-statemachine`).

## Endpoints
- `GET  /health` → `{ ok, engine: "langgraph" }`
- `POST /run`    → `{ task, context?, max_retry? }` → `{ ok, result, retries, trace_id }`
  - Header: `Authorization: Bearer <PROXY_TOKEN>`

## Secrets
`GROQ_API_KEY`, `PROXY_TOKEN` (+ optional `CLOUDFLARE_ACCOUNT_ID`, `CF_BROWSER_TOKEN`).

Deploy via `sovereign-hf-spaces-deploy`. HF free sleeps ~48h idle.
