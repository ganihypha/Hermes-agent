# 🧩 07 — FULLSTACK HYBRID ARCHITECTURE

> Canonical · turunan dari `00-SSOT`, `03-ARCHITECTURE` & `06-EXTERNAL-INTEGRATIONS` · v1.0 · 2026-06-16
> **Doc master clarity**: peran HF vs CF, diagram integrasi penuh, kontrak REST antar-Spaces,
> flow data, security, dan batas jujur. Konsisten dengan D-1 Truth-Lock.
> 📌 **Lapisan Supabase** di dok ini (peran, kontrak REST §4.3, skema §6, security §7) kini
> punya dokumen detail sendiri: **`09-SUPABASE-INTEGRATION.md`** + skill `sovereign-supabase-vault`.

---

## 0. Kenapa dokumen ini ada

File-file referensi menjanjikan "fullstack godmode": **Supabase × Cloudflare × Hugging Face ×
LangChain × LangGraph × CrewAI × n8n** jadi satu sistem. Dokumen 06 sudah menjelaskan *kenapa*
beban Python/long-running harus eksternal. Dokumen **07 ini** adalah **peta arsitektur penuh
yang jujur**: siapa mengerjakan apa, kontrak REST antar-komponen, ke mana data mengalir, dan
**apa yang tidak kita janjikan**.

> ⚠️ **Aturan main tetap berlaku** (SSOT §4): edge-native dulu. HF/Supabase/n8n = **opsional**,
> dipanggil hanya kalau kebutuhan melampaui batas edge. Agent edge (dok 03) **harus tetap
> berfungsi penuh** walau seluruh lapisan eksternal mati.

---

## 1. Pembagian peran (siapa kerja apa)

| Layer | Platform | Tanggung jawab | Boleh mati? |
|-------|----------|----------------|-------------|
| **Front-door / Edge** | Cloudflare Pages (Hono) | UI chat, auth `PROXY_TOKEN`, proxy LLM, tool ringan (crawl/recall), routing ke eksternal | ❌ Inti — tidak boleh mati |
| **Memory (raw)** | Cloudflare KV | Fakta/ingatan key-value | ❌ Inti |
| **Memory (semantic)** | Cloudflare Vectorize | Recall topK | ⚠️ Degradasi anggun (recall mati, chat tetap jalan) |
| **LLM cepat** | Groq (REST) | Completion default | ⚠️ Fallback ke Workers AI |
| **LLM fallback** | Workers AI | Completion gratis + embeddings | ❌ Penting untuk fallback |
| **Relational / Auth DB** | **Supabase** (REST/Postgres) | User, sesi, log audit, riwayat chat persisten lintas device | ⚠️ Opsional — KV bisa jadi MVP |
| **Swarm multi-agent** | **HF Spaces** (Docker) — CrewAI/LangGraph | Tugas berat multi-step yang tak muat di edge | ✅ Opsional penuh |
| **Automasi no-code** | **HF Spaces** (Docker) — n8n | Webhook, scheduler, integrasi 3rd-party | ✅ Opsional penuh |

**Prinsip emas**: Cloudflare = **otak + pintu**. HF Spaces = **otot berat sewaan** (boleh tidur).
Supabase = **lemari arsip** (kalau KV tak cukup). n8n = **asisten automasi** (kalau perlu).

---

## 2. Diagram integrasi penuh

