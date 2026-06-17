# 07-CAPTUREKAS-AaaS-AGENT-PRD-v0.1.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50) · Niche Lead + Creative Director + Beta Tester #0
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-3-DELIVERABLE · CANONICAL · PUBLIC-SAFE
**Bundle ID**: `CAPTUREKAS-AaaS-TURN3-BUNDLE-v0.1`
**Parent**: 04-MASTER-ARCHITECT §5 AI pipeline + 02-SD §4 Technical Locks (T3, T4, T8) + Separation Lock (01-SB §1)
**Format**: **PRD per-agent** — setiap "agent" = AI surface terisolasi dengan kontrak input/output, guardrail, budget, dan failure mode eksplisit. Bukan agent framework — cuma fungsi terdisiplin.

═══════════════════════════════════════════════════════════════
🔒 PRINSIP AGEN CAPTUREKAS (NON-NEGOTIABLE)
═══════════════════════════════════════════════════════════════

1. **Capture-not-Generate**: TIDAK ADA agent yang menghasilkan/mengubah imagery. Pixel foto Gyss = sakral. Agent hanya menghasilkan TEKS (caption, tag, narasi) dan KEPUTUSAN housekeeping (purge).
2. **AI = draft, manusia = final** (T3): output agent tidak pernah overwrite editan manusia. Sekali `caption_user`/`narrative_user` terisi → agent dilarang menyentuh row itu.
3. **Budget-aware by construction** (T8): setiap call lewat budget guard. Tidak ada agent yang bisa "kebablasan" — degrade = skip, bukan error.
4. **NO face recognition / face grouping** (T4) — bahkan kalau LLaVA "kebetulan bisa", prompt dilarang meminta identitas orang.
5. **Privacy**: payload ke Workers AI = bytes foto untuk inference transient. ZERO retention pihak ketiga (Workers AI on-CF), ZERO training, sesuai GYSS-CONSENT-PACK Appendix B.

═══════════════════════════════════════════════════════════════

## §1. PETA AGENT (3 agent v0.1 — sedikit BY DESIGN)

| Agent | Tag | Trigger | Model | Output |
|---|---|---|---|---|
| A1 Caption Agent | CORE | cron 02:00 WIB drain queue | `@cf/llava-hf/llava-1.5-7b-hf` | `caption_ai`, `tags_ai` |
| A2 Story Agent | P2 (post-Gate-C1) | manual tap "buatkan cerita" / auto saat close (P2 setting) | Llama 3.x text @ Workers AI | `narrative_ai` |
| A3 Purge Agent | CORE | cron 03:00 WIB | ZERO AI — pure logic | hard-delete D1+R2 + consent_log entry |

❌ Yang SENGAJA tidak ada: Recommendation Agent, Engagement Agent, Notification Agent, Face Agent, Edit/Enhance Agent. Kalau muncul ide menambah agent → cek dulu Separation Lock + No Pressure Rule.

---

## §2. A1 — CAPTION AGENT (CORE)

### §2.1 Job Statement
> Saat sesi ditutup, tulis caption draft bahasa Indonesia yang hangat untuk tiap foto — supaya saat Gyss membuka story-nya, momen itu sudah "bercerita", dan dia tinggal mengedit kalau mau.

### §2.2 Kontrak

| Aspek | Spesifikasi |
|---|---|
| Input | bytes foto (thumb 320px CUKUP — hemat neurons; fallback orig kalau confidence rendah TIDAK dipakai v0.1, keep simple) |
| Prompt caption | LOCKED 04-MA §5.1 (id-ID, hangat-personal, ≤160 char, tanpa "foto ini menunjukkan") — versi prompt dicatat `prompt_v` di kode |
| Prompt tag | call yang sama, minta JSON `{caption, tags[3-5]}` — 1 call/foto, BUKAN 2 |
| Output | `photos.caption_ai`, `photos.tags_ai` (JSON array), `caption_status='done'` |
| Batch | 30 foto/run, urut FIFO `created_at` |
| Retry | 2x backoff; ke-3 gagal → `failed` (UI: caption manual tetap bisa, tanpa pesan error menakutkan) |
| Budget | pre-check ai_budget (04-MA §5.3); over → `skipped_budget`, drain stop bulan ini |
| Idempoten | hanya proses `caption_status IN ('pending','queued')` AND `caption_user IS NULL` |

