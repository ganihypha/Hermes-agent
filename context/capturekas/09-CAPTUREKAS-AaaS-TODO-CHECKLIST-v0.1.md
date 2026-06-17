# 09-CAPTUREKAS-AaaS-TODO-CHECKLIST-v0.1.md

**OWNER**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-3-DELIVERABLE · CANONICAL · LIVING DOCUMENT (di-tick selama eksekusi)
**Bundle ID**: `CAPTUREKAS-AaaS-TURN3-BUNDLE-v0.1`
**Parent**: 05-SPRINT-PLAN (struktur sprint) + 06-EXECUTE-PLAYBOOK (command) + 07-AGENT-PRD (AI surface) + 08-DESIGN-SYSTEM (UI)
**Cara pakai**: checklist granular per-sprint. Satu item = satu unit kerja ≤ 45 menit. Tick + tanggal. Item yang slip → pindah ke minggu berikut TANPA drama (elastic week).

═══════════════════════════════════════════════════════════════
⏱ BUDGET TRACKER (isi tiap minggu — HARD CAP 5 JAM)
═══════════════════════════════════════════════════════════════

| Minggu | Jam terpakai | Sisa vs cap | Catatan slip |
|---|---|---|---|
| W1 (D+0→7) | ___ / 3 | | |
| W2 (D+7→14) | ___ / 5 | | |
| W3 (D+14→21) | ___ / 5 | | |
| W4 (D+21→28) | ___ / 5 | | |
| W5 (D+28→35) | ___ / 2 | | |
| W6-9 (beta) | ___ / 2 per minggu | | |

> 2 minggu berturut over-cap → freeze 1 minggu (02-SD §5). Tulis di sini, jangan disembunyikan.

═══════════════════════════════════════════════════════════════

## S-0 — "CONSENT FIRST" (D+0→D+7, ≤ 3 jam) 🔒 BLOCKER

### 0.A Konsen (GYSS-CONSENT-PACK)
- [ ] 0.A1 Finalisasi teks Appendix A (beta tester + penyimpanan foto) dari GYSS-CONSENT-PACK — bahasa santai, bukan legalese
- [ ] 0.A2 Finalisasi Appendix B (AI captioning) + C (withdraw & purge 30 hari)
- [ ] 0.A3 Percakapan santai dengan Gyss (frame: "aku lagi bikinin kamu sesuatu…" — 05-SP §2 resolusi surprise-vs-consent)
- [ ] 0.A4 Validasi nama "CaptureKas" → ❑ approve ❑ revisi: ______
- [ ] 0.A5 Validasi palette Warm Film (tunjukkan swatch §2 08-DS) → ❑ approve ❑ revisi
- [ ] 0.A6 Screenshot WA + tanda tangan digital → simpan evidence private (di luar repo!)
- [ ] 0.A7 Catat `evidence_ref` untuk seed `consent_log` nanti
- 🚦 **EXIT S-0**: 0.A6 ✅ — tanpa ini, S-2 ke atas DILARANG menyentuh foto Gyss

### 0.B Provision infra kosong (boleh paralel pra-konsen — 06-PB §2)
- [ ] 0.B1 `wrangler whoami` verified akun benar
- [ ] 0.B2 D1 `capturekas-production` created + id di wrangler.jsonc
- [ ] 0.B3 KV namespace + R2 `capturekas-photos` (VERIFY: public access DISABLED)
- [ ] 0.B4 migrations/0001 (8 tabel verbatim 04-MA §2) apply local + prod, VERIFY sqlite_master
- [ ] 0.B5 Secrets: CAPTUREKAS_PIN_SALT, SESSION_SECRET, CRON_KEY
- [ ] 0.B6 Seed 2 users (PIN sementara) via d1 execute (bukan file)
- [ ] 0.B7 Pages project create + deploy hijau + custom domain `capturekas.sparkmind.web.id` TLS ✓
- [ ] 0.B8 git branch `capturekas-mvp` + commit "PHASE-A infra" + push

## S-1 — "SKELETON" (D+7→D+14, ≤ 5 jam)

