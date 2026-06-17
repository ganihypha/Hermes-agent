# 🏗️ 03 — ARCHITECTURE

> Canonical · turunan dari `00-SSOT` & `02-PRD` · v1.3 · 2026-06-16
> v1.3: frontend layer ditegaskan mengikuti **Hermes-Studio** (UI North Star) — detail di `04-DESIGN-UI v2.0` + `10-HERMES-STUDIO-UI-REFERENCE`.
> v1.2: tambah lapisan **Supabase** (arsip relasional opsional) — detail di `09-SUPABASE-INTEGRATION`.

---

## 1. High-level diagram

```
                         ┌──────────────────────────────┐
        HP / Browser ───►│  Cloudflare Pages (Hono app)  │
        (PROXY_TOKEN)    │  - /chat  /memory  UI         │
                         │  - /v1/* OpenAI-compat proxy  │
                         │  - /api/* tools & memory       │
                         └───────────────┬───────────────┘
                                         │ (server-side, keys as secrets)
            ┌────────────────────────────┼─────────────────────────────┐
            ▼                            ▼                              ▼
   ┌─────────────────┐        ┌────────────────────┐         ┌───────────────────┐
   │  LLM PROVIDERS  │        │   AGENT MEMORY     │         │   WEB TOOLS        │
   │  - Groq (fast)  │        │  - KV (raw facts)  │         │  - Browser         │
   │  - Workers AI   │        │  - Vectorize       │         │    Rendering       │
   │    (free LLM +  │◄──────►│    (semantic)      │◄───────►│  - Workers AI      │
   │    embeddings)  │ embed  │  - (opt) Agent Mem │ summarize│    summarize HTML │
   └─────────────────┘        └────────────────────┘         └───────────────────┘
                                         │ (opsional, server-side fetch / PostgREST)
                                         ▼
                              ┌────────────────────────┐
                              │  SUPABASE (opsional)   │  service_role = Worker secret
                              │  PostgreSQL + Realtime │  chat_log · target_intel · audit
                              │  arsip relasional      │  (degradasi anggun bila mati)
                              └────────────────────────┘
```

Semua kotak = **Cloudflare-native** (kecuali Groq = REST eksternal). Tidak ada server
long-running, tidak ada filesystem runtime. 100% deploy-able ke CF Pages.

> **Lapisan arsip opsional (v1.2)**: untuk data **relasional/persisten lintas device**
> (riwayat chat, hasil intel/crawl, audit, multi-user), Worker bisa menulis ke **Supabase**
> (PostgreSQL) via PostgREST `fetch` server-side. Ini **opsional + degradasi anggun**: kalau
> Supabase mati, chat + KV memori tetap jalan. Detail penuh: `09-SUPABASE-INTEGRATION.md`.
>
> ```
>   [Worker EDGE] ──(service_role = secret, server-side fetch)──► [Supabase Postgres]
>                                                                  chat_log · target_intel · audit
> ```

## 2. Tech stack

