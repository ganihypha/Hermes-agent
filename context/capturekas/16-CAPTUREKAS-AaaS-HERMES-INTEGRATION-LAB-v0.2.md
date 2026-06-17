# 16-CAPTUREKAS-AaaS-HERMES-INTEGRATION-LAB-v0.2.md

**OWNER**: Reza Estes / Haidar Faras — "Sovereign AI Dev" · Capster · Purwokerto
**CO-FOUNDER**: Gyss (spousal 50/50 full equal partnership)
**DOCTRINE**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK (D-1 Truth-Lock — MAXIMUM BRUTAL HONEST)
**DATE**: 2026-06-17
**STATUS**: DRAFT v0.2 · NEW DOC · 🧪 OPTIONAL / EXTERNAL / EXPERIMENTAL — **NEVER CaptureKas-core**
**Bundle ID**: `CAPTUREKAS-AaaS-v0.2-HERMES-LAB`
**Parent**: Hermes `docs/06-EXTERNAL-INTEGRATIONS` + `docs/07-FULLSTACK-HYBRID-ARCHITECTURE` + `docs/08-HF-SPACES-DEPLOY-RUNBOOK` + `docs/09-SUPABASE-INTEGRATION`
**Matches**: dok 07/08 Truth-Lock — semua compute berat = eksternal, dipagar, opsional, degradasi anggun.

═══════════════════════════════════════════════════════════════
🔒 HARD CONSTRAINTS + LAB FENCE (BACA SEBELUM APAPUN)
═══════════════════════════════════════════════════════════════

1. 100% `genspark.ai/ai_developer` + Cloudflare Workers/Pages utk **core**. ZERO local dev.
2. Niche-first Indonesia. CaptureKas core = dokumentasi foto hobby personal, Gyss-anchored.
3. Horizontal-play blueprint sibling.
4. D-1 Truth-Lock — fabricate integration = doctrine violation.
5. MoR Duitku Y2+.
6. OVERRIDE-CLOSE-OUT honor.
7. Spousal 50/50 — **LAB TIDAK BOLEH menyentuh foto/data Gyss. Titik.** Lab hanya untuk eksperimen non-pribadi.

> 🧪 **LAB FENCE (non-negotiable):**
> - Semua di dokumen ini = **OPTIONAL + EXTERNAL + EXPERIMENTAL**. **TIDAK** menjadi dependency CaptureKas-core.
> - Jika lab mati/tidur/dihapus → CaptureKas core **tetap jalan utuh** (degradasi anggun).
> - Lab **TIDAK** memproses data pribadi Gyss. Data uji = sintetis / publik / milik Reza sendiri.

═══════════════════════════════════════════════════════════════
§0. D-1 PRE-AMBLE — KENAPA "LAB", BUKAN "ARSITEKTUR INTI"
═══════════════════════════════════════════════════════════════

File-file referensi (`cloudflare x hrms agnt god mode`, `b4.lnggraphhxcrew`, `lngchainn.x.crew.ai`, `hf spacess`, `supabase`) menjanjikan stack "God Mode V5/V6": **CF × Hugging Face × Supabase × LangGraph × LangChain × CrewAI × n8n × Hermes-3** jadi satu makhluk. **Brutal honest:**

> Semua itu **TIDAK** bisa jalan native di Cloudflare Pages (V8 isolate, no Python, no long-running). Memaksakannya ke core = **mencemari arsitektur edge** dan **melanggar D-1** (menjanjikan yang tak bisa ditepati).

Maka kita pisahkan dengan tegas:
- **CaptureKas core** = edge-native, murah, jujur (dok 04 + dok 15). Tidak butuh apapun di dokumen ini untuk hidup.
- **Hermes Integration Lab** (dokumen ini) = **kandang eksperimen** untuk *menguji* apakah engine berat layak, **sebelum** (jika pernah) di-wire-back lewat REST yang dipagar.

═══════════════════════════════════════════════════════════════
§1. TOPOLOGI LAB (FENCED) — SIAPA MENGERJAKAN APA
═══════════════════════════════════════════════════════════════

```
┌────────────────────────── CaptureKas CORE (selalu hidup) ──────────────────────────┐
│  Cloudflare Pages + Hono  ·  Workers AI · KV · R2 · D1                              │
│  AI surfaces (dok 15) · HITL · token gate · graceful-degrade                       │
└───────────────────────────────────┬────────────────────────────────────────────────┘
                                     │  (opsional, REST, shared-secret, FENCED)
                                     ▼
┌──────────────────────── HERMES INTEGRATION LAB (opsional/eksternal) ────────────────┐
│  Hugging Face Spaces (Docker) — FastAPI gateway  (dok 08 runbook)                   │
│   ├─ LangChain tools      (ringkas/retrieval eksperimen)                            │
│   ├─ LangGraph state-machine (orkestrasi multi-step eksperimen)                     │
│   ├─ CrewAI swarm         (multi-role eksperimen — sandbox)                         │
│   ├─ n8n workflow         (otomasi/cron eksperimen)                                 │
│   └─ Hermes-3 (Nous)      (self-improving concept lab)                              │
│                                                                                    │
│  Supabase (PostgreSQL/PostgREST) — arsip relasional eksperimen (dok 09)            │
│   └─ HANYA data sintetis/publik/milik Reza. NO data Gyss.                          │
└────────────────────────────────────────────────────────────────────────────────────┘
```

