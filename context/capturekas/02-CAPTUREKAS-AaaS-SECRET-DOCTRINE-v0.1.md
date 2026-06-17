# 02-CAPTUREKAS-AaaS-SECRET-DOCTRINE-v0.1.md

**CLASSIFICATION**: 🔒 PRIVATE-INTERNAL — TIDAK untuk publikasi, TIDAK untuk landing page, TIDAK untuk pitch eksternal.
**OWNER**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · CANONICAL
**Bundle ID**: `CAPTUREKAS-AaaS-TURN1-BUNDLE-v0.1`

═══════════════════════════════════════════════════════════════
§0. KENAPA DOKUMEN INI ADA
═══════════════════════════════════════════════════════════════

Strategic Brief (01) = public-safe. Dokumen ini = **niat sebenarnya**, ditulis brutal honest supaya 6 bulan dari sekarang kita tidak menipu diri sendiri tentang "kenapa CaptureKas dibikin".

═══════════════════════════════════════════════════════════════
§1. THE REAL WHY (BRUTAL HONEST, 3 LAPIS)
═══════════════════════════════════════════════════════════════

**Lapis 1 — Permukaan (yang ditulis di brief):**
"Hobby photo documentation = gap pasar yang feasible di stack Cloudflare."
→ Benar, tapi bukan alasan sebenarnya.

**Lapis 2 — Honest:**
**CaptureKas = hadiah untuk Gyss.** Dia suka foto-foto, apalagi saat menjalani hobby-nya. Foto-fotonya berserakan di camera roll dan momen-momen itu praktis hilang. Reza ingin membuat tempat di mana momen-momen Gyss tertata, terhormat, dan bisa dinikmati ulang — **oleh dia, untuk dia**. Kalau tidak pernah jadi bisnis: TIDAK APA-APA. Itu bukan kegagalan.

**Lapis 3 — Strategis (kenapa tetap ditulis sebagai brand-candidate):**
1. **R&D bayangan untuk ekosistem**: CaptureKas memaksa kita membangun & menguasai pola *photo ingest → R2 → LLaVA enrichment → story rendering* yang reusable untuk SEMUA sibling (BarberKas before-after gallery, ArtKas portfolio, PaceLokal dokumentasi UMKM, MomentKas QC viewer).
2. **Beta-of-1 = riset retensi termurah di dunia**: 1 user yang jujur (istri sendiri, veto power penuh) >> 100 user anonim.
3. **Optionality**: KALAU (huruf besar) Gyss retain 4+ minggu dan organik bilang "temenku mau pakai", baru ada percakapan brand. Tanpa itu, CaptureKas selamanya household tool — dan tetap bernilai.

**Anti-self-deception clause**: Dilarang menulis proyeksi revenue CaptureKas di dokumen manapun sebelum Gate C3. Angka revenue imajiner = doctrine violation.

═══════════════════════════════════════════════════════════════
§2. POSISI DALAM EKOSISTEM SPARKMIND (PETA RAHASIA)
═══════════════════════════════════════════════════════════════

```
SparkMind Sovereign
├── #1 ArtKas        (art commerce)
├── #2 BarberKas     (PRIMARY ATTENTION — v8.0 paying gate) ⭐
├── #3 KuratorKas    (fashion curation)
├── #4 PaceLokal     (UMKM lokal)
├── #5 Nurani        (…)
├── #6 MomentKas     (AI photo PRODUCE — Track A ACTIVE, Track B GATED)
└── #7? CaptureKas   (photo CAPTURE/CURATE — candidate, gift-first) ← INI
```

**Aturan prioritas absolut (jangan pernah dilanggar):**
1. BarberKas paying gate > segalanya.
2. MomentKas Gate 1 (render ≥85%, deadline 2026-07-08) > CaptureKas build.
3. CaptureKas = sisa waktu, ≤ 5 jam/minggu, mode senang-senang-tapi-rapi.

**Hubungan rahasia CaptureKas ↔ MomentKas Track B:**
CaptureKas diam-diam = **de-risking Track B**. Kalau Gyss ternyata cinta mendokumentasikan momennya secara privat di CaptureKas, itu sinyal kuat (data nyata, bukan asumsi) untuk keputusan Gate 2 Track B nanti. Kalau dia tidak pakai CaptureKas → Track B hampir pasti juga akan gagal → kita hemat berbulan-bulan. **Tapi ini TIDAK BOLEH dibilang ke luar sebagai "test"** — ke Gyss, framing-nya jujur saja: ini hadiah, dipakai atau tidak sepenuhnya hak dia, no pressure. (Justru pressure = merusak validitas sinyal + merusak hadiahnya.)

