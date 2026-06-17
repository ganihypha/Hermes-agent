# 🧭 00 — SSOT CANONICAL (Single Source of Truth)

> **Project**: Hermes Agent × Cloudflare — "God Mode" Edge AI Agent Platform
> **Code name**: `webapp` → Cloudflare project `my-hermes-agnt`
> **Owner**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
> **Doctrine**: MASTER-ARCHITECT-PROMPT v5.0+v7.0+v8.0 · D-1 Truth-Lock
> **Status**: Canonical docs **v1.6** · **CaptureKas context bundle v0.2** · build VERIFIED lokal (curl OK), deploy pending
> **Last updated**: 2026-06-17 (v1.6 — recovery `webapp.zip` utuh + build & curl-test PASS lokal; tambah konteks CaptureKas v0.2: dok 14 Monetization (gated post-Gate-C2, opt-in), dok 15 AaaS Agentic Layer (disciplined AI surfaces, honest edge-native), dok 16 Hermes Integration Lab (CF×HF×Supabase×LangX×CrewAI×n8n×Hermes — OPTIONAL/EXTERNAL, never core); + skill `sovereign-capturekas-context` (paste-and-activate) + skill `sovereign-fable5-prompting` (Claude Fable 5 system-prompt))
> **Prev**: v1.5 — dok 11 Claude Fable 5 System-Prompting + skill `sovereign-fable5-prompting`; v1.4 — dok 10 Hermes-Studio UI Reference + skill `sovereign-hermes-webui`; v1.3 — dok 09 Supabase; v1.2 — dok 07/08

---

## 0. Apa itu dokumen ini

Ini adalah **SSOT (Single Source of Truth)** — satu pintu masuk ke semua dokumen
canonical project. Kalau ada konflik antar dokumen, **dokumen yang versinya lebih
baru + dirujuk di sini yang menang**. Semua dokumen lain harus konsisten dengan ini.

## 1. Peta dokumen canonical

| # | Dokumen | Fungsi | File |
|---|---------|--------|------|
| 00 | **SSOT Canonical** (ini) | Pintu masuk + aturan konsistensi | `docs/00-SSOT-CANONICAL.md` |
| 01 | **North Star** | Visi, misi, 1 metrik utama, prinsip | `docs/01-NORTH-STAR.md` |
| 02 | **PRD** (Product Requirements) | Apa yang dibangun, untuk siapa, scope | `docs/02-PRD.md` |
| 03 | **Architecture** | Bagaimana sistem dirakit (teknis) | `docs/03-ARCHITECTURE.md` |
| 04 | **Design / UI** | Tampilan, UX, design system | `docs/04-DESIGN-UI.md` |
| 05 | **Todo / Roadmap** | Urutan kerja, sprint, DoD | `docs/05-TODO-ROADMAP.md` |
| 06 | **External Integrations** | Jalur eksternal (HF Spaces, CrewAI, LangGraph, n8n via REST) | `docs/06-EXTERNAL-INTEGRATIONS.md` |
| 07 | **Fullstack Hybrid Architecture** | Peran CF vs HF vs Supabase, diagram penuh, kontrak REST, batas jujur | `docs/07-FULLSTACK-HYBRID-ARCHITECTURE.md` |
| 08 | **HF Spaces Deploy Runbook** | Dockerfile + FastAPI gateway + requirements per engine, keep-alive, wire-back | `docs/08-HF-SPACES-DEPLOY-RUNBOOK.md` |
| 09 | **Supabase Integration** | Vault/Data-Warehouse relasional+realtime: skema SQL, kontrak PostgREST, tulis dari edge & HF, RLS, batas jujur | `docs/09-SUPABASE-INTEGRATION.md` |
| 10 | **Hermes-Studio UI Reference** | **UI North Star**: token tema, IA navigasi, komponen chat, mobile/PWA — di-port dari `JPeetz/Hermes-Studio` ke edge-stack ringan; batas jujur (apa yang TIDAK dibangun) | `docs/10-HERMES-STUDIO-UI-REFERENCE.md` |
| 11 | **Claude Fable 5 System-Prompting** | **Referensi prompting**: bedah dua system prompt Anthropic (Claude Fable 5 chat + Design agent, ex-CL4R1T4S/ANTHROPIC), arsitektur prompt berlapis L0–L5, terjemahan pola → praktik system prompt Hermes Agent; ambil POLA bukan teks | `docs/11-CLAUDE-FABLE-5-SYSTEM-PROMPTING.md` |

