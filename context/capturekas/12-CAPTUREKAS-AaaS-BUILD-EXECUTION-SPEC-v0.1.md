# 12-CAPTUREKAS-AaaS-BUILD-EXECUTION-SPEC-v0.1.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50) · Niche Lead + Creative Director + Beta Tester #0
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-4-DELIVERABLE · CANONICAL · PUBLIC-SAFE
**Bundle ID**: `CAPTUREKAS-AaaS-TURN4-BUNDLE-v0.1`
**Parent**: 04-MASTER-ARCHITECT v0.1 (schema/API verbatim) + 06-EXECUTE-PLAYBOOK v0.1 (fase A/B/C) + 07-AGENT-PRD v0.1 (A1/A2/A3) + 08-DESIGN-SYSTEM v0.1 (Warm Film)
**Mirror**: 12-MOMENTKAS-AaaS-DEPLOY-CLOUDFLARE-v0.3.1 (sibling) — tapi format BUILD SPEC, bukan deploy runbook
**Format**: **EXECUTION SPEC selevel kode** — file-by-file, checkpoint-based, resume-able. Dieksekusi di Turn-5+, BUKAN dokumen ini yang dieksekusi sekarang.

═══════════════════════════════════════════════════════════════
🔒 HARD CONSTRAINTS (7 — embed verbatim)
═══════════════════════════════════════════════════════════════

1. 100% `genspark.ai/ai_developer` + Cloudflare Pages/D1/KV/R2/Workers AI. ZERO local dev.
2. Niche-first: dokumentasi foto hobby personal Gyss.
3. Horizontal-play: `lib/` modules = L2 reusable ledger (zero CaptureKas-specific import).
4. D-1 Truth-Lock: setiap checkpoint punya VERIFY; checkpoint tanpa bukti = belum selesai.
5. ZERO payment infra.
6. NO-PIVOT honor s/d 2026-07-12.
7. **Byte foto Gyss = GATED S-0 Consent.** Build & dry-run = foto dummy Reza ONLY.

═══════════════════════════════════════════════════════════════

## §0. KENAPA SPEC INI ADA (INSIDEN 2026-06-12)

Percobaan build pertama mati kehabisan kredit di tengah penulisan `src/pages.ts`,
sandbox ter-reset, kerja hilang. Akar masalah forensik:

| Akar masalah | Fix di spec ini |
|---|---|
| Build linear panjang tanpa commit antara | **CHECKPOINT protocol**: commit git SETIAP checkpoint selesai — kerja tidak pernah hilang > 1 checkpoint |
| Tidak ada urutan file yang dikunci | §2 urutan file LOCKED — agent/Reza tinggal eksekusi, zero keputusan arsitektur di tengah jalan |
| Tidak tahu posisi saat resume | §1 tabel checkpoint + `git log --oneline` = posisi persis |
| Estimasi kredit tidak ada | §1 kolom estimasi — keputusan "cukup nggak kredit/jam sesi ini" diambil SEBELUM mulai |

---

## §1. CHECKPOINT MAP (RESUME PROTOCOL)

> **Aturan resume**: buka sesi baru → `cd /home/user/webapp && git log --oneline | head -5`
> → cocokkan commit message terakhir dengan tabel → lanjut checkpoint berikutnya. Selesai.

| CP | Nama | Isi | Est. jam | Commit message (LOCKED) | Sprint ref |
|---|---|---|---|---|---|
| **CP-0** | Provision | PHASE A penuh (06-PB §2): D1+KV+R2+secrets+Pages+domain | 1.0 | `CP-0: PHASE-A infra provisioned` | 05-SP 0.4 |
| **CP-1** | Config+Schema | wrangler.jsonc + migrations/0001 + seed dummy users + vite/ecosystem | 0.5 | `CP-1: config + schema + seed` | S-1 (1.2) |
| **CP-2** | Lib L2 | `lib/ai-budget.ts` `lib/llava-caption.ts` `lib/purge-job.ts` `lib/exif-cluster.ts` `lib/r2-photo-store.ts` | 1.0 | `CP-2: lib L2 reusable modules` | 03-MEMO §2 |
| **CP-3** | Auth+Core API | `src/types.ts` `src/util.ts` `src/auth.ts` `src/api.ts` (hobbies/sessions/photos) | 1.5 | `CP-3: auth + core API` | S-1 (1.3-1.4) |
| **CP-4** | Story+Share+Export+Admin API | story/timeline + share slug (GPS strip) + export-all + admin purge/drain | 1.0 | `CP-4: story share export admin API` | S-3 (3.3-3.4) |
| **CP-5** | Frontend PWA | `src/index.tsx` `src/pages.ts` + `public/static/app.js` (client resize+EXIF) + manifest + SW | 2.0 | `CP-5: PWA frontend Warm Film` | S-2 (2.1-2.4) |
| **CP-6** | Test+Polish | build, PM2, dry-run lokal end-to-end foto dummy, fix | 1.0 | `CP-6: local dry-run pass` | S-3 exit |
| **CP-7** | Deploy prod | migrations prod + pages deploy + domain + cron worker + Gate C1 dry-run 3× | 1.0 | `CP-7: production live` | PHASE C |

**Total honest: ~9 jam build** (lebih rendah dari estimasi 15 jam di 06-PB karena spec ini menghilangkan thinking-time; spread 2-3 minggu @ ≤5 jam, elastic week tetap berlaku).

**Aturan kredit**: kalau sesi tinggal sedikit kredit → SELESAIKAN checkpoint berjalan + commit, JANGAN mulai checkpoint baru. Checkpoint setengah jadi = commit dengan suffix `-WIP` lalu stop.

---

## §2. SPEC PER-CHECKPOINT (FILE-BY-FILE, LOCKED)

### CP-0 — PROVISION (eksekusi verbatim 06-EXECUTE-PLAYBOOK §2 A.1–A.6)

Tidak diulang di sini — 06-PB §2 sudah command-by-command. Output wajib: isi `11-PHASE-A-PROVISION-REPORT` dengan bukti. Catatan tambahan v0.1:
- `database_id` dan `kv id` hasil create → langsung tulis ke `wrangler.jsonc` SEBELUM commit CP-0.
- Seed users CP-0 pakai PIN **dummy sementara** (mis. Gyss=000000 placeholder, Reza=PIN asli) — PIN Gyss final di-set saat S-R Reveal.

### CP-1 — CONFIG + SCHEMA

**File 1: `wrangler.jsonc`** — verbatim 06-PB §2 A.2 (name `capturekas`, binding DB/KV/R2/AI, `p