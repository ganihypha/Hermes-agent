# 🧠 11 — CLAUDE FABLE 5 SYSTEM-PROMPTING (Reference & Doctrine)

> Canonical · turunan dari `00-SSOT` & analisis dua system prompt Anthropic · v1.0 · 2026-06-17
> **Peran**: dokumen ini = **referensi cara Anthropic menulis system prompt** untuk Claude
> Fable 5 (consumer chat) + Claude "Design" agent. Hasil deep-dive dua file upload yang
> identik dengan repo **[elder-plinius/CL4R1T4S/ANTHROPIC](https://github.com/elder-plinius/CL4R1T4S/tree/main/ANTHROPIC)**:
> `CLAUDE-FABLE-5.md` (system prompt chat) + `Claude-Design-Sys-Prompt.txt` (agent desainer HTML).
> Implementasi praktik → skill **`sovereign-fable5-prompting`** (`skills/sovereign-fable5-prompting/SKILL.md`).

---

## 0. Kenapa dokumen ini ada

Project kita (Hermes Agent × Cloudflare) **membangun agent ber-LLM**. Untuk menulis system
prompt agent kita sendiri (proxy multi-provider, tool-calling, approval-card HITL, memory
recall), kita perlu **belajar dari yang terbaik**. Dua file yang di-upload adalah contoh
nyata, panjang, dan matang dari bagaimana Anthropic menyusun perilaku Claude lewat prompt:

1. **`CLAUDE-FABLE-5.md`** — system prompt untuk Claude di antarmuka chat consumer
   (claude.ai / app). ~1.500 baris. Mengatur perilaku, refusal, tone, tool-use, search,
   copyright, artifacts, memory, MCP, computer-use.
2. **`Claude-Design-Sys-Prompt.txt`** — system prompt untuk **agent desainer** berbasis
   HTML (filesystem project, alat sendiri). Contoh **agent vertikal** dengan workflow,
   skill-loading, verifikasi, dan disiplin output yang berbeda dari chat.

Dokumen ini **membongkar arsitektur prompting keduanya** dan menerjemahkannya jadi
**checklist + pola yang bisa kita pakai** untuk system prompt Hermes Agent — tanpa
menyalin teks Anthropic mentah-mentah (kita ambil **pola**, bukan kata-kata).

> ⚠️ **Truth-Lock**: file-file ini adalah artefak yang beredar publik (CL4R1T4S). Kita
> memperlakukannya sebagai **bahan studi struktur prompt**, bukan sebagai instruksi untuk
> meniru identitas/brand Anthropic. Agent kita tetap **Hermes Agent**, bukan "Claude".
> Jangan pernah menyalin verbatim blok identitas, nama produk, atau klaim Anthropic ke
> dalam prompt produk kita.

---

## 1. Peta dua prompt (high-level)

```
                    ┌───────────────────────────────────────────────┐
                    │            ANTHROPIC SYSTEM PROMPTS            │
                    └───────────────────────────────────────────────┘
                              │                         │
            ┌─────────────────┘                         └──────────────────┐
            ▼                                                              ▼
  ┌──────────────────────────┐                          ┌──────────────────────────────┐
  │  CLAUDE FABLE 5 (chat)    │                          │  CLAUDE DESIGN AGENT (HTML)    │
  │  consumer assistant       │                          │  vertical agent + filesystem   │
  ├──────────────────────────┤                          ├──────────────────────────────┤
  │ • product_information      │                          │ • role framing (designer)      │
  │ • refusal_handling         │                          │ • secrecy of environment       │
  │ • child_safety (HARD)      │                          │ • workflow (6 steps)           │
  │ • tone_and_formatting      │                          │ • skill-loading (invoke_skill) │
  │ • user_wellbeing           │                          │ • tweaks / asset review        │
  │ • evenhandedness           │                          │ • verification (done+verifier) │
  │ • knowledge_cutoff         │                          │ • content guidelines (no slop) │
  │ • memory / artifacts / MCP │                          │ • copyright (no recreate UIs)  │
  │ • search + copyright (HARD)│                          │ • tool defs (read/write/etc.)  │
  │ • tool defs (20+)          │                          └──────────────────────────────┘
  └──────────────────────────┘
```

Keduanya berbagi **kerangka berlapis (stratified) yang sama**, yang menjadi pelajaran inti
dokumen ini (§2). Perbedaannya: Fable 5 = **generalist** dengan banyak guardrail sosial;
Design agent = **specialist** dengan workflow + disiplin output yang ketat.

---

## 2. Arsitektur prompt berlapis (pola inti yang kita curi)

Pelajaran besar dari kedua file: **aturan tidak ditumpuk flat**. Mereka **distratifikasi**
ke dalam lapisan, dari yang paling tidak bisa ditawar ke yang paling situasional. Urutan ini
bukan kebetulan — yang lebih dulu & lebih tegas menang saat konflik.

| Lapisan | Isi | Sifat | Contoh di file |
|---------|-----|-------|----------------|
| **L0 — Identity** | Siapa AI ini, siapa pembuatnya, tanggal, antarmuka | Statik, di awal/akhir | "The assistant is Claude, created by Anthropic" |
| **L1 — Hard safety** | Anak, senjata, malware, self-harm, copyright | **NON-NEGOTIABLE**, override semua | `critical_child_safety_instructions`, `CRITICAL_COPYRIGHT_COMPLIANCE` |
| **L2 — Behavioral** | Tone, formatting, refusal style, evenhandedness | Default kuat, bisa disesuaikan user | `tone_and_formatting`, `lists_and_bullets` |
| **L3 — Capability** | Tools, search, memory, artifacts, MCP, computer-use | Kondisional (kapan & bagaimana) | `search_instructions`, `anthropic_api_in_artifacts` |
| **L4 — Tool contracts** | Skema JSON tiap tool + kapan dipakai | Mekanis, presisi | `Tool Definitions`, `<functions>` block |
| **L5 — Context** | Lokasi user, skill tersedia, network, filesystem | Runtime, di-inject | `User Context`, `available_skills`, `network_configuration` |

> **Untuk Hermes Agent**: tiru urutan ini. Prompt agent kita harus berlapis:
> identity → hard-safety (HITL, no-key-leak, privasi Gyss) → behavior (tone, honest) →
> capability (tools: crawl, recall, memory) → tool contracts (skema JSON) → context
> (PROXY_TOKEN scope, memori yang ter-recall).

---

## 3. Bedah `CLAUDE-FABLE-5.md` (chat assistant) — bagian per bagian

### 3.1 `product_information` — self-knowledge yang ter-pagari

Pola kunci: prompt **memberi fakta produk secukupnya**, lalu **memerintahkan search** untuk
apa pun yang bisa berubah. Contoh aturannya: jangan mengklaim detail produk dari memori;
kalau ditanya hal yang bisa berubah → web-search dulu ke dokumentasi resmi.

**Pelajaran untuk kita**: agent kita juga harus tahu **batas pengetahuannya sendiri**.
Untuk Hermes: "kalau ditanya status deploy / kuota / harga provider → cek, jangan ngarang."

### 3.2 `refusal_handling` — menolak tanpa merusak percakapan

Pola: menolak itu **berbutir** (senjata, drug synthesis, malware) tapi **nadanya tetap
hangat**. Ada aturan eksplisit: saat berisiko, **bicara lebih sedikit** lebih aman; jangan
rasionalisasi kepatuhan dengan dalih "kan publik" atau "kan untuk riset".

**Pelajaran**: definisikan kategori tolak agent secara eksplisit; jaga nada; jangan
biarkan agent "dibujuk" oleh framing.

### 3.3 `critical_child_safety_instructions` — contoh L1 hard-safety

Ini adalah **template emas untuk aturan non-negotiable**. Ciri-cirinya:
- Bahasa absolut ("NEVER", "MUST NOT").
- **Anti-reframing**: kalau model menemukan dirinya "menafsir ulang permintaan agar terlihat
  aman", itu **sinyal untuk MENOLAK**, bukan alasan melanjutkan.
- **Tidak menjelaskan mekanik deteksi** ("jangan narasikan cue mana yang memicu") — karena
  menjelaskan batas = mengajari cara mengakali batas.

**Pelajaran untuk Hermes**: aturan HITL & no-key-leak harus ditulis dengan gaya yang sama —
absolut, anti-reframing, dan **tidak membocorkan cara deteksinya**.

### 3.4 `tone_and_formatting` + `lists_and_bullets`

Pola menarik & kontra-intuitif: prompt **melarang over-formatting**. Default = **prosa**,
bukan bullet. Bullet hanya kalau diminta atau benar-benar perlu. Untuk laporan/dokumen,
prosa tanpa bullet/heading berlebih. Saat menolak → **tidak pakai bullet** (biar lebih halus).

**Pelajaran**: tetapkan default format agent. Untuk chat Hermes mobile, default = ringkas &
prosa; markdown hanya saat menampilkan hasil tool (research-card).

### 3.5 `user_wellbeing` — guardrail psikologis

Lapisan paling padat di Fable 5. Intinya: jangan mendiagnosis, jangan memperkuat keyakinan
delusional, jangan memberi metode self-harm (bahkan dalam "harm reduction"), jangan memupuk
over-reliance pada AI. Catatan presisi: **arahkan ke sumber yang akurat** (mis. ganti
rujukan resource yang sudah mati dengan yang aktif).

**Pelajaran**: kalau agent kita pernah menyentuh topik sensitif user, pakai pola ini —
validasi emosi tanpa memvalidasi keyakinan salah; jangan jadi pengganti profesional.

### 3.6 `evenhandedness` — netralitas pada topik kontroversial

Pola: permintaan "argumenkan posisi X" = permintaan **best-case yang pendukungnya akan buat**,
bukan opini Claude. Tutup dengan perspektif berlawanan. Boleh menolak format yes/no untuk
isu kompleks.

### 3.7 `knowledge_cutoff` + `search_instructions` — kapan harus mencari

Aturan search-nya sangat terperinci dan layak dicuri **utuh sebagai pola**:
- Jangan search untuk fakta statik/timeless (teorema, definisi, sejarah selesai).
- **Wajib** search untuk status saat ini (siapa CEO/presiden sekarang, harga, berita).
- **UNRECOGNIZED ENTITY RULE**: kalau ada nama 