═══════════════════════════════════════════════════════════════
§2. KONTRAK WIRE-BACK (JIKA — DAN HANYA JIKA — DIBUTUHKAN)
═══════════════════════════════════════════════════════════════

Sejalan dok 07 §4.3 + dok 08:

| Aspek | Aturan |
|---|---|
| **Arah** | Worker edge ──REST──► Space (request/response pendek). Bukan Space menyetir core. |
| **Auth** | `PROXY_TOKEN` shared-secret identik di Worker secret + HF Space secret. |
| **Timeout** | Worker timeout pendek; jika Space lambat/tidur → fallback jujur "lab offline". |
| **Idempoten** | Wire-back harus boleh gagal tanpa merusak state core. |
| **Data** | NEVER kirim foto/data Gyss ke lab. Hanya payload non-pribadi. |
| **Keep-alive** | HF Space tidur = normal; core tidak boleh bergantung pada uptime lab. |

**Contoh endpoint lab (eksperimen, bukan produksi):**
- `POST {SPACE_URL}/lab/summarize` (LangChain) — ringkas teks publik.
- `POST {SPACE_URL}/lab/graph/run` (LangGraph) — eksekusi state-machine uji.
- `POST {SPACE_URL}/lab/crew/run` (CrewAI) — jalankan crew uji multi-role.
- n8n: webhook internal lab, **tidak** dipanggil core production.

═══════════════════════════════════════════════════════════════
§3. PEMETAAN SKILL SOVEREIGN (REFERENSI — BUKAN AKTIVASI)
═══════════════════════════════════════════════════════════════

Skill bundle eksternal yang relevan untuk lab (semuanya **opsional**, dipakai hanya di kandang lab):
- `sovereign-hf-spaces-deploy` — Dockerfile + FastAPI gateway + keep-alive.
- `sovereign-langchain-tools` — tools retrieval/ringkas.
- `sovereign-langgraph-statemachine` — orkestrasi multi-step.
- `sovereign-crewai-swarm` — multi-role swarm eksperimen.
- `sovereign-n8n-workflow` — otomasi/cron.
- `sovereign-supabase-vault` — arsip relasional (data non-pribadi).
- `sovereign-fullstack-cycle` / `sovereign-orchestration-patterns` — pola gabungan.

> ⚠️ Skill ini **tidak** diaktifkan untuk CaptureKas-core. Mereka hidup di sisi lab.

═══════════════════════════════════════════════════════════════
§4. KRITERIA "PROMOSI DARI LAB → DIDUKUNG"
═══════════════════════════════════════════════════════════════

Sebuah eksperimen lab boleh "naik" jadi fitur yang didukung **hanya jika lulus semua**:
```
[ ] Terbukti perlu (ada use-case nyata, bukan "keren doang")
[ ] Tidak bisa dikerjakan lebih murah di edge (dok 15 §3 decision tree)
[ ] Wire-back REST stabil + fallback jujur teruji
[ ] Tidak menyentuh data Gyss / lolos veto Gyss
[ ] Biaya keep-alive masuk akal vs nilai
```
Gagal salah satu → **tetap di lab** (atau dibuang). Tidak ada "dipaksa masuk core".

═══════════════════════════════════════════════════════════════
§5. BATAS JUJUR + KONSISTENSI
═══════════════════════════════════════════════════════════════

- ❌ Lab **bukan** janji bahwa "CaptureKas punya God Mode". Itu marketing-speak yang dilarang D-1.
- ❌ Core **tidak pernah** bergantung pada lab. Lab boleh tidak ada selamanya.
- ✅ Lab = tempat aman mengeksplor CF × HF × Supabase × LangX × CrewAI × n8n × Hermes **tanpa** merusak produk.
- **Selaras** dok 06/07/08/09 Hermes (eksternal opsional, REST dipagar, secret discipline, degradasi anggun).
- **Menyambung** dok 15 §3 (kapan naik kelas) + dok 14 §2.3 (Tier-2 AaaS bisa pakai lab bila layak).

**ONE-LINE LOCK:** *Integration Lab = kandang eksperimen eksternal yang dipagar; CaptureKas core hidup edge-native tanpa pernah bergantung padanya, dan data Gyss tidak pernah masuk kandang.*
