# 15-CAPTUREKAS-AaaS-AGENTIC-LAYER-v0.2.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50 full equal partnership)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK (D-1 Truth-Lock — MAXIMUM BRUTAL HONEST)
**DATE**: 2026-06-17
**STATUS**: DRAFT v0.2 · NEW DOC · CANONICAL-CONTEXT · honest edge-native AaaS definition
**Bundle ID**: `CAPTUREKAS-AaaS-v0.2-AGENTIC-LAYER`
**Parent**: `04-MASTER-ARCHITECT` + Hermes Agent `docs/03-ARCHITECTURE` + `docs/06-EXTERNAL-INTEGRATIONS` + `docs/07-FULLSTACK-HYBRID`
**Extends (does NOT break)**: dok 06/07 Hermes — jujur soal batas Cloudflare; compute berat = eksternal (dok 16).

═══════════════════════════════════════════════════════════════
🔒 HARD CONSTRAINTS (re-embed verbatim)
═══════════════════════════════════════════════════════════════

1. 100% `genspark.ai/ai_developer` + Cloudflare Workers/Pages. ZERO local dev. ZERO AWS/GCP/Azure/Vercel.
2. Niche-first Indonesia. CaptureKas = dokumentasi foto hobby personal, Gyss-anchored.
3. Horizontal-play blueprint sibling.
4. D-1 Truth-Lock — fabricate capability = doctrine violation.
5. MoR Duitku Y2+ only-if-gate-pass.
6. OVERRIDE-CLOSE-OUT honor.
7. Spousal 50/50 — Gyss veto. **AaaS TIDAK boleh memproses/mengekspos data Gyss tanpa consent eksplisit.**

═══════════════════════════════════════════════════════════════
§0. D-1 PRE-AMBLE — APA ITU "AaaS" DI SINI (DAN APA YANG BUKAN)
═══════════════════════════════════════════════════════════════

**AaaS = Agent-as-a-Service.** Tapi di SparkMind/CaptureKas, kata "agent" sering dipakai berlebihan ("God Mode V5", "swarm", "autonomous"). **D-1 brutal honest:**

> **CaptureKas BUKAN framework agent otonom. CaptureKas = sekumpulan _disciplined AI surfaces_** — fungsi AI sempit, terdefinisi jelas, HITL, jalan di edge — yang dibungkus jadi layanan. **Bukan** LangGraph/CrewAI/n8n yang berputar sendiri tanpa pengawasan.

**Kenapa begini, bukan "real agent framework":**
1. **Cloudflare Workers = V8 isolate.** Tanpa Python, tanpa long-running loop, tanpa filesystem, CPU time terbatas. Framework agent berat **TIDAK BISA** jalan native di sini (dok 06 §0).
2. **Doctrine HITL/no-YOLO.** Agent yang bertindak sendiri pada aksi berisiko = pelanggaran prinsip (Hermes `prompt.ts`). CaptureKas AaaS **selalu** minta approval untuk aksi tak-balik.
3. **Privasi Gyss.** "Agent otonom" yang menyentuh foto pribadi tanpa pengawasan = mimpi buruk privasi. Disiplin > kepintaran.

═══════════════════════════════════════════════════════════════
§1. DEFINISI RESMI — "DISCIPLINED AI SURFACES"
═══════════════════════════════════════════════════════════════

Sebuah *AI surface* CaptureKas = unit AI yang punya **5 properti wajib**:

| Properti | Aturan |
|---|---|
| **Narrow** | Satu tugas sempit (caption sesi, tag, cluster, ringkas) — bukan "lakukan apa saja". |
| **Stateless-ish** | Sumber kebenaran = KV/R2/D1, bukan memori internal agent. |
| **HITL-gated** | Aksi tak-balik (hapus, publish, kirim, tulis eksternal) → kartu approval. |
| **Graceful-degrade** | Jika model/binding mati → fallback jujur ("tidak bisa sekarang"), bukan halusinasi. |
| **Auditable** | Setiap output AI bisa ditelusuri sumbernya (foto/sesi mana). |

