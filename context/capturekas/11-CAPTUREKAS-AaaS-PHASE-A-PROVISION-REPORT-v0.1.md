# 11-CAPTUREKAS-AaaS-PHASE-A-PROVISION-REPORT-v0.1.md

**OWNER**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE GENERATED**: 2026-06-12 · **STATUS**: 📋 **TEMPLATE — BELUM DIISI** · TURN-4-DELIVERABLE
**Bundle ID**: `CAPTUREKAS-AaaS-TURN4-BUNDLE-v0.1`
**Parent**: 06-EXECUTE-PLAYBOOK §2 PHASE A + 12-BUILD-SPEC CP-0
**Format**: **LAPORAN BUKTI** — diisi HANYA dengan output command nyata saat eksekusi CP-0.
Mengisi field dengan "harusnya sukses" tanpa menjalankan = D-1 violation (06-PB constraint #4).

═══════════════════════════════════════════════════════════════
⚠️ STATUS PENGISIAN
═══════════════════════════════════════════════════════════════

| Field | Value |
|---|---|
| Tanggal eksekusi CP-0 | `____-__-__` (BELUM) |
| Dieksekusi oleh | Reza via genspark.ai/ai_developer sandbox |
| Jam terpakai | `__._` jam (cap CP-0: 1.0 jam) |
| Hasil akhir | ⏳ PENDING |

> Catatan doctrine: PHASE A = provision **infra kosong**, LEGAL pra-konsen S-0
> (tidak menyentuh data Gyss). Lihat 06-PB §0.

═══════════════════════════════════════════════════════════════

## §1. PRASYARAT (06-PB §1)

| # | Cek | Status | Bukti |
|---|---|---|---|
| P.1 | Cloudflare API token terpasang di Deploy tab, scope lengkap | ☐ | `npx wrangler whoami` output: `________________` |
| P.2 | Zone `sparkmind.web.id` aktif (dipakai momentkas.*) | ☐ | `________________` |
| P.3 | Jam minggu ini aman (BarberKas & MomentKas tidak butuh slot) | ☐ | catatan: `________________` |

## §2. D1 DATABASE

| Item | Value |
|---|---|
| Command | `npx wrangler d1 create capturekas-production` |
| `database_id` hasil | `________________________________` |
| Sudah ditulis ke wrangler.jsonc | ☐ |
| Migrations 0001 apply **--local** | ☐ output: `________________` |
| Migrations 0001 apply **prod** | ☐ output: `________________` |
| VERIFY 8 tabel | ☐ `SELECT name FROM sqlite_master WHERE type='table'` → tempel output: |

```
(tempel output di sini)
```

Tabel wajib: users · hobbies · sessions · photos · stories · share_links · consent_log · ai_budget

## §3. KV NAMESPACE

| Item | Value |
|---|---|
| Command | `npx wrangler kv namespace create capturekas_KV` |
| `id` hasil | `________________________________` |
| Ditulis ke wrangler.jsonc | ☐ |

## §4. R2 BUCKET — 🚨 PRIVACY CRITICAL (T6 + UU PDP)

| Item | Status | Bukti |
|---|---|---|
| `npx wrangler r2 bucket create capturekas-photos` | ☐ | `________________` |
| Bucket muncul di `r2 bucket list` | ☐ | `________________` |
| **Public access = DISABLED** (default — TIDAK diubah) | ☐ | screenshot/konfirmasi dashboard: `________` |
| Tidak ada custom domain ter-attach ke bucket | ☐ | |
| Lifecycle rule `export/` TTL 7 hari (boleh ditunda ke CP-7) | ☐ | |

## §5. SEED USERS (DUMMY — PIN Gyss final di-set saat S-R)

| Item | Status |
|---|---|
| Secret `CAPTUREKAS_PIN_SALT` di-put (prod) | ☐ |
| 2 row users ter-seed (Gyss=owner pin dummy, Reza=admin) | ☐ |
| VERIFY `SELECT display_name, role FROM users` → 2 row | ☐ |
| ⚠️ Audit: PIN/salt TIDAK ada di file ter-commit | ☐ `git log -p \| grep -iE "salt\|secret\|pin"` → kosong |

## §6. PAGES PROJECT + SUBDOMAIN

| Item | Status | Bukti |
|---|---|---|
| `npm run build` hijau | ☐ | |
| Pages project `capturekas` created | ☐ | |
| Deploy pertama sukses | ☐ | URL: `https://capturekas.pages.dev` → HTTP `___` |
| Custom domain `capturekas.sparkmind.web.id` | ☐ | HTTP `___` + TLS valid ☐ |

## §7. GIT CHECKPOINT

| Item | Status |
|---|---|
| Commit `CP-0: PHASE-A infra provisioned` | ☐ hash: `________` |
| wrangler.jsonc berisi database_id + kv id nyata | ☐ |

═══════════════════════════════════════════════════════════════

## §8. EXIT GATE PHASE A — VERDICT

```
[ ] §1-§7 SEMUA ☑ dengan bukti nyata
[ ] Zero secret di git history
[ ] Jam terpakai ≤ 1.5 jam (toleransi +50% dari cap 1.0)

VERDICT: ⏳ PENDING  →  ( PASS / FAIL )
Tanggal verdict: ____-__-__
Catatan insiden (kalau ada): ______________________________
```

**PASS** → lanjut CP-1 (12-BUILD-SPEC) kapan pun jam tersedia.
**FAIL parsial** → item gagal dicatat di 15-SPRINT-LOG, perbaiki di sesi berikut. Jangan paksa selesai kalau jam habis — elastic week.

**Lanjut ke**: `10-CAPTUREKAS-AaaS-GATE-C1-REPORT-v0.1.md` (template — diisi setelah CP-7)