| Layer | Pilihan | Alasan |
|-------|---------|--------|
| Runtime | Cloudflare Pages + Workers (edge) | Gratis, global, serverless |
| Web framework | **Hono** + JSX renderer | Ringan, native CF Workers |
| Build | Vite (`@hono/vite-build`) | Sudah ter-scaffold |
| Frontend | HTML + Tailwind (CDN) + vanilla JS | Zero build untuk UI, mobile-first. **Bahasa visual & IA = Hermes-Studio** (tema `hermes-official`, komponen chat/memory) di-port ke edge-ringan — lihat dok 04 v2.0 + dok 10. **BUKAN** React/TanStack (HS pakai itu; kita tidak) |
| LLM (default) | **Groq** `llama-3.3-70b-versatile` (OpenAI-compat) | Cepat, free tier, sesuai live |
| LLM (fallback/free) | **Workers AI** `@cf/meta/llama-3.x` | Gratis di edge, no key bocor |
| Embeddings | Workers AI `@cf/baai/bge-*` | Untuk Vectorize recall |
| Memory (raw) | **Workers KV** | Key-value fakta/ingatan (sumber kebenaran memori v1) |
| Memory (semantic) | **Vectorize** | topK recall relevan |
| Arsip relasional (opsional) | **Supabase** (PostgreSQL + PostgREST) | Riwayat chat persisten, hasil intel (JSONB), audit, multi-user/RLS, realtime. Akses dari edge via `fetch` (service_role = secret). Lihat dok 09 |
| Web tool (default) | **Browser Run REST `/crawl`** | `…/browser-rendering/crawl` → markdown bersih via AI internal CF; tanpa nulis Puppeteer (hemat CPU edge) |
| Web tool (fallback) | **Browser Rendering binding (Puppeteer)** | Halaman JS berat / butuh interaksi (`@cloudflare/puppeteer`) |
| Skill storage (backlog) | **Cloudflare Artifacts** (Git-for-Agents, beta) | Simpan/versi skill dinamis agent — backlog, bukan v1 |
| Secrets | `wrangler pages secret put` / `.dev.vars` | BYOK aman |

## 3. Bindings (wrangler.jsonc)

