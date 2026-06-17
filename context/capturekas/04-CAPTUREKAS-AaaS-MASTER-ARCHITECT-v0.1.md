# 04-CAPTUREKAS-AaaS-MASTER-ARCHITECT-v0.1.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50) · Niche Lead + Creative Director + Beta Tester #0 + Sole User D+0→D+60
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK (D-1 Truth-Lock)
**DATE**: 2026-06-12
**STATUS**: DRAFT v0.1 · TURN-2-DELIVERABLE · CANONICAL · PUBLIC-SAFE · CONDITIONAL EXECUTE-READY
**Bundle ID**: `CAPTUREKAS-AaaS-TURN2-BUNDLE-v0.1` (Turn 2 of N)
**Theme**: Warm Film — Cream #FAF6F0 + Sepia #8B6F47 + Terracotta #D98E73 + Charcoal Ink #2B2B2B (PROPOSED, pending Gyss)
**Wedge Lock**: 🏆 C2 Hobby Session Photo Journal (PRIMARY) + 🥈 C5 AI Auto-Story (SECONDARY fase 2)
**Parent**: SB v0.1 §2-§4 + DM v0.1 §4 + 02-SD §4 Technical Locks T1-T8
**Mirror**: 04-MOMENTKAS-AaaS-MASTER-ARCHITECT-v0.3.md (sibling pattern reuse — disesuaikan single-track, capture-not-generate)

═══════════════════════════════════════════════════════════════
🔒 HARD CONSTRAINTS (7 — embed verbatim)
═══════════════════════════════════════════════════════════════

1. 100% `genspark.ai/ai_developer` + Cloudflare Workers/Pages. ZERO local dev. ZERO AWS/GCP/Azure/Vercel.
2. Niche-first Indonesia: dokumentasi foto hobby personal, anchor Banyumas/Purwokerto.
3. Horizontal-play blueprint sibling — reuse pola MomentKas R2/D1/LLaVA.
4. D-1 Truth-Lock brutal honest. Fabricate architecture = doctrine violation.
5. MoR Duitku Y2+ only-if-gate-pass (lihat 03-MEMO §3) — ZERO payment infra di v0.1.
6. OVERRIDE-CLOSE-OUT honor — NO-PIVOT aktif.
7. Spousal 50/50 — Gyss veto atas data model yang menyentuh datanya; consent_log = first-class table.

═══════════════════════════════════════════════════════════════

## §0. D-1 PRE-AMBLE — ARCHITECTURE BRUTAL HONEST

**Context**: Single-track, single-user (beta-of-1). Arsitektur ini SENGAJA membosankan — boring tech, proven pattern dari MomentKas. Setiap komponen di-tag:
- `[CORE]` = wajib MVP T3 (Gate C1)
- `[P2]` = fase 2 (C5 Auto-Story, setelah Gate C1 pass)
- `[C3+]` = baru relevan kalau Gate C3 (multi-user) — TIDAK dibangun sekarang

**Anti-Pattern di-block**:
- ❌ Multi-tenant auth/RBAC sekarang — YAGNI, user = 1 (Gyss) + 1 admin (Reza).
- ❌ Face recognition / face grouping (02-SD §4 T4 lock).
- ❌ Pipeline AI generate imagery apapun — Separation Lock. LLaVA caption/tag/cluster ONLY.
- ❌ Realtime/websocket/social graph (T5 lock).
- ❌ Server-side image processing berat — resize WAJIB client-side (T2 lock), Workers cuma terima file yang sudah ≤ 1600px.

---

## §1. EXECUTIVE TOPOLOGY (Cloudflare-native, single-track)

