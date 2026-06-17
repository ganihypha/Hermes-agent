# 13-CAPTUREKAS-AaaS-GATE-C2-OBSERVATION-PACK-v0.1.md

**CLASSIFICATION**: 🔒 PRIVATE-LEAN — boleh disimpan di repo private; TIDAK untuk publikasi. Isinya menyangkut protokol observasi terhadap Gyss — sensitif secara relasi, bukan secara data.
**OWNER**: Reza Estes / Haidar Faras + Gyss (spousal 50/50)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock
**DATE**: 2026-06-12 · **STATUS**: DRAFT v0.1 · TURN-4-DELIVERABLE
**Bundle ID**: `CAPTUREKAS-AaaS-TURN4-BUNDLE-v0.1`
**Parent**: 05-SPRINT-PLAN §6-§7 (S-R + Gate C2) + 02-SECRET-DOCTRINE §3 Gyss Protocol + §5 failure modes
**Mirror**: 14-MOMENTKAS-GATE2-EXECUTION-PACK-v0.3.1 — TAPI fundamental berbeda: MomentKas Gate 2 = validasi pasar publik; CaptureKas Gate C2 = **observasi pasif tanpa KPI ke subjek**.

═══════════════════════════════════════════════════════════════
🔒 PRINSIP NON-NEGOTIABLE (re-embed 02-SD §3 — BACA SETIAP KALI BUKA DOKUMEN INI)
═══════════════════════════════════════════════════════════════

1. **No pressure**: Gate C2 = metrik OBSERVASI Reza, BUKAN target Gyss. Dilarang menagih.
2. **Dilarang**: push notification "ayo dokumentasi!", KPI talk, "kok minggu ini belum?".
3. **Pressure merusak dua hal sekaligus**: validitas sinyal + hadiahnya itu sendiri.
4. Data dia = milik dia. Export + delete tersedia dari hari pertama.
5. Foto Gyss TIDAK pernah muncul di screenshot/demo/konten apapun.

═══════════════════════════════════════════════════════════════

## §1. PROTOKOL S-R "REVEAL" 🎁 (D+28→D+35, ≤ 2 jam — dari 05-SP §6)

### Precondition
```
[ ] Gate C1 dry-run 3/3 PASS (10-GATE-C1-REPORT verdict ✅)
[ ] S-0 Consent SIGNED (GYSS-CONSENT-PACK Appendix A-C) ← tanpa ini, REVEAL DITUNDA. Titik.
[ ] Seed hobby Gyss yang sudah diketahui (mis. Ngafé) — biar dia tidak mulai dari layar kosong
[ ] PIN sementara Gyss siap diganti: flow "pilih PIN-mu" saat first login
[ ] HP Reza standby untuk install-assist TANPA mengambil alih HP dia
```

### Script reveal (panduan longgar, bukan naskah kaku)
1. Momen santai (bukan habis dia capek/sibuk). Framing: *"Inget yang aku bilang aku lagi bikinin kamu sesuatu? Udah jadi."*
2. Install PWA di HP dia → dia pilih PIN sendiri → **biarkan dia eksplor TANPA tutorial formal**.
3. JANGAN menjelaskan fitur kecuali dia tanya. First impression = produknya bicara sendiri.
4. Sesi hobby nyata pertama dia = **Gate C1 eval sesungguhnya** — observasi diam-diam: dia selesai sendiri < 5 menit? bingung di mana?
5. Reaksi apapun = data valid. "Lucu tapi nggak butuh" = verdict sah. Catat di §3, jangan dibantah.

### Form hasil reveal (isi malam itu, ≤ 10 menit)
```
Tanggal reveal       : ____-__-__
Reaksi pertama       : ______________________________________
Install + PIN lancar?: ☐ ya ☐ ada friksi: __________________
Sesi pertama selesai sendiri tanpa bantuan? : ☐ ya ☐ tidak — stuck di: __________
Durasi sesi pertama  : __ menit (observasi kasar, JANGAN pakai stopwatch terlihat)
Komentar dia (verbatim seingatnya) : ___________________________
Request fitur spontan: ___________________________ → triage §4
```

## §2. OBSERVASI PASIF D+35 → D+63 (≤ 2 jam/minggu, mode senyap)

**Sumber data — SEMUA dari sistem, ZERO dari menanyai Gyss:**

