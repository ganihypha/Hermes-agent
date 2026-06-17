# 06-CAPTUREKAS-AaaS-EXECUTE-PLAYBOOK-v0.1.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50) · Niche Lead + Creative Director + Beta Tester #0 + Sole User D+0→D+60
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-3-DELIVERABLE · CANONICAL · PUBLIC-SAFE
**Bundle ID**: `CAPTUREKAS-AaaS-TURN3-BUNDLE-v0.1` (Turn 3 of N)
**Parent**: 04-MASTER-ARCHITECT v0.1 (topology, schema, API) + 05-SPRINT-PLAN v0.1 (S-0→S-3) + 02-SD §4 T1-T8
**Mirror**: 12-MOMENTKAS-AaaS-DEPLOY-CLOUDFLARE-v0.3.1 (pola runbook sibling — disesuaikan single-track)
**Format**: **DAY-0 RUNBOOK** — command-by-command, copy-paste-able, untuk dieksekusi di `genspark.ai/ai_developer` sandbox. BUKAN dokumen diskusi.

═══════════════════════════════════════════════════════════════
🔒 HARD CONSTRAINTS (7 — embed verbatim)
═══════════════════════════════════════════════════════════════

1. 100% `genspark.ai/ai_developer` + Cloudflare Workers/Pages/D1/KV/R2/Workers AI. ZERO local dev.
2. Niche-first Indonesia — dokumentasi foto hobby personal.
3. Horizontal-play — reuse pola MomentKas (deploy runbook ini sendiri = mirror 12-MOMENTKAS-DEPLOY).
4. D-1 Truth-Lock — setiap langkah punya VERIFY step; "harusnya jalan" tanpa bukti = violation.
5. ZERO payment infra (03-MEMO lock).
6. NO-PIVOT honor (CaptureKas s/d 2026-07-12).
7. Spousal 50/50 — **🚨 PLAYBOOK INI TIDAK BOLEH DIEKSEKUSI sebelum S-0 Consent Gate PASS** (05-SP §2). Provision infra kosong (D+0 §2 di bawah) = BOLEH; byte foto Gyss pertama = GATED.

═══════════════════════════════════════════════════════════════

## §0. D-1 PRE-AMBLE — STATUS EKSEKUSI HONEST

| Pertanyaan | Jawaban honest per 2026-06-12 |
|---|---|
| Konsen Gyss (Appendix A-C) sudah signed? | ❌ BELUM — lihat `GYSS-CONSENT-PACK` bundle ini. Blocker S-0 |
| Boleh provision infra kosong sekarang? | ✅ YA — infra kosong tidak menyentuh data Gyss (05-SP task 0.4) |
| Boleh build & deploy app dengan foto dummy? | ✅ YA — Gate C1 dry-run pakai foto Reza/dummy (05-SP §5 exit) |
| Boleh upload foto Gyss? | ❌ TIDAK sampai S-0 exit gate ✅ |
| Jam yang boleh dipakai eksekusi playbook ini | Sisa dari BarberKas + MomentKas Gate 1, MAX 5 jam/minggu |

**Eksekusi playbook = 3 fase**: PHASE A (provision, ~1 jam) → PHASE B (build S-1→S-3, ~15 jam lintas 3 minggu) → PHASE C (production cutover + verifikasi, ~1 jam).

---

## §1. PRASYARAT (CEK SEBELUM MULAI — 5 MENIT)

```
[ ] Cloudflare account = akun SparkMind yang sama dengan MomentKas (shared paid plan $5)
[ ] Domain sparkmind.web.id aktif di Cloudflare DNS (sudah, dipakai momentkas.*)
[ ] genspark.ai/ai_developer sandbox + Deploy tab → Cloudflare API token terpasang
[ ] Token scope: Pages:Edit, D1:Edit, Workers KV:Edit, Workers R2:Edit, Workers AI:Read, DNS:Edit
[ ] GitHub repo target tersedia (private) — `sparkmind/capturekas` atau monorepo pattern sibling
[ ] Jam minggu ini: cek dulu BarberKas & MomentKas tidak butuh slot (02-SD §2 prioritas)
```

**VERIFY**: `npx wrangler whoami` → menampilkan akun benar. Kalau gagal → STOP, perbaiki token dulu, jangan lanjut setengah-setengah.

---

## §2. PHASE A — PROVISION INFRA KOSONG (D+0, ≤ 1 JAM, LEGAL PRA-KONSEN)

### A.1 Scaffold project (sandbox)

```bash
# Sandbox genspark.ai/ai_developer — project webapp sudah pre-init Hono+Vite+Wrangler
cd /home/user/webapp
git checkout -b capturekas-mvp 2>/dev/null || true
```

### A.2 Create D1 database

```bash
npx wrangler d1 create capturekas-production
# CATAT database_id dari output → masukkan ke wrangler.jsonc
```