```
┌──────────────────────────────────────────────────────────────────┐
│            CAPTUREKAS v0.1 — SINGLE-TRACK TOPOLOGY               │
│      capturekas.sparkmind.web.id · Cloudflare Pages + Hono       │
└──────────────────────────────────────────────────────────────────┘

   HP Gyss (PWA installed)
   ┌────────────────────────┐
   │  Frontend PWA [CORE]   │  Hono JSX + Tailwind CDN
   │  - Hobby & Sesi UI     │  manifest.json + service worker (app shell cache)
   │  - Multi-photo picker  │  CLIENT-SIDE: canvas resize ≤1600px JPEG q85
   │  - EXIF read (client)  │  + thumb 320px — SEBELUM upload (T2 lock)
   │  - Story viewer        │
   └───────────┬────────────┘
               │ HTTPS (PIN session cookie)
   ┌───────────▼────────────┐
   │ Pages Functions (Hono) │  [CORE]
   │  /api/auth/*           │  PIN passcode → KV session (Gyss / Reza-admin)
   │  /api/hobbies/*        │  CRUD hobby
   │  /api/sessions/*       │  CRUD sesi + close-session ritual
   │  /api/photos/*         │  upload (R2 put) + meta (D1) + caption queue
   │  /api/stories/*        │  story per-sesi + timeline per-hobby
   │  /api/share/*          │  secret link per-sesi (default OFF, revocable)
   │  /api/export/*         │  export-all zip manifest (Gyss Protocol #2)
   │  /api/admin/purge/*    │  30-day purge job endpoint (cron-triggered)
   └─────┬─────────┬────────┘
         │         │
   ┌─────▼───┐ ┌───▼─────────────┐ ┌──────────────────┐
   │ D1      │ │ R2              │ │ Workers AI       │
   │ hobbies │ │ capturekas-     │ │ LLaVA 1.5 7B     │
   │ sessions│ │ photos bucket   │ │ caption id-ID    │
   │ photos  │ │ /orig /thumb    │ │ [CORE, batched]  │
   │ stories │ │ private, no     │ │ Llama 3.x text   │
   │ share_  │ │ public access   │ │ narasi sesi [P2] │
   │  links  │ └─────────────────┘ └──────────────────┘
   │ consent_│ ┌─────────────────┐
   │  log    │ │ KV              │
   │ ai_     │ │ session, rate-  │
   │  budget │ │ limit, ai-month │
   └─────────┘ │ budget counter  │
               └─────────────────┘

   Cron Triggers [CORE]:
   - daily 02:00 WIB: caption queue drain (budget-aware)
   - daily 03:00 WIB: purge job (soft-deleted > 30 hari → hard delete R2+D1)
```

**Cost posture**: lihat 03-MEMO §1 — marginal ~Rp 4–8K/bln, hard cap Workers AI Rp 25K/bln enforced via `ai_budget` counter (lihat §5.3).

---

## §2. DATA MODEL — D1 SCHEMA (CANONICAL)

Pola MomentKas (T7 lock): `id TEXT` ulid, `created_at INTEGER` epoch ms, soft-delete `deleted_at` + purge 30 hari.

```sql
-- migrations/0001_initial_schema.sql · CaptureKas v0.1

-- Single-user beta: users table tetap dibuat (C3+ ready) tapi seed 2 row fix
CREATE TABLE users (
    id TEXT PRIMARY KEY,                      -- ulid
    display_name TEXT NOT NULL,               -- 'Gyss' / 'Reza'
    role TEXT NOT NULL CHECK (role IN ('owner','admin')),  -- Gyss=owner, Reza=admin
    pin_hash TEXT NOT NULL,                   -- SHA-256(pin + salt), Web Crypto
    created_at INTEGER NOT NULL
);

CREATE TABLE hobbies (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,                       -- user-defined: 'Ngafé', 'Jalan pagi', 'Baking'
    emoji TEXT,                               -- picker sederhana
    color_hex TEXT,                           -- accent per-hobby (dari palette Warm Film)
    sort_order INTEGER NOT NULL DEFAULT 0,
    deleted_at INTEGER,
    created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    hobby_id TEXT NOT NULL REFERENCES hobbies(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,                      -- 'Ngafé di Menoreh Coffee'
    note_user TEXT,                           -- catatan bebas Gyss
    location_label TEXT,                      -- manual / EXIF-suggested, nullable
    started_at INTEGER NOT NULL,              -- dari EXIF foto pertama / manual
    ended_at INTEGER,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
    cover_photo_id TEXT,                      -- FK photos.id (set saat close ritual)
    deleted_at INTEGER,
    created_at INTEGER NOT NULL
);
CREATE INDEX idx_sessions_hobby ON sessions(hobby_id, started_at DESC);

CREATE TABLE photos (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    r2_key_orig TEXT NOT NULL,                -- orig/{session_id}/{photo_id}.jpg (≤1600px)
    r2_key_thumb TEXT NOT NULL,               -- thumb/{session_id}/{photo_id}.jpg (320px)
    width INTEGER, height INTEGER,
    bytes INTEGER NOT NULL,
    exif_taken_at INTEGER,                    -- nullable
    exif_lat REAL, exif_lng REAL,             -- nullable, NEVER dipublikasi via share link
    caption_ai TEXT,                          -- LLaVA draft id-ID
    caption_user TEXT,                        -- edit manual — NEVER di-overwrite AI (T3 lock)
    tags_ai TEXT,                             -- JSON array dari LLaVA
    caption_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (caption_status IN ('pending','queued','done','skipped_budget','failed')),
    sort_order INTEGER NOT NULL DEFAULT 0,
    deleted_at INTEGER,
    created_at INTEGER NOT NULL
);
CREATE INDEX idx_photos_session ON photos(session_id, sort_order);
CREATE INDEX idx_photos_caption_status ON photos(caption_status) WHERE caption_status IN ('pending','queued');

CREATE TABLE stories (                        -- [P2] C5 Auto-Story; row dibuat sejak CORE utk narasi manual
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL UNIQUE REFERENCES sessions(id),
    narrative_ai TEXT,                        -- draft Llama (P2)
    narrative_user TEXT,                      -- edit final manusia (T3 lock: manusia = final)
    generated_at INTEGER,
    created_at INTEGER NOT NULL
);

CREATE TABLE share_links (                    -- T6 lock: default OFF, revocable
    id TEXT PRIMARY KEY,                      -- = secret slug 26-char ulid+random
    session_id TEXT NOT NULL REFERENCES sessions(id),
    created_by TEXT NOT NULL REFERENCES users(id),
    revoked_at INTEGER,
    expires_at INTEGER,                       -- optional TTL
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
);

CREATE TABLE consent_log (                    -- first-class, Gyss Protocol
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    event_type TEXT NOT NULL CHECK (event_type IN
        ('grant_beta','grant_storage','grant_ai_caption','update','revoke','data_export','purge_completed')),
    consent_version TEXT NOT NULL,            -- 'capturekas-appendix-a-2026-06-vX'
    evidence_ref TEXT,                        -- 'wa-screenshot-2026-06-xx' (file di luar sistem, private)
    detail TEXT,                              -- JSON
    timestamp INTEGER NOT NULL
);

CREATE TABLE ai_budget (                      -- hard cap enforcement (T8 lock)
    month TEXT PRIMARY KEY,                   -- '2026-06'
    neurons_used INTEGER NOT NULL DEFAULT 0,
    rupiah_est REAL NOT NULL DEFAULT 0,
    cap_rupiah REAL NOT NULL DEFAULT 25000,
    last_updated INTEGER NOT NULL
);
```