```jsonc
{
  "name": "my-hermes-agnt",
  "compatibility_date": "2026-06-05",
  "compatibility_flags": ["nodejs_compat"],
  "pages_build_output_dir": "./dist",

  "ai": { "binding": "AI" },                      // Workers AI (LLM + embeddings)
  "kv_namespaces": [
    { "binding": "HERMES_MEM", "id": "<kv-id>" }  // raw memory
  ],
  "vectorize": [
    { "binding": "HERMES_VEC", "index_name": "hermes-memory-index" } // semantic
  ],
  "browser": { "binding": "BROWSER" }             // Browser Rendering (tool)
}
```
Secrets (bukan di wrangler.jsonc): `PROXY_TOKEN`, `GROQ_API_KEY`,
`CLOUDFLARE_ACCOUNT_ID` + `CF_BROWSER_TOKEN` (untuk Browser Run REST `/crawl`).
Opsional (arsip Supabase): `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (service_role — server-side
saja, **tidak pernah** ke browser). Supabase **tidak** butuh binding wrangler — diakses via
REST `fetch`, jadi cukup secret. Detail: `09-SUPABASE-INTEGRATION §9`.

## 4. Request flows

### 4.1 Chat completion (stream)
```
Browser POST /v1/chat/completions  (Bearer PROXY_TOKEN, {messages, model, stream})
  → Worker verifies token
  → [optional] semantic recall: embed last user msg → Vectorize query topK
       → prepend relevant memories as system context
  → route by model: groq* → Groq REST | @cf/* → Workers AI
  → stream SSE back to browser
```

### 4.2 Memory write
```
POST /api/memory  {text, tags}
  → KV.put(uuid, json)
  → embed(text) via Workers AI bge
  → Vectorize.insert([{id, values, metadata:{text,tags}}])
```

### 4.3 Web tool (crawl + summarize)
```
POST /api/tools/crawl  {url, question?}
  → DEFAULT: POST …/accounts/{ACCOUNT_ID}/browser-rendering/crawl
            {url, format:"markdown"}  (Authorization: Bearer CF_BROWSER_TOKEN)
            → markdown bersih (AI internal CF strip nav/ads)
  → FALLBACK (markdown kosong / JS berat): BROWSER binding (Puppeteer) render → text
  → Workers AI llama summarize (answer question, ringkas)
  → return {summary, sourceUrl, raw?}  (+ offer to save to memory = HITL)
```

### 4.4 Agent tool-loop dengan self-healing (F7)
```
user msg → LLM with tool schema [recall_memory, crawl_web, save_memory]
  → if tool_call: execute server-side
       → on tool error/blocked: RETRY terbatas (max 2-3, pola LangGraph state machine):
            coba fallback (REST→Puppeteer), lalu menyerah JUJUR ("tidak bisa akses X")
       → on success: feed result back → LLM final answer
  → HITL: aksi berisiko (save / external / kirim) WAJIB konfirmasi user (no YOLO)
```
> Catatan: "self-healing loop" di file referensi V3/V4 (LangGraph + CrewAI) = pola bagus,
> tapi di edge kita implement **versi ringan & terbatas** (retry counter, bukan swarm
> multi-Worker global). Swarm penuh = jalur eksternal HF Spaces (lihat `06-EXTERNAL`).

## 5. Data model

**KV entry** (`HERMES_MEM`):
```json
{ "id":"uuid", "text":"fakta...", "tags":["brand"], "ts": 1699999999, "user":"reza" }
```
**Vectorize record** (`HERMES_VEC`): `id` (= KV id), `values` (bge vector ~1024d),
`metadata`: `{ text, tags, ts }`.

**Supabase (opsional)** — tabel relasional (skema penuh di dok 09 §3):
- `target_intel` — hasil crawl/riset agent: `{ id, created_at, user_id, source_url, extracted_data(jsonb), raw_text_fallback }`
- `chat_log` — riwayat chat lintas device: `{ id, created_at, user_id, session_id, role, content, model }`
- `audit` — jejak aksi HITL: `{ id, created_at, user_id, action, payload(jsonb), approved_by }`
- `memory` (opsional) — mirror KV untuk query SQL: `{ id(=KV id), user_id, text, tags[] }`

## 6. Security model

1. Semua `/v1/*` & `/api/*` butuh `Authorization: Bearer <PROXY_TOKEN>`.
2. Provider keys (Groq) **hanya** di server (secret). Frontend tidak pernah lihat.
3. CORS: `/v1/*` & `/api/*` dibatasi origin sendiri (atau `*` hanya untuk dev).
4. Browser Rendering hanya untuk URL yang user beri; hormati robots/ToS.
5. Tidak ada captcha-bypass / fingerprint-spoofing ilegal (D-1 Truth-Lock).
6. **Supabase**: `service_role` key **hanya** di Worker secret (lewati RLS) — tidak pernah ke
   browser. Akses browser langsung (jika kelak ada) → `anon` key + **Row Level Security** ketat.
7. Vault `SECRETS.local.md` gitignored; rotasi key sebelum publik.

## 7. Deployment

- **Lokal**: `npm run build` → `pm2 start ecosystem.config.cjs` (wrangler pages dev :3000).
- **Prod**: skill **`cf-byok-deploy`** → `wrangler pages deploy dist --project-name my-hermes-agnt`.
- **DB/bindings**: buat KV (`wrangler kv namespace create HERMES_MEM`) & Vectorize
  (`wrangler vectorize create hermes-memory-index --dimensions=1024 --metric=cosine`)
  sebelum deploy fitur F4/F5.
- **Secrets prod**: `wrangler pages secret put PROXY_TOKEN` & `GROQ_API_KEY`.
- **Supabase (opsional)**: buat project di supabase.com → jalankan SQL dok 09 §3 → set
  `wrangler pages secret put SUPABASE_URL` & `SUPABASE_SERVICE_KEY`. Lihat skill
  `sovereign-supabase-vault` untuk langkah "push ke Supabase" lengkap.

## 8. Eksternal (di luar CF — lihat `06-EXTERNAL-INTEGRATIONS.md`)

Jika kelak butuh Python Hermes-3 / CrewAI / LangGraph / n8n: host di **HF Spaces (Docker)**
atau VM, expose REST, lalu Worker memanggilnya sebagai tool (1 binding fetch). **Tidak**
dijadikan dependency CF Pages — agent edge tetap berfungsi penuh tanpa eksternal. Detail
arsitektur eksternal (Dockerfile, keep-alive cron, batas free tier) ada di dok 06.

---
*Konsisten dengan PRD §5. Update bila binding/flow berubah.*