**AI surfaces awal CaptureKas (CORE / P2):**
- `[CORE]` **CaptionSurface** — LLaVA caption sesi hobby (bahasa Indonesia). HITL: user bisa edit/tolak.
- `[CORE]` **TagSurface** — auto-tag kategori hobby. HITL: user koreksi.
- `[P2]`  **StorySurface** (C5 Auto-Story) — rangkai sesi → narasi. **HITL wajib**, hanya setelah Gate C1.
- `[P2]`  **ClusterSurface** — kelompokkan foto per sesi/tema. NO face-recognition (T4 lock).

> 🚫 **Separation Lock (re-embed):** TIDAK ADA surface yang men-*generate* imagery. Caption/tag/cluster/ringkas ONLY. Foto asli tetap asli.

═══════════════════════════════════════════════════════════════
§2. ARSITEKTUR AaaS (EDGE-NATIVE, HONEST)
═══════════════════════════════════════════════════════════════

```
┌─────────────────────────────────────────────────────────────┐
│  CaptureKas AaaS — Cloudflare Pages + Hono (edge)            │
│                                                             │
│  HP/Browser ──► /api/surface/* (HITL-gated, token-gated)    │
│                       │                                     │
│        ┌──────────────┼───────────────────────┐            │
│        ▼              ▼                        ▼            │
│   Workers AI     KV (sesi/meta)           R2 (foto ≤1600px) │
│   (LLaVA/LLM)    D1 (relasi, opsional)    client-resized    │
│        │                                                    │
│        └── jika beban > batas edge ──► dok 16 (lab eksternal)│
└─────────────────────────────────────────────────────────────┘
```

**Kontrak API (pola, sejalan Hermes `routes/api.ts`):**
- `POST /api/surface/caption` → `{ sessionId, photoRefs[] }` → `{ caption, editable:true }`
- `POST /api/surface/tag` → `{ photoRefs[] }` → `{ tags[], confidence }`
- `POST /api/surface/story` → `[HITL]` butuh approval token sebelum tulis ke D1.
- Semua endpoint: **Bearer token gate** (pola `auth.ts`), **graceful-degrade** bila AI/binding absen.

═══════════════════════════════════════════════════════════════
§3. KAPAN AaaS "NAIK KELAS" KE AGENT MULTI-STEP
═══════════════════════════════════════════════════════════════

Suatu hari mungkin butuh **orkestrasi multi-step** (mis. crawl referensi → ringkas → susun katalog komunitas). **Itu = beban yang mungkin tak muat di edge.** Decision tree (sejalan dok 07 §3):

```
Butuh loop panjang / Python / long-running?
  ├─ TIDAK → tetap di edge sebagai AI surface (default, MURAH)
  └─ YA    → dok 16: lab eksternal (HF Spaces) via REST, FENCED, OPTIONAL
              └─ WAJIB: HITL, token shared-secret, tidak menyentuh data Gyss tanpa consent
```

**Aturan emas:** *Edge-native dulu. Eksternal hanya kalau benar-benar tidak muat, dan selalu dipagar.*

═══════════════════════════════════════════════════════════════
§4. BATAS JUJUR — APA YANG TIDAK KITA JANJIKAN
═══════════════════════════════════════════════════════════════

- ❌ TIDAK ada "fully autonomous agent yang jalan 24/7 sendiri" di edge. Tidak mungkin secara teknis.
- ❌ TIDAK ada swarm/multi-agent realtime di Cloudflare Pages (V8 isolate, no persistent process).
- ❌ TIDAK ada face-recognition / face-grouping (T4 lock, privasi Gyss).
- ❌ TIDAK ada generate imagery (Separation Lock).
- ✅ ADA: AI surfaces sempit, HITL, murah, jujur, bisa di-degrade — **itu yang kita sebut AaaS.**

═══════════════════════════════════════════════════════════════
§5. KONSISTENSI
═══════════════════════════════════════════════════════════════

- **Menyambung** dok 14 §2.3 (Tier-2 AaaS komersial, post-G-MON-3).
- **Tunduk** dok 06/07 (batas edge, eksternal opsional) → detail lab di dok 16.
- **Selaras** prinsip Hermes `prompt.ts` (HITL, no-YOLO, no-slop, no key leak).

**ONE-LINE LOCK:** *CaptureKas AaaS = disiplin AI yang sempit & jujur di edge, bukan framework agent ajaib — kepintaran tunduk pada pengawasan & privasi.*