═══════════════════════════════════════════════════════════════
§3. GYSS PROTOCOL (PALING PENTING DI DOKUMEN INI)
═══════════════════════════════════════════════════════════════

1. **No pressure rule**: Tidak ada KPI yang dibebankan ke Gyss. Gate C2 (1 sesi/minggu) = metrik OBSERVASI kita, bukan target dia. Jangan pernah menagih "kok belum dokumentasi sesi minggu ini?"
2. **Data dia = milik dia**: export-all (zip foto + JSON) tersedia dari hari pertama. Delete = hard delete.
3. **Veto tanpa debat**: Gyss bilang tidak suka nama/warna/fitur → ganti. Dia Creative Director, bukan "user yang dikelola".
4. **Privasi absolut**: foto Gyss TIDAK pernah muncul di demo, screenshot README, pitch, atau konten apapun. Demo pakai foto dummy/stok kita sendiri.
5. **Konsen berlapis & revocable** (Appendix A brief 01) — dan setiap perubahan scope yang menyentuh datanya = re-konsen.
6. **Surprise protocol**: kalau memungkinkan, T3 MVP di-reveal sebagai hadiah jadi (bukan "tolong test app aku") — first impression = sesi hobby nyata pertama dia, bukan onboarding form.

═══════════════════════════════════════════════════════════════
§4. TECHNICAL DOCTRINE (KEPUTUSAN YANG SUDAH DIKUNCI, JANGAN DEBAT ULANG)
═══════════════════════════════════════════════════════════════

| # | Lock | Alasan |
|---|---|---|
| T1 | Web PWA, bukan native app | Zero app-store friction, stack kita, install-to-homescreen cukup |
| T2 | Client-side resize sebelum upload (max 1600px, ~85% JPEG) | R2 + AI cost mikro; foto original tetap di HP Gyss (dia tidak kehilangan apapun) |
| T3 | LLaVA caption bahasa Indonesia, editable | AI = draft, manusia = final. Caption AI tidak pernah overwrite edit manual |
| T4 | NO face recognition, NO auto-face-grouping fase 1 | Sensitivitas PDP + tidak perlu untuk JTBD inti |
| T5 | NO social graph, NO komentar, NO likes — selamanya di core | Anti-BeReal-decline; produk ini arsip, bukan panggung |
| T6 | Share link = secret URL per-sesi, revocable, default OFF | Satu-satunya pintu keluar konten, dikontrol penuh |
| T7 | Schema D1 mengikuti pola MomentKas (id TEXT ulid, created_at, soft-delete + purge job) | Konsistensi ekosistem, purge 30-day enforceable |
| T8 | Budget hard cap: Workers AI ≤ Rp 25K/bln, R2 ≤ 5GB beta | Sibling budget discipline |

═══════════════════════════════════════════════════════════════
§5. FAILURE MODES & EXIT (DITULIS SEBELUM MULAI, BIAR TIDAK BAPER)
═══════════════════════════════════════════════════════════════

| Skenario | Probabilitas honest | Respon |
|---|---|---|
| Gyss pakai 1-2x lalu berhenti | **~50%** | BUKAN kegagalan project. App tetap jadi arsip momen yang sudah masuk. Brand-candidate dicabut diam-diam. Pelajaran retensi dicatat untuk Track B verdict |
| Gyss pakai rutin & senang | ~30% | Gate C2 pass → percakapan santai soal Gate C3 (multi-user household). TIDAK auto-lanjut ke publik |
| Gyss minta fitur yang melanggar Separation Lock (mis. posting publik estetik) | ~15% | Itu sinyal Track B MomentKas, bukan CaptureKas. Catat sebagai input Gate 2 MomentKas, jangan build di sini |
| Reza kebablasan > 5 jam/minggu | ~40% 😅 | Audit mingguan git log. 2 minggu berturut over → freeze 1 minggu |
| Scope creep jadi "Instagram private" | selalu mengintai | Re-read §4 T5. Veto diri sendiri |

**Sunset clause**: kalau D+90 tidak ada Gate C2 pass DAN tidak ada penggunaan organik → repo di-archive, R2 di-export ke AI Drive (1 zip), subdomain dilepas. Tidak ada drama.

═══════════════════════════════════════════════════════════════
§6. ONE-LINE CREED
═══════════════════════════════════════════════════════════════

> **"CaptureKas dibangun supaya momen-momen kecil Gyss tidak hilang — kalau dari situ lahir bisnis, itu bonus; kalau tidak, hadiahnya tetap sampai."**

**Lanjut ke**: `DECISION-MATRIX-Niche-Wedge-CaptureKas-v0.1.md`