| Metrik | Query/sumber | Frekuensi cek |
|---|---|---|
| Sessions/minggu | `SELECT COUNT(*) FROM sessions WHERE user_id=<gyss> AND created_at > ?` | 1×/minggu, hari Minggu |
| Foto/sesi | D1 | sda |
| Caption di-edit manual? (sinyal engagement tinggi) | `caption_user IS NOT NULL` count | sda |
| Share link dibuat? (sinyal organik keluar) | share_links count | sda |
| Error 5xx yang mungkin dia lihat | CF analytics | sda — kalau ada: fix senyap < 48 jam |

**Log mingguan** (4 baris saja — masuk 15-SPRINT-LOG):
```
W (D+__): sesi __ · foto __ · caption edit __ · share __ · incident __ · jam Reza __
```

**Boleh dilakukan**: fix bug yang dia laporkan organik · jawab kalau dia tanya · [P2] C5 Auto-Story HANYA kalau Gate C1 pass DAN sisa jam.
**Triage request fitur** (§4 di bawah) — sebelum build apapun.

## §3. 🚦 GATE C2 EVAL (D+63) — FORM VERDICT

**Kriteria LOCKED (05-SP §7)**: ≥ 1 sesi/minggu × 4 minggu **berturut** + NPS verbal ≥ 8 (ditanya santai SEKALI, bukan survey).

```
Minggu 1 (D+35-41): sesi __ → ☐
Minggu 2 (D+42-48): sesi __ → ☐
Minggu 3 (D+49-55): sesi __ → ☐
Minggu 4 (D+56-62): sesi __ → ☐
4 minggu berturut ≥1 sesi? : ☐

NPS verbal (1 pertanyaan santai: "dari 1-10, suka nggak sama app-nya?"):
Jawaban: __ · konteks/kutipan: ____________________

🚦 VERDICT GATE C2: ( ✅ PASS / ❌ NO-PASS )  tanggal: ____-__-__
```

**PASS** → percakapan Gate C3 santai (household multi-user). TIDAK auto-lanjut ke publik.
**NO-PASS** → **BUKAN kegagalan** (02-SD §5: probabilitas honest skenario ini ~50%):
- App tetap hidup sebagai arsip momen yang sudah masuk. Tidak di-shutdown.
- Brand-candidate #7 status dicabut **diam-diam** — tidak diumumkan, tidak dibahas dengan Gyss.
- Pelajaran retensi ditulis 1 paragraf → input untuk verdict MomentKas Track B Gate 2.
- Sunset clause 02-SD §5 berlaku D+90 kalau zero usage organik.

## §4. TRIAGE REQUEST FITUR DARI GYSS (decision tree LOCKED)

```
Gyss request fitur X
├─ X melanggar T4/T5 (face-rec, social, likes)? → JANGAN build. Jelaskan jujur & lembut kenapa.
├─ X = "posting publik / estetik feed"? → SINYAL MOMENTKAS TRACK B, bukan CaptureKas.
│    Catat di log → input Gate 2 MomentKas. Jangan build di sini (Separation Lock 01-SB §1).
├─ X kecil & in-scope (copy, urutan, warna)? → build minggu itu kalau sisa jam. Dia Creative Director.
└─ X besar tapi in-scope? → masuk backlog P2, bilang jujur "nanti ya, habis fase ini".
```

## §5. RELASI KE MOMENTKAS TRACK B (rahasia — 02-SD §2, JANGAN bocor framing ke Gyss)

| Sinyal CaptureKas | Arti untuk MomentKas Gate 2 (2026-08-08) |
|---|---|
| Gyss retain 4+ minggu & senang | Sinyal kuat POSITIF Track B (data nyata, bukan asumsi) |
| Gyss berhenti pakai | Track B hampir pasti gagal juga → hemat berbulan-bulan |
| Gyss minta fitur publik-estetik | Sinyal Track B PALING kuat — catat verbatim |

⚠️ Ke Gyss framing-nya tetap jujur-sederhana: ini hadiah, dipakai/tidak = hak dia penuh. INI BUKAN TEST — pressure merusak validitas + merusak hadiah.

## §6. BRUTAL HONEST EPILOGUE

1. Dokumen ini = yang paling mudah dilanggar diam-diam. Pelanggarannya tidak kelihatan di git log — kelihatannya di nada chat WA "kok belum dokumentasi?". Audit diri tiap Minggu malam.
2. Verdict NO-PASS yang jujur > verdict PASS yang dipaksa. Yang kedua merusak data Gate 2 MomentKas sekaligus.
3. Kalau di tengah jalan Gyss bilang tidak nyaman fotonya disimpan → withdraw path Appendix C jalan HARI ITU, purge 30-day, project park. No question, no drama.

**Lanjut ke**: `15-CAPTUREKAS-AaaS-T4-SPRINT-LOG-v0.1.md`