**wrangler.jsonc (canonical v0.1):**

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "capturekas",
  "compatibility_date": "2026-06-01",
  "compatibility_flags": ["nodejs_compat"],
  "pages_build_output_dir": "./dist",
  "d1_databases": [
    { "binding": "DB", "database_name": "capturekas-production", "database_id": "<ISI-DARI-OUTPUT-A.2>" }
  ],
  "kv_namespaces": [
    { "binding": "KV", "id": "<ISI-DARI-A.3>" }
  ],
  "r2_buckets": [
    { "binding": "R2", "bucket_name": "capturekas-photos" }
  ],
  "ai": { "binding": "AI" }
}
```

### A.3 Create KV namespace + R2 bucket

```bash
npx wrangler kv namespace create capturekas_KV     # catat id → wrangler.jsonc
npx wrangler r2 bucket create capturekas-photos     # private by default — JANGAN enable public access
```

**VERIFY R2 privacy (T6/PDP critical)**:
```bash
npx wrangler r2 bucket list | grep capturekas
# Dashboard → R2 → capturekas-photos → Settings → Public access = DISABLED (default; JANGAN diubah)
```

### A.4 Migrations 0001 (schema canonical 04-MA §2 — 8 tabel)

```bash
mkdir -p migrations
# Salin SQL VERBATIM dari 04-MASTER-ARCHITECT §2 ke migrations/0001_initial_schema.sql
# (users, hobbies, sessions, photos, stories, share_links, consent_log, ai_budget + indexes)
npx wrangler d1 migrations apply capturekas-production --local    # dev
npx wrangler d1 migrations apply capturekas-production            # prod
```

**VERIFY**:
```bash
npx wrangler d1 execute capturekas-production --command="SELECT name FROM sqlite_master WHERE type='table'"
# Harus tampil 8 tabel + d1_migrations
```

### A.5 Seed users (PIN Gyss + Reza)

```bash
# PIN JANGAN hardcode di file ter-commit. Generate hash via script sekali-jalan:
# pin_hash = SHA-256(pin + ':' + CAPTUREKAS_PIN_SALT)
npx wrangler secret put CAPTUREKAS_PIN_SALT --project-name capturekas   # Pages secret
# Seed via d1 execute one-liner (history shell sandbox, bukan file):
npx wrangler d1 execute capturekas-production --command="INSERT INTO users (id, display_name, role, pin_hash, created_at) VALUES ('01CAPTGYSS...','Gyss','owner','<hash>',<epoch_ms>), ('01CAPTREZA...','Reza','admin','<hash>',<epoch_ms>)"
```

⚠️ PIN Gyss final di-set ULANG saat S-R reveal (dia pilih sendiri) — seed awal pakai PIN sementara.

### A.6 Pages project + subdomain

```bash
npm run build
npx wrangler pages project create capturekas --production-branch main
npx wrangler pages deploy dist --project-name capturekas
# Custom domain:
npx wrangler pages domain add capturekas --domain capturekas.sparkmind.web.id
# (atau via Dashboard → Pages → capturekas → Custom domains; DNS CNAME otomatis karena zone sama)
```

**VERIFY PHASE A (exit gate)**:
```
[ ] https://capturekas.pages.dev → 200 hijau (Hello World boleh)
[ ] https://capturekas.sparkmind.web.id → 200 + TLS valid
[ ] D1 8 tabel + 2 user seed
[ ] R2 bucket private, KV namespace bound
[ ] git commit "PHASE-A: infra provisioned" + push
```

---

## §3. PHASE B — BUILD SPRINT S-1 → S-3 (RINGKAS; detail task = 09-TODO-CHECKLIST)

Playbook ini tidak mengulang sprint plan — hanya **urutan deploy & verifikasi per exit gate**:

| Sprint | Deploy artifact | VERIFY command/cek |
|---|---|---|
| S-1 Skeleton | auth PIN + hobby/sesi CRUD live | login dari HP → buat hobby "Tes" → buat sesi → tampil. `pm2 logs --nostream` nol error |
| S-2 Photo Flow | upload pipeline client-resize → R2 | 30 foto dummy < 90 detik; cek `npx wrangler r2 object get capturekas-photos/thumb/... --pipe \| head -c 100` ada bytes |
| S-3 Story Magic | caption queue + cron + story page + share + export | Gate C1 dry-run stopwatch < 5 menit (lihat §4) |

**Cron triggers** (S-3): Pages Functions tidak punya cron native → pakai **Worker terpisah ringan** `capturekas-cron` ATAU (lebih sederhana v0.1, direkomendasikan) endpoint `POST /api/admin/cron/drain` + `POST /api/admin/cron/purge` yang dipanggil **Cloudflare Worker Cron Trigger** kecil / cron eksternal terotentikasi header `X-Cron-Key` (secret). Keputusan v0.1: **Worker cron terpisah 20-baris** — boring, proven:

```bash
# worker-cron/wrangler.jsonc → name capturekas-cron, crons: ["0 19 * * *","0 20 * * *"]  # 02:00 & 03:00 WIB = 19:00 & 20:00 UTC
npx wrangler deploy --config worker-cron/wrangler.jsonc
npx wrangler secret put CRON_KEY --config worker-cron/wrangler.jsonc   # sama dengan Pages secret CRON_KEY
```

**Secrets ledger lengkap (semua via wrangler secret put, ZERO di git):**

| Secret | Tempat | Fungsi |
|---|---|---|
| `CAPTUREKAS_PIN_SALT` | Pages | salt hash PIN |
| `SESSION_SECRET` | Pages | sign session token KV |
| `CRON_KEY` | Pages + Worker cron | otentikasi endpoint cron |

---

## §4. PHASE C — GATE C1 DRY-RUN PROTOCOL (STOPWATCH, BRUTAL HONEST)

Dijalankan Reza dengan **foto dummy sendiri**, di HP, di jaringan seluler Purwokerto (BUKAN WiFi kencang — kondisi nyata Gyss):

```
T+0:00  Buka PWA (sudah ter-install) → tap ＋ Sesi
T+0:20  Pilih hobby → judul prefilled → mulai sesi
T+0:40  Multi-pick 15 foto dari galeri → upload (client resize jalan)
T+2:30  Upload selesai (target; kalau > 3 menit di sinyal normal = FAIL item)
T+3:00  Close-session ritual 3 layar (pilih cover → judul/catatan → selesai)
T+3:30  Story page tampil (caption "lagi ditulis pelan-pelan" — async OK)
─────────────────────────────────────────────
PASS = T_total < 5:00 tanpa error yang terlihat user
```

- Jalankan **3x** di hari berbeda. 3/3 pass → GATE C1 dry-run ✅ → lanjut S-R Reveal.
- 1x fail → catat root cause di sprint log, fix, ulang. Max 2 fix-cycle (14 hari) → masih fail → **PARK** (05-SP §5).
- Caption async malam itu: pagi berikutnya VERIFY `SELECT caption_status, COUNT(*) FROM photos GROUP BY 1` → ≥ 90% done.

---

## §5. ROLLBACK & INCIDENT (SINGLE-TRACK SEDERHANA)

| Skenario | Tindakan |
|---|---|
| Deploy baru rusak | `npx wrangler pages deployment list --project-name capturekas` → rollback via dashboard ke deployment sebelumnya (instan) |
| Migration salah | JANGAN drop table di prod. Tulis migration korektif 000X baru. D1 Time Travel (30 hari) = jaring pengaman terakhir |
| R2 object terhapus tidak sengaja | Soft-delete pattern melindungi (hard delete hanya via purge job 30 hari). Kalau hard-deleted: tidak ada recovery → makanya purge job WAJIB dry-run dulu (09-TODO 3.4) |
| Budget AI jebol | Otomatis: budget guard skip captioning (04-MA §5.3). Manual: set `cap_rupiah=0` bulan itu di ai_budget |
| Subdomain down | Cek Pages status dulu, baru DNS. Jangan panik-redeploy |

**Incident yang dilihat Gyss = prioritas tertinggi** (05-SP KPI: 5xx yang dilihat Gyss = 0). Fix dulu, post-mortem belakangan, jangan cerita teknis ke dia kecuali dia tanya.

---

## §6. DEFINITION OF DONE — PLAYBOOK INI

```
[ ] PHASE A semua VERIFY ✅ (infra kosong, deploy hijau, domain live)
[ ] S-0 Consent Gate ✅ (GYSS-CONSENT-PACK signed) ← BLOCKER data nyata
[ ] PHASE B exit gate S-1, S-2, S-3 ✅ berturut
[ ] PHASE C Gate C1 dry-run 3/3 pass
[ ] Secrets ledger lengkap, ZERO secret di git history (audit: git log -p | grep -iE "salt|secret|pin" → kosong)
[ ] README repo terbarui (URL prod, status gate)
[ ] Jam terpakai tercatat di sprint log, ≤ cap
```

## §7. BRUTAL HONEST EPILOGUE

1. Playbook ini lebih pendek dari punya MomentKas KARENA produknya single-track 1-user. Kalau playbook mulai gemuk = scope creep, re-read 04-MA §0 anti-pattern.
2. Bagian paling mungkin di-skip karena malas = VERIFY steps. Justru itu satu-satunya hal yang membedakan runbook dari wishful thinking.
3. **Eksekusi tanpa S-0 consent = pelanggaran doctrine terberat di proyek ini.** Bukan soal teknis — soal janji.

**Lanjut ke**: `07-CAPTUREKAS-AaaS-AGENT-PRD-v0.1.md`