**Privacy posture**: seluruh DB = data personal Gyss → bucket & D1 private, zero public listing, EXIF GPS tidak pernah keluar lewat share link (di-strip di response layer). UU PDP 27/2022-aware: consent_log + export + hard-purge path lengkap sejak hari pertama.

---

## §3. R2 LAYOUT

```
bucket: capturekas-photos (private, NO public access, NO custom domain)
├── orig/{session_id}/{photo_id}.jpg     # ≤1600px, q85, hasil client resize
├── thumb/{session_id}/{photo_id}.jpg    # 320px
└── export/{export_id}.zip               # hasil export-all, TTL 7 hari (lifecycle rule)
```

- Akses HANYA via Worker (signed session) — tidak ada presigned public URL kecuali share-link viewer route yang stream lewat Worker (cek share_links validity per request).
- Lifecycle: `export/` auto-delete 7 hari. `orig/ thumb/` TIDAK ada lifecycle (arsip = inti produk); purge hanya via soft-delete 30-hari job.

---

## §4. API SURFACE (Hono, Pages Functions)

| Method & Path | Tag | Fungsi | Catatan |
|---|---|---|---|
| `POST /api/auth/login` | CORE | PIN → KV session cookie (HttpOnly, 30 hari) | rate-limit 5x/15mnt per IP (KV) |
| `POST /api/auth/logout` | CORE | hapus session | |
| `GET/POST/PATCH/DELETE /api/hobbies` | CORE | CRUD hobby | DELETE = soft |
| `POST /api/sessions` | CORE | buat sesi (hobby_id, title) | |
| `POST /api/sessions/:id/photos` | CORE | multipart upload batch ≤ 10/req | validasi ≤ 2MB/file (sudah resized client) |
| `POST /api/sessions/:id/close` | CORE | **ritual tutup sesi**: set cover, ended_at, enqueue captions | target UX ≤ 2 menit total (SB §0 red flag #2) |
| `GET /api/sessions/:id/story` | CORE | story view JSON (foto terurut + captions + narasi) | |
| `GET /api/hobbies/:id/timeline` | CORE | timeline semua sesi per-hobby | |
| `PATCH /api/photos/:id` | CORE | edit caption_user, sort | caption_user menang selamanya (T3) |
| `POST /api/stories/:sessionId/generate` | P2 | Llama narasi id-ID dari captions+EXIF cluster | budget-aware |
| `POST /api/share/:sessionId` · `DELETE /api/share/:linkId` | CORE | buat/revoke secret link | default OFF |
| `GET /s/:slug` | CORE | public read-only story viewer | strip GPS, noindex, no-photo-download header |
| `POST /api/export/all` | CORE | zip semua foto+JSON → R2 export/, kasih link sekali-pakai | Gyss Protocol #2, ada sejak D+0 |
| `POST /api/admin/purge/run` | CORE | jalankan purge manual (selain cron) | admin only |

---

## §5. AI PIPELINE — LLaVA CAPTION (CAPTURE-NOT-GENERATE)

### §5.1 Model & prompt lock

- Model: `@cf/llava-hf/llava-1.5-7b-hf` (proven di MomentKas QC).
- Caption prompt (id-ID, dikunci v0.1 — iterasi = bump version di kode, bukan debat ulang):

```
Deskripsikan foto ini dalam 1-2 kalimat bahasa Indonesia yang hangat dan personal,
seperti caption album kenangan pribadi. Fokus pada suasana, aktivitas, dan detail
yang membuat momen ini layak dikenang. Jangan menyebut "foto ini menunjukkan".
Maksimal 160 karakter.
```

- Tag prompt (call kedua, atau gabung output JSON): ekstrak 3-5 tag bahasa Indonesia (contoh: `kopi`, `senja`, `outdoor`).

### §5.2 Batching & queue

- Caption TIDAK realtime saat upload (hemat + UX upload cepat). Enqueue saat `close session` → cron 02:00 WIB drain queue, batch 30 foto/run.
- Status per foto: `pending → queued → done | skipped_budget | failed (retry 2x)`.

### §5.3 Budget guard (T8 enforcement)

```
sebelum tiap call: ai_budget[month].rupiah_est + est_call_cost > cap_rupiah?
  → ya: mark skipped_budget, stop drain bulan ini (foto aman, caption nyusul bulan depan)
  → tidak: call, lalu increment counter (neurons dari response usage)
```

Graceful degrade — produk tetap berfungsi penuh tanpa caption AI (caption manual selalu bisa).

### §5.4 [P2] C5 Auto-Story

- Input: semua caption (user > ai) + EXIF time cluster (gap > 45 menit = babak baru) + location_label.
- Model teks: Llama 3.x di Workers AI, prompt narasi id-ID 3-5 kalimat per sesi, draft-only → `narrative_ai`, Gyss edit → `narrative_user` final.
- **Bukan imagery generation** — aman Separation Lock (DM §3 C5 D3=8).

---

## §6. AUTH & SECURITY (BETA-OF-1)

| Layer | Mekanisme |
|---|---|
| Login | PIN 6-digit per user (Gyss, Reza) — SHA-256+salt via Web Crypto, hash di D1 |
| Session | KV token 30 hari, HttpOnly+Secure+SameSite=Lax cookie |
| Rate limit | KV counter: login 5x/15mnt; upload 60/jam; share viewer 120/jam/slug |
| Share link | slug ≥ 26 char random; revocable; optional TTL; `X-Robots-Tag: noindex` |
| EXIF GPS | disimpan (untuk cluster P2) tapi DI-STRIP dari semua response share/public |
| Headers | CSP ketat, no third-party script kecuali CDN whitelist (Tailwind, dayjs) |
| Purge | soft-delete → cron 30-hari hard delete D1 row + R2 objects + log `purge_completed` di consent_log |

**[C3+] kalau multi-user**: upgrade ke email magic-link / Cloudflare Access — TIDAK dibangun sekarang.

---

## §7. PWA SPEC (T1 LOCK: WEB, BUKAN NATIVE)

- `manifest.json`: name "CaptureKas", theme #FAF6F0, icons 192/512 (Warm Film), display standalone.
- Service worker: cache app shell + thumb cache (stale-while-revalidate). Upload queue offline-tolerant [P2 — CORE cukup retry manual].
- Client pipeline upload: pick multi → `createImageBitmap` → canvas resize 1600px & 320px → JPEG q85 → EXIF parse (library ringan, client-side) → POST batch.

---

## §8. CROSS-BRAND REUSE CONTRACT (L2 LEDGER, 03-MEMO §2)

Modul yang WAJIB ditulis reusable (folder `lib/`, zero CaptureKas-specific import):

| Modul | Konsumen potensial |
|---|---|
| `lib/r2-photo-store.ts` (put orig+thumb, key scheme, stream-via-worker) | BarberKas before-after, ArtKas portfolio, PaceLokal dokumentasi |
| `lib/llava-caption.ts` (id-ID prompt + budget guard) | MomentKas QC, PaceLokal story |
| `lib/session-gallery.tsx` (story/timeline render) | BarberKas recap, ArtKas |
| `lib/purge-job.ts` (soft-delete 30-day pattern) | semua sibling PDP compliance |

---

## §9. BRUTAL HONEST EPILOGUE

1. Arsitektur ini bisa dibangun dalam budget 5 jam/minggu × 3 minggu (T3 window) KARENA membosankan. Setiap godaan menambah komponen "keren" = ancaman Gate C1.
2. Komponen tersulit bukan backend — tapi **UX ritual close-session ≤ 2 menit di HP Gyss**. Kalau itu gagal, semua schema di atas tidak berarti (SB red flag #2).
3. Single point of failure = disiplin Reza, bukan Cloudflare.

**Lanjut ke**: `05-CAPTUREKAS-AaaS-SPRINT-PLAN-v0.1.md`
