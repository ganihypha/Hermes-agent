# 🪶 Hermes Agent × Cloudflare — `my-hermes-agnt`

> "God Mode" edge AI agent platform — personal AI yang **mengingat, belajar, dan bertindak**,
> jalan murah di edge Cloudflare, cukup dari HP lewat browser. **BYOK · HITL · D-1 Truth-Lock.**

## Project Overview
- **Name**: Hermes Agent (code name `webapp` → Cloudflare project `my-hermes-agnt`)
- **Owner**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
- **Goal**: Upgrade "Hermes Chat" (proxy Groq) → agent edge ber-memori + ber-tools, 100% deploy-able ke Cloudflare Pages.
- **Doctrine**: MASTER-ARCHITECT-PROMPT v5.0+v7.0+v8.0 · D-1 Truth-Lock (brutal honest, no fabrication).

## ✅ Completed Features
- **Multi-provider LLM proxy** (OpenAI-compatible): Groq (default, cepat) + Workers AI (`@cf/*`, gratis fallback). SSE streaming. (`src/lib/llm.ts`)
- **Persistent memory**: KV sebagai source-of-truth + Vectorize semantic recall (best-effort, degradasi anggun). (`src/lib/memory.ts`)
- **Web tool**: crawl + summarize URL (self-healing: Browser Run REST → Puppeteer → fetch). Hormati robots/ToS, no bypass. (`src/lib/crawl.ts`)
- **Hermes operator system prompt** (HITL, no-slop, privasi Gyss) dibangun dengan pola Claude Fable 5. (`src/lib/prompt.ts`)
- **Auth gate**: Bearer `PROXY_TOKEN` untuk semua `/v1/*` dan `/api/*`. (`src/lib/auth.ts`)
- **Optional Supabase archive** (F10, PostgREST, degradasi anggun). (`src/lib/supabase.ts`)
- **UI** tema `hermes-official`: `/chat` + `/memory` (Hono + JSX + Tailwind CDN + vanilla JS, PWA).
- **Verified lokal 2026-06-17**: `/api/health`, `/chat`, `/memory`, static assets (200), auth gate, KV CRUD — semua PASS.

## 🔌 Functional Entry URIs
| Method | Path | Auth | Fungsi |
|--------|------|------|--------|
| GET | `/` → `/chat` | – | Redirect ke chat |
| GET | `/chat` | – | UI chat |
| GET | `/memory` | – | UI memory |
| GET | `/api/health` | – | Status bindings/providers |
| GET | `/v1/models` | Bearer | Daftar model |
| POST | `/v1/chat/completions` | Bearer | Chat (SSE) + recall + system prompt |
| GET/POST | `/api/memory` | Bearer | List / simpan memory (KV) |
| DELETE | `/api/memory/:id` | Bearer | Hapus memory |
| POST | `/api/memory/recall` | Bearer | Semantic recall (topK) |
| POST | `/api/tools/crawl` | Bearer | Crawl + summarize URL |
| GET/POST | `/api/intel` | Bearer | Arsip Supabase opsional (F10) |

## 🧱 Data Architecture
- **Models**: `MemoryEntry { id, text, tags[], ts, user }`, `ChatMessage { role, content, ... }` (`src/types.ts`).
- **Storage**: Cloudflare **KV** (`HERMES_MEM`, source-of-truth memory v1), **Vectorize** (`HERMES_VEC`, semantic recall), **R2/D1** (CaptureKas niche, future), optional **Supabase** (relational archive).
- **Bindings**: `AI` (Workers AI), `HERMES_MEM` (KV), `HERMES_VEC` (Vectorize), `BROWSER` (Browser Rendering).
- **Secrets** (`wrangler pages secret put`): `PROXY_TOKEN`, `GROQ_API_KEY`, `CLOUDFLARE_ACCOUNT_ID`, `CF_BROWSER_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.

## 📚 Canonical Docs & Context
- `docs/00`→`11` — SSOT (v1.6), North Star, PRD, Architecture, Design/UI, Roadmap, External Integrations, Fullstack Hybrid, HF Runbook, Supabase, Hermes-Studio UI, Claude Fable 5 prompting.
- `context/capturekas/00`→`16` — doktrin CaptureKas (bundle **v0.2**). BARU v0.2: **14** Monetization (gated, post-Gate-C2, opt-in), **15** AaaS Agentic Layer (disciplined AI surfaces), **16** Hermes Integration Lab (CF×HF×Supabase×LangX×CrewAI×n8n×Hermes — OPTIONAL/EXTERNAL, never core).
- `skills/` — `sovereign-hermes-webui`, `sovereign-fable5-prompting` (prompt architect), `sovereign-capturekas-context` (paste-and-activate doctrine loader).

## 🚧 Not Yet Implemented
- Real Cloudflare bindings provisioning (KV/Vectorize id real, secrets) → butuh deploy ke akun CF.
- Tool-loop multi-step (crawl→summarize→save) terintegrasi penuh di UI.
- CaptureKas niche surfaces (caption/tag/cluster) — fase berikutnya.

## ▶️ User Guide (lokal / sandbox)
```bash
npm install
npm run build
pm2 start ecosystem.config.cjs   # wrangler pages dev dist --local (KV only locally)
curl http://localhost:3000/api/health
```
> Catatan lokal: binding `AI`/`Vectorize` butuh login CF (remote), jadi di sandbox app jalan dengan KV saja + degradasi anggun. Untuk dev lokal, `wrangler.jsonc` memakai `compatibility_date` yang didukung runtime lokal saat testing; config produksi memakai `2026-06-05` + semua binding.

## 🚀 Deployment
- **Platform**: Cloudflare Pages (project `my-hermes-agnt`).
- **Tech Stack**: Hono + JSX + Vite + Wrangler + Tailwind CDN + Workers AI/KV/Vectorize/Browser.
- **Status**: ✅ Build & curl-test PASS lokal · ⏳ Deploy CF Pages pending (BYOK token) · ⏳ GitHub push pending.
- **Last Updated**: 2026-06-17
