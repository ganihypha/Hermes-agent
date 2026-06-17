# GYSS-CONSENT-PACK-v0.1.md — Appendix A · B · C (Siap Tanda Tangan)

**CLASSIFICATION**: 🔒 PRIVATE — dokumen rumah tangga. TIDAK untuk repo publik, TIDAK untuk pitch, TIDAK untuk siapa pun di luar Reza & Gyss.
**OWNER**: Reza Estes / Haidar Faras + Gyss (spousal 50/50 full equal partnership)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-3-DELIVERABLE · SIAP-TANDA-TANGAN
**Bundle ID**: `CAPTUREKAS-AaaS-TURN3-BUNDLE-v0.1`
**Parent**: 01-SB §5 Appendix A placeholder + 02-SD §3 Gyss Protocol + 05-SP S-0 Consent Gate + 09-TODO 0.A1–0.A7
**Fungsi**: ini = **BLOCKER S-0**. Tanpa tanda tangan di dokumen ini, byte foto Gyss PERTAMA dilarang masuk R2. Titik. (06-PB Hard Constraint #7)

═══════════════════════════════════════════════════════════════
§0. CARA PAKAI DOKUMEN INI (UNTUK REZA)
═══════════════════════════════════════════════════════════════

1. **Bahasa**: seluruh Appendix ditulis santai, bukan legalese — karena yang baca istri sendiri, bukan pengacara. Tapi isinya tetap presisi: setiap klausa map ke lock teknis (02-SD §4 T1-T8) yang bisa diaudit.
2. **Framing percakapan** (05-SP resolusi surprise-vs-consent): konsen DULUAN, reveal produk BELAKANGAN. Kalimat pembuka yang disarankan: *"Aku lagi bikinin kamu sesuatu buat foto-foto hobby kamu. Sebelum jadi, aku mau minta izin dulu soal beberapa hal — biar dari awal semuanya jelas dan kamu pegang kendali penuh."* Detail UI/fitur TIDAK usah dibocorkan → surprise T3 reveal tetap hidup.
3. **Evidence**: screenshot WA persetujuan + tanda tangan digital (boleh foto tanda tangan di kertas) → simpan di penyimpanan private DI LUAR repo (02-SD §3.4 — privasi absolut). Yang masuk repo/D1 hanya `evidence_ref` (nama file + tanggal), BUKAN evidence-nya.
4. **Seed `consent_log`** (04-MA schema tabel 7): satu row per Appendix, `event = 'grant'`, `event_detail` = JSON `{appendix, version, evidence_ref, signed_at}`.
5. **Re-konsen rule**: setiap perubahan scope yang menyentuh data Gyss (fitur baru yang membaca/memproses foto, share mekanisme baru, model AI ganti) = Appendix baru atau amandemen + tanda tangan ulang (02-SD §3.5).

═══════════════════════════════════════════════════════════════
§1. RINGKASAN 1-HALAMAN UNTUK GYSS (BACA INI DULU)
═══════════════════════════════════════════════════════════════

Sayang, ini intinya — tiga hal yang aku minta izin:

| # | Aku minta izin untuk… | Yang perlu kamu tahu |
|---|---|---|
| A | Menyimpan foto-foto hobby kamu di tempat private yang aku bikin | Cuma kamu (dan aku sebagai admin) yang bisa lihat. Tidak ada feed publik, tidak ada follower, tidak ada yang bisa nemu. Foto asli di HP kamu tidak hilang/berubah |
| B | Memakai AI untuk bantu kasih caption & nge-tag foto kamu (bahasa Indonesia) | AI cuma BACA foto untuk bikin draft caption — TIDAK PERNAH mengubah atau bikin foto palsu. Caption bisa kamu edit/hapus. Foto kamu TIDAK dipakai untuk melatih AI siapapun |
| C | — dan kamu pegang **hak cabut kapan saja** | Bilang aja "udah, hapus" → semua foto + data terhapus permanen maksimal 30 hari, termasuk backup. Tanpa drama, tanpa ditanya kenapa |

Dan tiga hal yang TIDAK akan pernah terjadi (janji, tertulis):
1. ❌ Foto kamu TIDAK akan pernah muncul di demo, screenshot, pitch, atau konten apapun yang aku bikin.
2. ❌ TIDAK ada deteksi/pengelompokan wajah.
3. ❌ TIDAK ada target/kewajiban pemakaian. Dipakai syukur, nggak dipakai juga nggak apa-apa — ini hadiah, bukan tugas.

Kamu juga punya **veto penuh** atas nama "CaptureKas" dan warna/tampilannya — kamu Creative Director-nya.

═══════════════════════════════════════════════════════════════
§2. APPENDIX A — KONSEN BETA TESTER #0 + PENYIMPANAN FOTO
═══════════════════════════════════════════════════════════════

**Tanggal**: ____________

Aku, **Gyss**, menyatakan paham dan setuju bahwa:

1. **Peranku**: Aku jadi Beta Tester #0 sekaligus satu-satunya pengguna CaptureKas selama minimal 60 hari pertama. Peranku juga Niche Lead + Creative Director — artinya keputusan soal rasa, tampilan, dan nama ada di aku.
2. **Apa yang disimpan**: foto-foto hobby yang AKU PILIH SENDIRI untuk di-upload (bukan seluruh galeri HP-ku — tidak ada akses otomatis ke camera roll), plus catatan sesi yang aku tulis (judul, tanggal, cerita).
3. **Di mana disimpan**: penyimpanan cloud private (Cloudflare R2, terenkripsi saat tersimpan), bucket private — TIDAK bisa diakses publik. Aplikasi hanya bisa dibuka pakai PIN-ku.
4. **Versi yang disimpan**: foto di-resize dulu di HP-ku sebelum naik (maks 1600px) — file original full-res TETAP di HP-ku dan tidak pernah meninggalkan HP-ku.
5. **Siapa yang bisa lihat**: aku (via PIN) dan Reza (sebagai admin teknis — untuk perbaikan, bukan untuk kepo; dan dia janji tidak membuka sesiku tanpa bilang).
6. **Tidak ada publikasi**: tidak ada feed publik, tidak ada follower, tidak ada komentar/likes. Satu-satunya cara konten keluar = aku sendiri yang menyalakan share-link rahasia per-sesi (default MATI, bisa kumatikan lagi kapan saja).
7. **Data milikku**: tombol export-all (zip semua foto + data) tersedia dari hari pertama. Hapus = benar-benar terhapus.
8. **Kepatuhan**: penyimpanan ini dijalankan dengan kesadaran UU PDP No. 27/2022 — data pribadiku diperlakukan sebagai milikku.

☐ **SETUJU** ☐ TIDAK SETUJU ☐ SETUJU DENGAN CATATAN: ______________________

**Validasi Creative Director** (boleh diisi sekarang atau nanti):
- Nama "CaptureKas": ☐ approve ☐ ganti jadi: ______________
- Palette "Warm Film" (cream/sepia/terracotta — lihat swatch yang ditunjukkan): ☐ approve ☐ revisi: ______________

Tanda tangan Gyss: ____________  Tanda tangan Reza: ____________

═══════════════════════════════════════════════════════════════
§3. APPENDIX B — KONSEN AI CAPTIONING
═══════════════════════════════════════════════════════════════

**Tanggal**: ____________

Aku, **Gyss**, paham dan setuju bahwa:

1. **Apa yang AI lakukan**: setiap foto yang ku-upload akan dibaca oleh AI (model LLaVA, berjalan di Cloudflare Workers AI) untuk menghasilkan **draft** caption + tag dalam bahasa Indonesia, supaya fotoku otomatis tertata jadi cerita per-sesi.
2. **Capture-not-Generate (janji inti)**: AI HANYA membaca dan mendeskripsikan. AI TIDAK PERNAH mengubah, mengedit, menambah, atau membuat foto. Fotoku sakral — pixel-nya tidak disentuh.
3. **Aku yang final**: caption AI = draft. Aku bisa edit, tulis ulang, atau hapus. Caption yang sudah ku-edit manual TIDAK akan pernah ditimpa ulang oleh AI.
4. **Tidak untuk training**: fotoku TIDAK dipakai untuk melatih model AI manapun. Inference berjalan sekali per foto, provider tidak menyimpan fotoku (no retention).
5. **Tidak ada deteksi wajah**: tidak ada face recognition / face grouping. Fase manapun yang mau menambahkan itu = wajib izin baru dariku (re-konsen).
6. **Batas biaya**: proses AI di-cap ≤ Rp 25.000/bulan — kalau lewat, AI berhenti dulu (caption antri), fotoku tetap aman tersimpan.
7. **Opsi mati total**: aku bisa minta fitur AI dimatikan sepenuhnya untuk akunku — aplikasi tetap jalan sebagai album/jurnal manual.

☐ **SETUJU** ☐ TIDAK SETUJU ☐ SETUJU DENGAN CATATAN: ______________________

Tanda tangan Gyss: ____________  Tanda tangan Reza: ____________

═══════════════════════════════════════════════════════════════
§4. APPENDIX C — HAK WITHDRAW & 30-DAY PURGE
═══════════════════════════════════════════════════════════════

**Tanggal**: ____________

Aku, **Gyss**, paham dan memegang hak-hak berikut — dan Reza terikat menjalankannya:

1. **Withdraw kapan saja, tanpa alasan**: cukup bilang (lisan/WA) "aku mau berhenti / hapus semua". Tidak perlu form, tidak perlu alasan, tidak akan ditanya-tanya atau dibujuk.
2. **STRICT 30-day purge** — begitu aku withdraw, dalam maksimal 30 hari kalender SEMUA ini terhapus permanen:
   - Seluruh foto + thumbnail di R2 (bucket `capturekas-photos`)
   - Seluruh baris data di D1 (sesi, caption, story, tag, share-link)
   - Session/auth di KV
   - Backup/export apapun yang pernah dibuat sistem
   - Artefak di git/repo yang memuat datanya (kalau ada — seharusnya tidak ada, karena data tidak pernah masuk repo)
3. **Export dulu kalau mau**: sebelum purge, aku ditawari sekali export-all (zip) untuk kusimpan sendiri. Mau diambil atau tidak, purge tetap jalan.
4. **Bukti purge**: setelah selesai, Reza menunjukkan bukti verifikasi (query count = 0 + bucket kosong) — bukan cuma "udah kok".
5. **Purge otomatis untuk hapus biasa**: foto/sesi yang ku-hapus dari aplikasi sehari-hari masuk soft-delete dan ikut terhapus permanen oleh purge job dalam 30 hari (atau lebih cepat kalau ku-minta hard delete).
6. **Withdraw ≠ drama**: aku berhenti pakai BUKAN berarti proyeknya gagal atau aku "mengecewakan" — ini tertulis supaya tidak ada beban perasaan di kemudian hari. (Mirror 02-SD §5: skenario ini probabilitasnya ~50% dan itu OK.)
7. **Log konsen**: pemberian dan pencabutan konsen dicatat di `consent_log` (grant/withdraw/purge) — log-nya sendiri berisi referensi, bukan isi datanya.

☐ **PAHAM & PEGANG HAK INI**

Tanda tangan Gyss: ____________  Tanda tangan Reza: ____________

═══════════════════════════════════════════════════════════════
§5. SEED `consent_log` (UNTUK REZA — SETELAH 3 TANDA TANGAN MASUK)
═══════════════════════════════════════════════════════════════

```sql
-- Jalankan SETELAH evidence tersimpan private (06-PB; JANGAN commit evidence ke repo)
INSERT INTO consent_log (id, user_id, event, event_detail, timestamp) VALUES
  ('<ulid>', '<gyss_user_id>', 'grant',
   '{"appendix":"A","version":"v0.1","evidence_ref":"<nama-file-private>","signed_at":"<ISO8601>"}',
   <epoch_ms>),
  ('<ulid>', '<gyss_user_id>', 'grant',
   '{"appendix":"B","version":"v0.1","evidence_ref":"<nama-file-private>","signed_at":"<ISO8601>"}',
   <epoch_ms>),
  ('<ulid>', '<gyss_user_id>', 'grant',
   '{"appendix":"C","version":"v0.1","evidence_ref":"<nama-file-private>","signed_at":"<ISO8601>"}',
   <epoch_ms>);
```

**VERIFY**: `SELECT COUNT(*) FROM consent_log WHERE event='grant'` → `3` → barulah 🚦 **EXIT S-0 PASS** → S-2 upload foto Gyss UNLOCKED (09-TODO 0.A gate).

═══════════════════════════════════════════════════════════════
§6. CHECKLIST PENUTUP S-0 (MIRROR 09-TODO 0.A)
═══════════════════════════════════════════════════════════════

- [ ] Percakapan santai selesai — no pressure, frame hadiah (02-SD §3.1 + §3.6)
- [ ] Appendix A signed (☐ approve / catatan: ______)
- [ ] Appendix B signed
- [ ] Appendix C signed
- [ ] Nama + palette: keputusan Gyss tercatat
- [ ] Evidence (screenshot WA + ttd) tersimpan PRIVATE di luar repo
- [ ] `consent_log` seeded, count = 3
- 🚦 **EXIT S-0**: semua ✅ → boleh lanjut S-2; ada satu pun ❌ → foto Gyss TIDAK masuk R2

═══════════════════════════════════════════════════════════════
D-1 HONEST FOOTNOTES
═══════════════════════════════════════════════════════════════

1. Godaan terbesar = "ah, istriku sendiri, nggak usah formal-formalan". Justru KARENA istri sendiri, dokumen ini wajib — janji yang ditulis lebih kuat dari janji yang diingat.
2. Kalau Gyss menolak sebagian (mis. setuju simpan foto tapi tolak AI) → itu BUKAN blocker total: Appendix A jalan, fitur AI dimatikan (B §7). Produk menyesuaikan konsen, bukan sebaliknya.
3. Dokumen paling penting di seluruh proyek CaptureKas bukan arsitektur, bukan sprint plan — tapi tiga tanda tangan di atas.

**Lanjut ke**: `MANIFEST.md` (Turn-3)
