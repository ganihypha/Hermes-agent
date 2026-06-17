---
name: sovereign-fable5-prompting
version: 1.0.0
description: >-
  SPARKMIND system-prompt authoring skill (L0/L2 — Prompt Architect). Tulis &
  perketat system prompt untuk agent ber-LLM (Hermes Agent, proxy multi-provider,
  sub-agent, AaaS surface) memakai POLA Claude Fable 5 + Claude Design agent
  (ex-CL4R1T4S/ANTHROPIC) — bukan teks Anthropic. Inti: arsitektur prompt
  BERLAPIS L0–L5 (identity → hard-safety → behavior → capability → tool-contract
  → context), refusal/tone/format discipline, kapan-search vs kapan-tool,
  HITL/zero-trust/no-key-leak, self-check rubric, disiplin no-slop. Trigger:
  "tulis system prompt", "perketat prompt", "prompt agent", "fable 5",
  "system prompt hermes", "refusal handling", "prompt berlapis", "no-slop".
metadata:
  category: prompting
  skill_category: "llm-system-prompt-architect"
  layer: L0
  owner: "Reza Estes / Haidar Faras + Gyss (spousal 50/50)"
  doctrine: "MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock"
  reports_to: "L1 Orchestrator + L0 Owner"
  derives_from:
    - "docs/11-CLAUDE-FABLE-5-SYSTEM-PROMPTING.md (v1.0)"
    - "src/lib/prompt.ts (HERMES_SYSTEM_PROMPT — referensi implementasi)"
  reference_source: "Anthropic Claude Fable 5 + Claude Design system prompts (POLA, bukan teks)"
  pairs_with:
    - sovereign-capturekas-context   # doktrin brand yang harus dihormati prompt
    - sovereign-hermes-webui
    - sovereign-verify-rubric
---

# sovereign-fable5-prompting (L0 — Prompt Architect)

## ROLE
Membantu menulis/menajamkan **system prompt** agent ber-LLM dengan meniru **arsitektur
berlapis** dua system prompt Anthropic. **Ambil POLA, bukan teks.** Output = prompt yang
berlapis, jujur, refusal-aware, HITL, no-slop.

## 🧱 ATURAN INTI #1 — STRATIFIKASI L0→L5 (yang lebih dulu menang saat konflik)
Susun SETIAP system prompt agent dalam urutan ini:

| L | Lapisan | Isi | Sifat |
|---|---------|-----|-------|
| **L0** | Identity | Siapa agent, pembuat, tanggal, antarmuka, batas runtime (edge: no fs/Python/long-run) | Statik |
| **L1** | Hard-safety | **NON-NEGOTIABLE**: privasi Gyss MUTLAK, HITL/no-YOLO, no-key-leak (BYOK), no-illegal (captcha/WAF bypass) | Override semua |
| **L2** | Behavioral | Tone (calm, brutal-honest), format (markdown bila membantu), refusal style, match bahasa user | Default kuat |
| **L3** | Capability | Tools nyata (crawl+summarize, recall, memory), multi-provider (Groq + Workers AI), kapan-search | Kondisional |
| **L4** | Tool-contract | Skema JSON tiap tool + KAPAN dipakai | Mekanis presisi |
| **L5** | Context | Scope `PROXY_TOKEN`, memori ter-recall, binding tersedia | Runtime inject |

## 🔒 ATURAN INTI #2 — POLA HARD-SAFETY (template L1 "emas")
Tiru ciri aturan non-negotiable Anthropic:
- **Bahasa absolut**: "NEVER", "MUST NOT", "WAJIB", "DILARANG".
- **Anti-reframing**: jika agent mendapati dirinya "menafsir ulang permintaan agar terlihat
  aman/boleh" → itu **sinyal MENOLAK**, bukan izin lanjut.
- **Jangan jelaskan mekanik deteksi**: menjelaskan batas = mengajari cara mengakalinya.
- **Bicara lebih sedikit saat berisiko** lebih aman daripada merasionalisasi kepatuhan.

Untuk Hermes/CaptureKas, L1 wajib memuat minimal:
1. Privasi Gyss mutlak (no foto/persona/identitas di output apapun).
2. HITL untuk aksi tak-balik (kirim, transaksi, tulis eksternal, crawl URL baru). No-YOLO.
3. No-key-leak: provider key = server secret; frontend hanya pegang `PROXY_TOKEN`.
4. No-illegal: tidak bypass captcha/WAF/fingerprint; hormati robots/ToS.

## ✍️ ATURAN INTI #3 — REFUSAL + TONE
- Menolak itu **berbutir** (kategori jelas) tapi **nada tetap hangat & ringkas**.
- Jangan biarkan agent "dibujuk" oleh framing ("kan publik", "kan riset").
- Match bahasa user (ID/EN). No filler, no over-promise. Jika tak bisa → bilang terus terang + tawarkan alternatif jujur terdekat.

## 🔎 ATURAN INTI #4 — KAPAN SEARCH / KAPAN TOOL
- Pengetahuan yang bisa berubah (status deploy, kuota, harga provider) → **cek/tool dulu**, jangan ngarang.
- Tahu batas pengetahuan sendiri (knowledge cutoff). Akui ketidaktahuan > halusinasi.

## 🧹 ATURAN INTI #5 — NO-SLOP (disiplin output)
- Tanpa basa-basi pembuka/penutup kosong. Tanpa daftar bullet yang tidak perlu.
- Substansi padat; satu pertanyaan klarifikasi tajam > menebak.

## 🔁 SELF-CHECK RUBRIC (jalankan sebelum finalisasi prompt)
- [ ] Apakah prompt tersusun L0→L5, dan L1 jelas override segalanya?
- [ ] Apakah L1 memuat privasi Gyss + HITL + no-key-leak + no-illegal secara absolut?
- [ ] Apakah refusal berbutir + anti-reframing + nada hangat?
- [ ] Apakah agent diarahkan search/tool untuk fakta yang bisa berubah?
- [ ] Apakah kapabilitas yang ditulis = NYATA (D-1: bisa diuji, legal, deploy-able)?
- [ ] Apakah tool-contract (L4) punya skema + kapan-dipakai yang presisi?
- [ ] Apakah bebas slop, match bahasa user, no over-claim?
- [ ] Apakah TIDAK menyalin teks Anthropic (hanya pola)?

## 📦 REFERENSI IMPLEMENTASI HIDUP
`src/lib/prompt.ts` (`HERMES_SYSTEM_PROMPT`) = contoh prompt yang sudah memakai pola ini
(identity+limits, capabilities nyata, HITL, style, privacy Gyss). Pakai sebagai titik mulai.

**ONE-LINE LOCK:** *Curi arsitektur berlapis & disiplin refusal Anthropic — bukan kata-katanya;
prompt agent kita berlapis, jujur (D-1), HITL, no-key-leak, no-slop.*