### §2.3 Guardrails spesifik
- Output JSON gagal parse → retry 1x dengan format reminder → masih gagal = `failed`. JANGAN simpan raw text rusak.
- Sanitasi output: strip markdown, max 160 char (hard truncate di word boundary), tag lowercase tanpa emoji.
- **Tone check sederhana** (regex, bukan AI): kalau output mengandung kata-kata template robotik blacklist ("gambar ini", "terlihat sebuah", "foto ini") → 1x re-prompt. Masih → terima saja (draft, Gyss bisa edit) — JANGAN over-engineer.
- GPS/EXIF TIDAK dikirim ke model — caption murni dari pixel. (Lokasi dipakai Story Agent dari label manual saja.)

### §2.4 Metrics (observasi)
`done rate ≥ 90%` · `avg cost/foto ≤ Rp 60` · `% caption yang diedit Gyss` (sinyal kualitas — bukan KPI dia; >80% diedit = prompt perlu bump).

---

## §3. A2 — STORY AGENT (P2 — DIBANGUN HANYA SETELAH GATE C1 PASS)

### §3.1 Job Statement
> Dari caption-caption satu sesi, rangkai narasi pembuka 3-5 kalimat bahasa Indonesia yang terasa seperti tulisan di halaman pertama album — draft yang Gyss bisa pakai, edit, atau abaikan.

### §3.2 Kontrak

| Aspek | Spesifikasi |
|---|---|
| Input | judul sesi + `location_label` (manual) + list caption (prioritas `caption_user` > `caption_ai`) + babak waktu (EXIF cluster, gap > 45 mnt = babak baru) |
| Model | Llama 3.x text-only Workers AI (TIDAK kirim foto — teks dari teks; murah & cukup) |
| Prompt | id-ID: "Tulis narasi pembuka album 3-5 kalimat, hangat, orang pertama netral, tanpa melebih-lebihkan, tanpa emoji" + babak |
| Output | `stories.narrative_ai` + `generated_at` |
| Trigger | tombol manual "✨ buatkan cerita" di story page (P2 default); auto-on-close = setting opt-in |
| Budget | pool sama Rp 25K/bln; est ~Rp 50-100/narasi |
| Idempoten | regenerate = replace `narrative_ai` HANYA jika `narrative_user IS NULL`; kalau sudah ada edit manusia → tombol regenerate disembunyikan |

### §3.3 Guardrails
- DILARANG menyebut nama orang di foto (T4-adjacent) — prompt eksplisit: "jangan menebak identitas atau nama orang".
- DILARANG halusinasi tempat: hanya boleh menyebut lokasi kalau `location_label` ada.
- Label UI: "draf AI ✎" persis pola caption (08-DS §7) — tidak pernah menyamar sebagai tulisan Gyss.

---

## §4. A3 — PURGE AGENT (CORE — ZERO AI, TAPI PALING SERIUS)

### §4.1 Job Statement
> Tepati janji 30-hari: yang Gyss hapus, benar-benar hilang; yang dia withdraw, benar-benar musnah — dan setiap pemusnahan tercatat.

### §4.2 Kontrak

| Aspek | Spesifikasi |
|---|---|
| Trigger | cron 03:00 WIB harian + manual `POST /api/admin/purge/run` |
| Scope harian | semua row `deleted_at IS NOT NULL AND deleted_at < now-30d` di photos/sessions/hobbies/share_links/stories |
| Aksi per foto | R2 delete orig + thumb → D1 hard delete row → log agregat |
| Mode withdraw (consent revoke) | scope = SEMUA data user → export-all dulu (tawarkan), lalu purge TOTAL ≤ 30 hari sejak revoke (Appendix C) → `consent_log: purge_completed` |
| Urutan | R2 dulu baru D1 (kalau crash di tengah: row D1 yatim lebih baik daripada object R2 yatim tak terindeks) |
| Batch | 100 object/run, sisanya run besok (cukup untuk skala 1 user) |
| Logging | `consent_log` event `purge_completed` + detail JSON {counts} — TANPA menyimpan ulang konten yang dihapus |