```
                              ┌───────────────────────────────────────────┐
            HP / Browser ────►│      CLOUDFLARE PAGES (Hono) — EDGE        │
            (PROXY_TOKEN)     │  /chat /memory  UI                         │
                              │  /v1/* OpenAI-compat proxy                 │
                              │  /api/* tools · memory · agent-loop ringan │
                              │  /api/ext/* router → eksternal (fetch)     │
                              └───┬───────────┬───────────┬───────────┬────┘
                                  │           │           │           │
              keys = CF secret    │           │           │           │  shared PROXY_TOKEN
              ┌───────────────────┘           │           │           └───────────────────┐
              ▼                                ▼           ▼                               ▼
   ┌────────────────────┐        ┌───────────────────┐  ┌─────────────────────┐  ┌──────────────────────┐
   │  LLM PROVIDERS     │        │  CF NATIVE MEMORY │  │  SUPABASE (REST)    │  │  HF SPACES (Docker)  │
   │  - Groq (fast)     │        │  - KV (raw)       │  │  - Postgres         │  │  FastAPI gateway     │
   │  - Workers AI      │◄──────►│  - Vectorize      │  │  - Auth (opsional)  │  │  ├ CrewAI swarm      │
   │    (LLM+embed)     │ embed  │  - Browser /crawl │  │  - Row Level Sec.   │  │  ├ LangGraph SM      │
   └────────────────────┘        └───────────────────┘  │  - Realtime (opt)   │  │  └ n8n (opsional)    │
                                                          └─────────────────────┘  └──────────────────────┘
        ▲ semua server-side                                  ▲ service_role key        ▲ keys = HF secret
        │ (tak pernah ke browser)                            │ HANYA di server          │ (tak pernah ke browser)
```

Semua panah keluar dari edge bersifat **server-side**. Browser **tidak pernah** memegang
service key Supabase, key Groq, HF token, atau secret apa pun selain `PROXY_TOKEN` (gate).

---

## 3. Decision tree — kapan edge, kapan eksternal

```
Permintaan masuk
        │
        ▼
Bisa diselesaikan dengan 1–few LLM call + tool ringan (crawl/recall) dalam batas CPU edge?
        │
   ┌────┴────┐
  YA         TIDAK
   │           │
   ▼           ▼
EDGE         Butuh: multi-agent role/goal, graph bercabang panjang,
(dok 03)     library Python (CrewAI/LangGraph), atau proses >detik?
                   │
              ┌────┴────┐
             YA         TIDAK (cuma simpan/ambil data relasional)
              │           │
              ▼           ▼
        HF SPACES      SUPABASE (REST) dari edge
        (dok 08)       — tetap di flow edge, cuma DB eksternal
```

Aturan: **selalu coba edge dulu**. Lempar ke HF hanya bila benar tak muat di edge.
Supabase dipakai saat butuh relasional/persisten lintas device yang melebihi pola KV.

---

## 4. Kontrak REST antar-komponen

Semua kontrak pakai **JSON** + header `Authorization: Bearer <shared-secret>`.
Shared secret antara Worker ↔ Space = `PROXY_TOKEN` (atau secret khusus per-Space).

### 4.1 Worker → HF Space (swarm CrewAI / LangGraph)

```
POST  https://<user>-<space>.hf.space/run
Headers: Authorization: Bearer <PROXY_TOKEN>
         Content-Type: application/json
Body:    { "task": "string", "context"?: { ... }, "max_retry"?: 3 }

200 OK:  { "ok": true,  "result": "string", "engine": "crewai|langgraph",
           "retries": 0, "trace_id": "uuid" }
4xx/5xx: { "ok": false, "error": "string", "engine": "...", "retries": n }
401:     { "detail": "unauthorized" }      // PROXY_TOKEN mismatch
```

Kontrak **health** (wajib untuk keep-alive & status UI):
```
GET   https://<user>-<space>.hf.space/health
200:  { "ok": true, "engine": "crewai|langgraph|n8n" }
```

### 4.2 Worker → HF Space (n8n webhook)

```
POST  https://<user>-<n8n-space>.hf.space/webhook/<path>
Headers: Authorization: Bearer <N8N_WEBHOOK_TOKEN>   // header auth di node n8n
Body:    { ...payload bebas sesuai workflow... }
200:     { ...output workflow... }
```
n8n = fire-and-receive. Worker bisa jadi **trigger** (POST webhook) atau **receiver**
(n8n callback ke `/api/ext/n8n-callback` Worker dengan shared secret).

### 4.3 Worker → Supabase (REST / PostgREST)