Skill workflow terkait (di `skills/`, format `SKILL.md`):
- `sovereign-fullstack-hybrid` — decision-engine edge↔eksternal + langkah deploy gabungan CF+HF (turunan dok 07/08).
- `sovereign-supabase-vault` — **push/baca ke Supabase** (PostgREST dari edge + `supabase-py` dari HF), skema tabel, RLS, secret discipline (turunan dok 09).
- `sovereign-hermes-webui` — **build & jalankan web UI Hermes Agent** di CF Pages (Hono+JSX+Tailwind CDN): port tema `hermes-official`, IA `/chat`+`/memory`, komponen chat (composer, message-list markdown, approval-card HITL, research-card), mobile/PWA, batas jujur (no terminal/files/swarm di edge) (turunan dok 04 v2.0 + dok 10).
- `sovereign-fable5-prompting` — **tulis & perketat system prompt** agent ber-LLM (Hermes/proxy/sub-agent) memakai pola Claude Fable 5: arsitektur berlapis L0–L5, refusal/tone/format, kapan-search vs kapan-tool, HITL/zero-trust/no-key-leak, self-check rubric, disiplin no-slop — ambil pola bukan teks Anthropic (turunan dok 11).
- `sovereign-capturekas-context` — **"paste-and-activate" context skill** (v0.2): muat doktrin CaptureKas penuh (privasi Gyss, capture-not-generate, monetize-later gated, AaaS disciplined surfaces, lab eksternal fenced) ke dalam sesi agent sebelum kerja apapun yang menyentuh CaptureKas. Turunan `context/capturekas/00–16`.

Konteks pendukung (bukan canonical, tapi sumber kebenaran brand):
- `context/capturekas/` — doktrin SparkMind/CaptureKas (privasi Gyss, dll). **Bundle v0.2**:
  ✅ *Catatan v1.6*: ZIP utuh ter-recovery — 16 dokumen 00–13 (v0.1) ter-extract penuh,
  + 3 dokumen BARU v0.2: `14-…-MONETIZATION-STRATEGY` (gated post-Gate-C2, opt-in),
  `15-…-AGENTIC-LAYER` (AaaS = disciplined AI surfaces, honest edge-native),
  `16-…-HERMES-INTEGRATION-LAB` (CF×HF×Supabase×LangX×CrewAI×n8n×Hermes — OPTIONAL/EXTERNAL,
  never CaptureKas-core; data Gyss tidak pernah masuk lab).
- `BOOT.md` + `boot.sh` — sistem boot-loop minimal-prompting
- `agentic-team-skills/` — 12 role-skill C-Suite/squad (ter-extract penuh ✅)
- `SECRETS.local.md` — vault kredensial (GITIGNORED, jangan pernah push)

## 2. Ringkasan 1-paragraf (untuk siapapun yang baru baca)

Kita membangun **platform AI agent di edge Cloudflare** yang terinspirasi 3 referensi
resmi: **Hermes Agent (Nous Research)** untuk konsep self-improving + memory + skills,
**Cloudflare Agents stack** (Workers AI, Vectorize, KV, Browser Rendering / Browser Run,
Agent Memory) untuk infrastruktur, dan **hermes-cloudflare plugin (raulvidis)** untuk
pola tool crawl/scrape/screenshot. Produk minimal yang sudah LIVE adalah **Hermes Chat**
(`my-hermes-agnt.pages.dev/chat`) — UI chat yang mem-proxy Groq lewat Worker. Target
project ini = **upgrade & enhance** chat itu menjadi agent ber-memori + ber-tools yang
masih 100% deploy-able ke Cloudflare Pages (BYOK), bisa dijalankan dari HP lewat browser.

## 3. Referensi resmi (jangan dilupakan)