### 1.1 Scaffold & PWA (1.0 jam)
- [ ] 1.1a Hono routes skeleton (/api/auth, /api/hobbies, /api/sessions) + Bindings type {DB, KV, R2, AI}
- [ ] 1.1b manifest.json (name CaptureKas, theme #FAF6F0, icon 192/512 SVG sementara §12 08-DS) + sw.js app-shell cache
- [ ] 1.1c tokens.css (verbatim 08-DS §2) + Tailwind CDN config inline
- [ ] 1.1d Deploy → install PWA di HP Reza, VERIFY standalone + safe-area

### 1.2 Auth PIN (1.5 jam)
- [ ] 1.2a `POST /api/auth/login`: PIN → SHA-256(pin+salt) compare → KV session 30d → HttpOnly cookie
- [ ] 1.2b Middleware auth semua /api/* kecuali login + /s/:slug
- [ ] 1.2c Rate limit login 5x/15mnt per IP (KV counter)
- [ ] 1.2d `POST /api/auth/logout`
- [ ] 1.2e VERIFY: salah PIN 6x → 429; login benar → cookie set; akses tanpa cookie → 401

### 1.3 Hobby + Sesi CRUD (1.5 jam)
- [ ] 1.3a Hobby CRUD API (soft-delete) + ulid + 6 swatch color_hex lock (08-DS §2)
- [ ] 1.3b UI hobby list + create (emoji picker 24 + swatch picker)
- [ ] 1.3c `POST /api/sessions` + list per-hobby + session card (08-DS §7, status open = dashed border)
- [ ] 1.3d Bottom bar 3 item (Album · ＋ · ⚙) FAB terra

### 1.4 Exit gate S-1 (0.5 jam buffer)
- [ ] 🚦 Login di HP → buat hobby → buat sesi → tampil, deployed di subdomain. Screenshot ke sprint log

## S-2 — "PHOTO FLOW" (D+14→D+21, ≤ 5 jam)

### 2.1 Client pipeline (2.0 jam)
- [ ] 2.1a Multi-pick `<input multiple accept="image/*">` → createImageBitmap
- [ ] 2.1b Canvas resize 1600px q85 + thumb 320px (worker thread kalau sempat — OPSIONAL, jangan paksa)
- [ ] 2.1c EXIF parse client-side (taken_at, lat/lng) — library ringan, bundle < 15KB
- [ ] 2.1d Upload batch ≤ 10/req + progress bar tipis 2px terra (08-DS §13) + retry per-batch

### 2.2 Server upload (1.5 jam)
- [ ] 2.2a `POST /api/sessions/:id/photos` multipart → validasi ≤ 2MB/file → R2 put orig+thumb → D1 row (caption_status pending)
- [ ] 2.2b `GET /api/photos/:id/thumb` + `/orig` stream via Worker (auth session) — NO public R2
- [ ] 2.2c VERIFY (06-PB): r2 object get ada bytes; D1 row lengkap w/ exif

### 2.3 Grid + manage (1.0 jam)
- [ ] 2.3a Contact-sheet grid 3 kolom gap 2px, lazy-load thumb, aspect-square
- [ ] 2.3b Lightbox swipe + caption display
- [ ] 2.3c Reorder long-press drag + sort_order PATCH; soft-delete foto (confirm 2 langkah copy 08-DS §10)

### 2.4 Close-session ritual v1 (0.5 jam)
- [ ] 2.4a Flow 3 layar (cover → judul prefilled+catatan → konfirmasi tenang) — copy verbatim 08-DS §7
- [ ] 2.4b Set ended_at + status closed + enqueue captions (status queued)
- [ ] 🚦 **EXIT S-2**: 30 foto dummy ter-upload < 90 detik di HP (jaringan seluler!), grid tampil. Stopwatch dicatat: ___ detik

## S-3 — "STORY MAGIC" (D+21→D+28, ≤ 5 jam) → GATE C1

### 3.1 Caption Agent A1 (2.0 jam — kontrak 07-PRD §2)
- [ ] 3.1a `lib/ai-budget.ts` checkAndReserve/commit + tabel ai_budget
- [ ] 3.1b `lib/llava-caption.ts` (thumb bytes → {caption, tags} JSON, sanitasi, retry 2x, tone-blacklist 1x re-prompt)
- [ ] 3.1c Worker cron `capturekas-cron` (02:00 & 03:00 WIB) → call drain/purge endpoint w/ CRON_KEY
- [ ] 3.1d Drain endpoint batch 30 FIFO, idempoten (`caption_user IS NULL` guard)
- [ ] 3.1e VERIFY: 10 foto dummy → drain manual → ≥ 9 done, caption id-ID masuk akal, ai_budget terisi

### 3.2 Story page (1.5 jam)
- [ ] 3.2a `GET /api/sessions/:id/story` (foto kronologis + caption user>ai + narasi placeholder)
- [ ] 3.2b Story page Warm Film (hero cover + judul serif + ritme single/grid-2 — 08-DS §7) + label "DRAF AI ✎" + edit caption inline (PATCH caption_user)
- [ ] 3.2c Empty state + copy hangat verbatim 08-DS

### 3.3 Timeline + share + export (1.0 jam)
- [ ] 3.3a `GET /api/hobbies/:id/timeline` + UI list session card kronologis
- [ ] 3.3b Share link: create/revoke + `GET /s/:slug` read-only (GPS STRIPPED — assert test!, noindex header, view_count)
- [ ] 3.3c Export-all: zip foto+JSON ke R2 export/ + link sekali-pakai + lifecycle 7d
- [ ] 3.3d VERIFY GPS strip: response /s/:slug TIDAK mengandung lat/lng (grep test dicatat)

### 3.4 Purge Agent A3 (0.5 jam — kontrak 07-PRD §4)
- [ ] 3.4a `lib/purge-job.ts` (dryRun param, batch 100, R2-first order)
- [ ] 3.4b **Dry-run pertama di prod dicatat outputnya** sebelum cron live
- [ ] 3.4c consent_log `purge_completed` logging

### 3.5 🚦 GATE C1 DRY-RUN (06-PB §4)
- [ ] Run #1 (tanggal: ___) total ___ menit → ❑ PASS ❑ FAIL: ______
- [ ] Run #2 (tanggal: ___) total ___ menit → ❑ PASS ❑ FAIL
- [ ] Run #3 (tanggal: ___) total ___ menit → ❑ PASS ❑ FAIL
- [ ] 3/3 PASS → lanjut S-R. FAIL → fix-cycle #___ dari max 2 (14 hari) → 2x fail = PARK + post-mortem 1 halaman

## S-R — "REVEAL" 🎁 (D+28→D+35, ≤ 2 jam)

- [ ] R.1a Polish visual final + audit copy seluruh app vs 08-DS §10 (zero copy menyuruh/menagih)
- [ ] R.1b Seed hobby Gyss yang sudah diketahui (Ngafé, ___, ___) — biar tidak mulai kosong
- [ ] R.1c PIN reset flow siap (dia pilih PIN sendiri saat reveal)
- [ ] R.2 Reveal momen santai: install PWA di HP dia, TANPA tutorial formal, biarkan eksplor
- [ ] R.3 Sesi nyata pertama Gyss = Gate C1 eval sesungguhnya — observasi diam-diam, JANGAN intervensi, JANGAN koreksi cara dia pakai
- [ ] R.4 Konsen tercatat: seed `consent_log` (grant_beta, grant_storage, grant_ai_caption + evidence_ref dari 0.A7)

## S-4..7 — "BETA-OF-1" (D+35→D+60, ≤ 2 jam/minggu) → GATE C2 D+63

Per minggu (4x):
- [ ] W___: cek error log (pm2/CF analytics) — 5xx yang dilihat Gyss: ___ (target 0)
- [ ] W___: fix bug yang Gyss laporkan ORGANIK (kalau ada): ______
- [ ] W___: metrik observasi (DIAM-DIAM): sesi minggu ini ___ · caption done % ___ · AI spend Rp ___
- [ ] W___: jam Reza ≤ 2 ✓ · DILARANG: menagih usage / notif "ayo dokumentasi" / KPI talk

Opsional (HANYA kalau Gate C1 pass + sisa jam):
- [ ] [P2] Story Agent A2 per kontrak 07-PRD §3 (tombol manual "✨ buatkan cerita")

### 🚦 GATE C2 (D+63)
- [ ] ≥ 1 sesi/minggu × 4 minggu berturut: W1 ❑ W2 ❑ W3 ❑ W4 ❑
- [ ] NPS verbal Gyss ≥ 8 (tanya santai SEKALI): ___
- [ ] Verdict: ❑ PASS → percakapan Gate C3 santai ❑ FAIL → arsip pribadi, brand-candidate dicabut diam-diam (BUKAN kegagalan — 02-SD §5)

═══════════════════════════════════════════════════════════════

## DEFINITION OF DONE — CHECKLIST INI
Semua 🚦 gate ter-tick dengan tanggal & angka nyata (bukan "harusnya"), budget tracker terisi jujur, dan tidak ada satu pun item yang di-tick tanpa VERIFY-nya.

**Lanjut ke**: `GYSS-CONSENT-PACK-v0.1.md` (🔒 PRIVATE)