```
# Baca (server-side, service_role HANYA di Worker secret)
GET   https://<project>.supabase.co/rest/v1/<table>?select=*&user_id=eq.<id>
Headers: apikey: <SUPABASE_SERVICE_KEY>
         Authorization: Bearer <SUPABASE_SERVICE_KEY>

# Tulis
POST  https://<project>.supabase.co/rest/v1/<table>
Headers: apikey, Authorization (service key), Prefer: return=representation
Body:    { "user_id": "...", "role": "...", "content": "..." }
```
⚠️ **service_role key = super-admin**, lewati Row Level Security. **Hanya** di Worker secret,
**tidak pernah** ke browser. Untuk akses dari browser (jika kelak ada), pakai `anon` key + RLS.

### 4.4 Space → Space (jika swarm perlu panggil n8n / lain)

Hindari kalau bisa (kurangi titik gagal). Kalau perlu: Space-A → `POST` Space-B `/run`
dengan shared secret yang sama; **edge tetap orchestrator utama**, bukan mesh tak terkontrol.

---

## 5. Flow data end-to-end (contoh: "riset & ringkas, simpan ke memori")

```
1. Browser POST /v1/chat/completions (Bearer PROXY_TOKEN)
   { messages:[...], model:"groq/llama-3.3-70b" }

2. Worker verifikasi token → embed pesan terakhir → Vectorize topK (recall)
   → prepend memori relevan sebagai system context

3. LLM (Groq) putuskan: butuh riset web mendalam multi-sumber
      ├─ RINGAN (1–2 URL): Worker /api/tools/crawl  → CF /crawl REST → Workers AI summarize  [EDGE]
      └─ BERAT (banyak sumber, sintesis, multi-step): 
            Worker POST <hf-space>/run { task:"riset X dari 8 sumber, sintesis" }  [HF SWARM]
            → CrewAI (researcher+writer) / LangGraph (retry ≤3) → hasil JSON balik

4. Worker terima hasil → LLM susun jawaban final → stream SSE ke browser

5. HITL: Worker tawarkan "Simpan ke memori?" 
      → user setuju → POST /api/memory → KV.put + Vectorize.insert
      → (opsional) log audit ke Supabase tabel `chat_log`
```

Catatan: langkah 3 cabang BERAT **opsional**. Kalau HF Space tidur/mati, Worker **fallback**
ke jalur RINGAN edge + lapor jujur ("riset mendalam offline, ini ringkasan dasar").

---

## 6. Skema data (lintas store)

| Data | Store | Kunci/Tabel | Catatan |
|------|-------|-------------|---------|
| Fakta/ingatan cepat | CF KV `HERMES_MEM` | `uuid → {text,tags,ts,user}` | Sumber kebenaran memori v1 |
| Vektor semantik | CF Vectorize `HERMES_VEC` | `id(=KV id) → vector + metadata` | Untuk recall topK |
| Riwayat chat persisten | **Supabase** `chat_log` | `id, user_id, role, content, ts` | Opsional — lintas device |
| User & sesi | **Supabase** `users`, `sessions` | RLS aktif | Opsional — kalau butuh multi-user |
| Audit aksi (HITL) | **Supabase** `audit` | `id, user_id, action, payload, ts` | Jejak aksi berisiko |
| Hasil swarm (cache) | CF KV (TTL) | `task_hash → result` | Hemat panggilan HF berulang |

**Truth-Lock**: Vectorize & Supabase = **degradasi anggun**. Kalau mati, chat + KV memori
tetap jalan. Tidak ada satu pun lapisan eksternal yang menjadi *single point of failure* edge.

---

## 7. Security model (gabungan)

1. **Browser → Edge**: hanya `PROXY_TOKEN` (Bearer). Tidak ada key lain di klien.
2. **Edge → Provider/Eksternal**: semua secret di **Worker secret** (`wrangler pages secret put`),
   tidak pernah di `wrangler.jsonc`, frontend, atau git.