### §4.3 Guardrails
- **Dry-run mode WAJIB di run pertama produksi** (`?dry=1` → hitung & list key, zero delete) — diverifikasi manual sebelum cron live (06-PLAYBOOK §5).
- Purge TIDAK menyentuh row dengan `deleted_at IS NULL`. Query di-test dengan assert count sebelum delete.
- Export zip di `export/` punya lifecycle R2 7 hari — bukan tugas agent ini (lifecycle rule bucket).

---

## §5. SHARED INFRASTRUCTURE KONTRAK (lib/ — L2 reusable, 03-MEMO §2)

| Modul | Dipakai | Kontrak |
|---|---|---|
| `lib/llava-caption.ts` | A1 | `captionPhoto(bytes, promptV): {caption, tags} \| BudgetSkip \| Failure` — stateless, budget guard inside |
| `lib/ai-budget.ts` | A1, A2 | `checkAndReserve(month, estCost): boolean` + `commit(actualNeurons)` — D1 ai_budget table |
| `lib/purge-job.ts` | A3 | `purgeExpired(db, r2, opts{dryRun, batch})` — zero CaptureKas import, reusable semua sibling PDP |
| `lib/exif-cluster.ts` | A2 | `clusterByGap(photos, gapMin=45): Babak[]` — pure function |

Aturan: modul lib TIDAK mengimpor apa pun dari `src/` CaptureKas — siap di-copy ke BarberKas/ArtKas/PaceLokal tanpa edit.

---

## §6. BUDGET LEDGER GABUNGAN (T8 enforcement, semua agent)

```
Cap bulanan: Rp 25.000 (Workers AI total, A1+A2)
Estimasi beta normal: 120 foto × Rp 30-60 = Rp 3.6-7.2K (A1)
                     + 4-8 narasi × Rp 100   = Rp 0.4-0.8K (A2, P2)
Headroom: > 3x — cap hampir mustahil tersentuh KECUALI bug loop.
Proteksi bug-loop: drain max 1 run/hari + batch 30 + reserve-before-call.
```

D-1 honest: risiko biaya riil bukan dari usage Gyss, tapi dari **bug retry-loop buatan Reza**. Reserve-before-call + max-run-per-day = pagar utamanya.

## §7. FAILURE MODES MATRIX (lintas agent)

| Failure | Dampak user (Gyss) | Degrade path |
|---|---|---|
| Workers AI down | caption "lagi ditulis pelan-pelan" lebih lama | queue tetap antri, drain besok; ZERO error screen |
| Budget habis | copy 08-DS: "jatah caption AI bulan ini penuh — fotomu aman" | caption manual selalu jalan |
| LLaVA output sampah | caption draft aneh, Gyss edit/abaikan | % edit termonitor → prompt bump |
| Purge crash di tengah | tidak terlihat user | re-run idempoten besok; alert log Reza |
| Cron worker mati | caption tertunda | manual `POST /api/admin/cron/drain` (CRON_KEY) |

**Prinsip**: tidak ada failure mode agent yang boleh menghasilkan layar error di depan Gyss. Semua degrade = senyap + copy hangat.

## §8. BRUTAL HONEST EPILOGUE

1. Tiga agent ini totalnya < 500 baris kode. Kalau lebih, ada yang salah.
2. Agent paling penting bukan yang AI (A1/A2) tapi **A3 Purge** — karena itu satu-satunya yang menjaga janji ke Gyss. AI boleh jelek; janji tidak boleh.
3. Godaan terbesar fase P2 = "sekalian bikin agent rekomendasi/insight mingguan". Itu = notifikasi = pressure = pelanggaran 02-SD §3.1. JANGAN.

**Lanjut ke**: `09-CAPTUREKAS-AaaS-TODO-CHECKLIST-v0.1.md`
