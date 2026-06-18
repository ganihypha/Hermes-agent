---
title: Hermes LangChain Tools
emoji: 🔗
colorFrom: indigo
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# Hermes — LangChain Tools Gateway (L6 external)

Base LLM client (ChatGroq, blazing-fast) + custom tools (`cf_crawl`, `recall_memory`,
`http_fetch`) exposed as a FastAPI REST gateway, callable from the Cloudflare Worker edge.

This is the **"glue"** layer (dok 06 §4, skill `sovereign-langchain-tools`): it binds the
Groq LLM to tools that CrewAI / LangGraph reuse. It is **not** the orchestrator.

## Endpoints
- `GET  /health` → `{ ok, engine: "langchain" }`
- `POST /run`    → `{ task, context? }` → tool-augmented single-LLM answer
  - Header: `Authorization: Bearer <PROXY_TOKEN>`

## Secrets (HF Space → Settings → Variables and secrets)
| Key | Role |
|-----|------|
| `GROQ_API_KEY` | LLM client (server-side only) |
| `PROXY_TOKEN`  | shared gate Worker ↔ Space (must match Worker secret) |
| `CLOUDFLARE_ACCOUNT_ID` | (optional) for `cf_crawl` tool |
| `CF_BROWSER_TOKEN` | (optional) for `cf_crawl` tool |

Deploy via skill `sovereign-hf-spaces-deploy`. Truth-Lock: HF free tier sleeps ~48h idle.