3. **Edge → HF Space**: shared secret di header; Space cek `Authorization` (401 jika mismatch).
4. **Edge → Supabase**: `service_role` key **hanya** di Worker. Jika nanti browser akses langsung
   → wajib `anon` key + **Row Level Security** ketat (user hanya lihat barisnya sendiri).
5. **HF Space**: key provider (Groq) = **HF Space secret**, bukan di kode/repo.
6. **Whitelist & rate-limit**: endpoint eksternal batasi origin Worker + rate-limit.
7. **HITL wajib**: aksi destruktif/eksternal (kirim pesan, transaksi, tulis 3rd-party) **butuh
   konfirmasi user** — no YOLO (SSOT §5).
8. **Rotasi**: kredensial yang pernah ter-share/ter-commit → **wajib rotasi** sebelum produksi.

> 🔐 **Catatan kredensial**: token apa pun yang muncul di file upload referensi harus
> dianggap **bocor** dan **dirotasi**. Vault lokal (`SECRETS.local.md` / `.dev.vars`) wajib
> gitignored. Lihat checklist di skill `sovereign-fullstack-hybrid`.

---

## 8. Batas jujur (D-1 Truth-Lock) — apa yang TIDAK dijanjikan

| Klaim "fullstack godmode" | Realita jujur |
|---|---|
| "HF Spaces always-on 24/7 gratis" | ❌ Free tier **tidur ~48 jam idle**; keep-alive cron = patch, bukan SLA. Untuk uptime serius → VPS berbayar. |
| "Swarm tak terbatas, 10.000 agent" | ❌ Hiperbola. CrewAI/LangGraph di HF free = beberapa agent, dibatasi CPU/RAM Space. |
| "Self-healing infinite sampai berhasil" | ❌ Retry **terbatas ≤3** (rate-limit/timeout/provider-down), lalu lapor jujur. Bukan bypass proteksi tanpa henti. |
| "Bypass anti-bot / captcha / WAF via swarm" | ❌ DITOLAK. Di luar koridor legal & ToS (SSOT §5). |
| "Supabase + CF = realtime global instan" | ⚠️ Supabase Realtime nyata tapi free tier punya batas koneksi/throughput; bukan "tanpa batas". |
| "n8n full automation enterprise di HF gratis" | ⚠️ Jalan, tapi non-persisten saat Space restart kecuali volume/DB eksternal; free = eksperimen. |
| "Edge + eksternal = nol downtime" | ⚠️ **Edge** mendekati itu; **eksternal** tidak. Sistem dirancang degradasi anggun, bukan klaim nol-downtime. |
| "Semua key aman otomatis" | ⚠️ Aman **jika** disiplin secret diikuti. Tooling tidak menggantikan rotasi & gitignore. |

> **Bottom line**: ini fullstack hybrid yang **nyata, legal, dan deploy-able** — edge kuat
> sebagai inti, eksternal sebagai otot opsional yang boleh tidur. Bukan mesin sihir always-on
> tanpa batas. Semua klaim besar diterjemahkan ke kapabilitas yang bisa diuji.

---

## 9. Definition of Done (level hybrid)

- [ ] Worker punya router `/api/ext/*` yang memanggil HF Space via fetch + shared secret.
- [ ] HF Space (CrewAI/LangGraph) live, `/health` 200, `/run` butuh `PROXY_TOKEN`.
- [ ] Fallback edge bekerja saat Space tidur (lapor jujur, bukan error mentah).
- [ ] (Opsional) Supabase tabel `chat_log`/`audit` + service key di Worker secret.
- [ ] Tidak ada key di frontend/git; vault gitignored; kredensial bocor dirotasi.
- [ ] HITL aktif untuk semua aksi eksternal/destruktif.

---
*Konsisten dengan SSOT §4–5, dok 03 §8, dok 06. Untuk langkah deploy konkret HF → lihat
`08-HF-SPACES-DEPLOY-RUNBOOK.md`. Untuk workflow keputusan edge↔eksternal → skill
`sovereign-fullstack-hybrid`.*