| Referensi | URL | Dipakai untuk |
|-----------|-----|---------------|
| Hermes Agent (official) | https://github.com/NousResearch/hermes-agent | Konsep learning loop, skills, memory, tools |
| Hermes Agent docs | https://hermes-agent.nousresearch.com/docs/ | Spesifikasi 4-layer memory, agent loop |
| **Hermes Studio (dashboard UI)** | https://github.com/JPeetz/Hermes-Studio | **UI North Star** — token tema, IA, komponen chat/memory di-port ke edge-stack ringan. Detail: dok 10 |
| hermes-cloudflare plugin | https://github.com/raulvidis/hermes-cloudflare | Pola tool cf_crawl/cf_scrape/cf_screenshot |
| Cloudflare puppeteer | https://github.com/cloudflare/puppeteer | Browser Rendering / stealth |
| CF Agent Memory (blog) | https://blog.cloudflare.com/introducing-agent-memory/ | Memory binding |
| CF Browser Run crawl | https://developers.cloudflare.com/browser-run/quick-actions/crawl-endpoint/ | **/crawl REST endpoint** (HTML→markdown via AI internal) — jalur ringan F6 |
| CF Browser Rendering (Puppeteer) | https://developers.cloudflare.com/browser-run/puppeteer/ | Binding `BROWSER` render kompleks |
| CF serverless Puppeteer (blog) | https://blog.cloudflare.com/running-serverless-puppeteer-workers-durable-objects/ | Pola browser pool warm |
| **CF Artifacts (Git-for-Agents)** | https://blog.cloudflare.com/artifacts-git-for-agents-beta/ | Storage skill dinamis agent (backlog) |
| CF managed-agents (tools docs) | https://github.com/cloudflare/claude-managed-agents | Pola tool browser-rendering |
| Composio Hermes×CF | https://composio.dev/toolkits/cloudflare/framework/hermes-agent | MCP toolkit |
| **HF Spaces (Docker)** | https://huggingface.co/spaces | "VPS gratis" untuk CrewAI/LangGraph/n8n (eksternal) |
| LangGraph vs CrewAI | https://maritime.sh/blog/langgraph-vs-crewai-choosing-the-right-framework | Pola self-healing loop & orkestrasi |
| Project repo (kita) | https://github.com/ganihypha/My-hermes-agnt | Repo current state |
| Live (current) | https://my-hermes-agnt.pages.dev/chat | Baseline yang di-upgrade |

## 4. Aturan main (Non-Negotiables)

1. **Cloudflare-deployable saja.** Tidak ada server long-running, tidak ada `fs`,
   tidak ada proses Python runtime. Semua harus jalan di Workers/Pages edge runtime.
   (n8n, Python Hermes-3 lokal, CrewAI Python = **di luar** scope CF — jika perlu,
   jalankan di HF Spaces / VM eksternal dan panggil via REST.)
2. **BYOK (Bring Your Own Key).** Semua API key = Cloudflare secret, **tidak pernah**
   di frontend. Frontend hanya pegang `PROXY_TOKEN` (gate), bukan key provider.
3. **Privasi Gyss MUTLAK** (warisan doktrin CaptureKas). Tidak ada identitas/foto Gyss
   di demo/screenshot/konten eksternal.
4. **Brutal-honest + Auditable.** Klaim "god mode" diterjemahkan ke kapabilitas NYATA
   yang bisa diuji, bukan marketing kosong. Lihat §5.
5. **Zero-cost bootstrap.** Pakai free tier (CF Pages, Workers AI free quota, Groq free,
   HF free) selama memungkinkan.

## 5. ⚠️ D-1 TRUTH-LOCK — terjemahan jujur "God Mode"

Istilah "God Mode" di file referensi = narasi semangat. Terjemahan teknis yang **nyata
dan legal & deploy-able**:

| Klaim "God Mode" | Realita yang kita bangun |
|------------------|--------------------------|
| "Bypass semua anti-bot / Turnstile / WAF Enterprise" | Cloudflare **Browser Rendering / Browser Run** dapat me-render & meng-crawl halaman dari edge. Ini BUKAN jaminan bypass proteksi situs lain; kita pakai untuk crawl/scrape situs yang mengizinkan, sesuai ToS. **Tidak** membangun captcha-solver melanggar hukum. |
| "Memori tak terbatas" | KV + Vectorize + (opsional) Agent Memory binding = memori persisten praktis, dibatasi kuota free tier. |
| "Otonom tanpa izin" | Agent loop dengan tool-calling + **Human-in-the-loop** untuk aksi berisiko (kirim WA, transaksi). Tidak ada "auto-strike" tanpa guard. |
| "Workers AI gratis bersihkan HTML" | Benar — `@cf/meta/llama-*` + `@cf/baai/bge-*` untuk summarize & embeddings di edge. |
| "/crawl REST → markdown otomatis" | **Benar & dipakai** — `…/browser-rendering/crawl` mengembalikan markdown bersih (AI internal CF). Butuh `CLOUDFLARE_ACCOUNT_ID` + token Browser Rendering. Tetap hormati robots/ToS situs target. |
| "TLS fingerprint spoof / lolos Akamai-PerimeterX" | ❌ **DITOLAK.** Spoofing fingerprint untuk membobol proteksi situs orang = di luar koridor legal & ToS. Tidak dibangun. |
| "Captcha/Turnstile solver" | ❌ **DITOLAK.** Memecah captcha situs orang melanggar hukum/ToS. Tidak dibangun. |
| "YOLO mode / otonom tanpa konfirmasi (`--yolo`)" | ❌ **DITOLAK sebagai default.** Aksi berisiko (kirim pesan, transaksi, tulis eksternal) WAJIB Human-in-the-Loop. Tidak ada auto-strike tanpa guard. |
| "Cloudflare Artifacts: 10.000 fork sub-agent instan" | Fitur Artifacts NYATA (beta) untuk storage skill ber-Git, tapi "10.000 fork" = hiperbola. Masuk **backlog**, bukan klaim aktif. |
| "HF Spaces = VPS gratis 24/7" | Sebagian benar — HF Spaces (Docker) bisa host CrewAI/LangGraph/n8n, tapi free tier **tidur setelah 48 jam idle** & punya batas resource. Keep-alive via cron = patch, bukan SLA. Lihat `06-EXTERNAL-INTEGRATIONS`. |
| "Supabase V6 = data warehouse global tak terbatas, realtime instan, auto-simpan semua" | Sebagian benar — Supabase (Postgres + Realtime) NYATA & berguna sebagai **lemari arsip relasional opsional**, tapi free tier punya batas storage/koneksi & auto-pause idle. `service_role` **tidak pernah** di browser (browser = `anon` + RLS). KV tetap sumber kebenaran memori v1; Supabase boleh mati (degradasi anggun). Lihat `09-SUPABASE-INTEGRATION`. |

> **Bottom line**: kita bangun agent edge yang KUAT & berguna, dalam koridor legal & ToS.
> Semua "god mode" = fitur nyata (memory, tools, browser-render, multi-provider, /crawl
> REST, recall semantik), **bukan** bypass proteksi situs orang / captcha solver / YOLO
> tanpa guard. Narasi "supreme overlord / shadow clone / infiltrator" di file referensi =
> semangat, **bukan spec yang dibangun**.

## 6. Definition of Done (project level)

- [x] 6 dokumen canonical (01–06) selesai & konsisten (v1.1 enhanced)
- [x] Dok 07 (Fullstack Hybrid) + 08 (HF Runbook) + skill `sovereign-fullstack-hybrid` (v1.2)
- [x] Dok 09 (Supabase Integration) + skill `sovereign-supabase-vault` (v1.3)
- [x] Dok 10 (Hermes-Studio UI Reference) + skill `sovereign-hermes-webui` + dok 04→v2.0 (v1.4)
- [x] Dok 11 (Claude Fable 5 System-Prompting) + skill `sovereign-fable5-prompting` (v1.5)
- [x] CaptureKas context bundle v0.2: dok 14 (Monetization), 15 (AaaS Agentic Layer), 16 (Hermes Integration Lab) + skill `sovereign-capturekas-context` (v1.6)
- [x] Worker proxy multi-provider (Groq + Workers AI) jalan lokal (`curl` OK — `/api/health`, `/chat`, `/memory`, auth gate, KV CRUD verified 2026-06-17)
- [x] Chat UI upgraded (tema `hermes-official`, `/chat` + `/memory` render, static assets 200) jalan lokal
- [ ] Deploy ke Cloudflare Pages via skill `cf-byok-deploy` → URL live
- [ ] Push ke GitHub (repo baru, mis. `my-hermes-agnt`) via `setup_github_environment`
- [ ] README diupdate, secrets tidak pernah ter-commit

---
*Ubah dokumen ini setiap kali ada keputusan arsitektur/scope besar. Ini sumber kebenaran.*
