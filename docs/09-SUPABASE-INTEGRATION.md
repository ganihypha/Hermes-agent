# 🗄️ 09 — SUPABASE INTEGRATION (Vault / Data Warehouse)

> Canonical · turunan dari `00-SSOT`, `03-ARCHITECTURE`, `06-EXTERNAL-INTEGRATIONS` & `07-FULLSTACK-HYBRID` · v1.0 · 2026-06-16
> Konsolidasi riset dari file referensi: `supabase.q.q..q..q.txt` (Stack V6 — Supabase Edition).
> **Peran**: Supabase = **lemari arsip relasional + realtime** (PostgreSQL) untuk data yang
> tidak muat / tidak cocok di KV. Opsional, degradasi anggun.

---

## 0. Kenapa dokumen ini ada

File referensi `supabase.q.q..q..q.txt` mengangkat stack ke "Supreme Overlord V6 (Supabase
Edition)": setiap hasil kerja agent (riset, crawl, intel) tidak hanya tampil di UI, tapi
**otomatis tersimpan rapi & permanen** di PostgreSQL Supabase secara real-time — sehingga
data tidak hilang walau HF Space tidur/restart, dan bisa di-query lintas device/aplikasi.

Dokumen 06/07 sudah menyinggung Supabase sebagai opsi. Dokumen **09 ini** menjadikannya
**first-class (tetap opsional)**: skema tabel, kontrak REST PostgREST, pola tulis dari edge
**dan** dari HF Space, security (service_role vs anon + RLS), realtime, serta batas jujur.

> ⚠️ **Aturan main tetap berlaku** (SSOT §4): edge-native dulu. KV = sumber kebenaran memori
> v1. Supabase = **upgrade opsional** saat butuh relasional/persisten lintas device/aplikasi.
> Agent edge **harus tetap berfungsi penuh** walau Supabase mati (degradasi anggun).

---

## 1. Kapan pakai Supabase (vs KV / Vectorize)

| Kebutuhan | Pakai | Alasan |
|-----------|-------|--------|
| Fakta/ingatan cepat key-value | **CF KV** `HERMES_MEM` | Native edge, nol-latensi, sumber kebenaran v1 |
| Recall semantik (topK) | **CF Vectorize** | Embedding similarity |
| Riwayat chat persisten lintas device | **Supabase** `chat_log` | Query SQL, urut waktu, multi-device |
| Hasil crawl/riset agent (intel) | **Supabase** `target_intel` | JSONB, query terstruktur, tahan restart HF |
| User & sesi multi-user | **Supabase** `users`, `sessions` + RLS | Relasional + Row Level Security |
| Audit aksi HITL | **Supabase** `audit` | Jejak permanen aksi berisiko |
| Realtime listener (bot/frontend lain) | **Supabase Realtime** | Subscribe perubahan tabel |

Aturan: kalau cukup KV → **pakai KV**. Tarik Supabase hanya saat butuh relasional, query
SQL, lintas-aplikasi, atau persistensi yang melampaui pola KV.

---

## 2. Posisi di arsitektur (siapa menulis ke Supabase)

```
   ┌──────────────────────────────┐
   │  CF Pages (Hono) — EDGE      │  service_role key = Worker secret
   │  /api/memory/sync            │──────────────┐
   │  /api/intel  /api/audit      │              │  (server-side fetch, PostgREST)
   └──────────────────────────────┘              ▼
                                          ┌──────────────────────┐
   ┌──────────────────────────────┐       │  SUPABASE (Postgres) │
   │  HF Space (Docker) — Python  │       │  - chat_log          │
   │  swarm_brain.py / crew.py    │──────►│  - target_intel      │
   │  supabase-py client          │       │  - audit / users     │
   └──────────────────────────────┘       │  - Realtime (opt)    │
        service_role = HF secret           │  - RLS (anon path)   │
                                           └──────────────────────┘
```

**Dua jalur tulis** (keduanya server-side, key tak pernah ke browser):
1. **Edge → Supabase** via **PostgREST REST** (`fetch`, tanpa SDK Node) — ringan, native Workers.
2. **HF Space → Supabase** via **`supabase-py`** SDK — untuk hasil swarm CrewAI/LangGraph.

> Browser **tidak pernah** memegang `service_role`. Kalau kelak browser perlu akses langsung →
> pakai `anon` key + **Row Level Security** ketat (lihat §6).

---

## 3. Skema SQL (jalankan di Supabase → SQL Editor)

```sql
-- 3.1 Hasil intel/crawl/riset agent (dari file referensi: target_intel)
create table if not exists target_intel (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default timezone('utc', now()),
  user_id     text,
  source_url  text not null,
  extracted_data    jsonb,           -- hasil terstruktur (JSON valid)
  raw_text_fallback text             -- fallback kalau parsing JSON gagal
);
create index if not exists idx_target_intel_user on target_intel (user_id, created_at desc);

-- 3.2 Riwayat chat persisten lintas device
create table if not exists chat_log (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default timezone('utc', now()),
  user_id     text not null,
  session_id  text,
  role        text not null check (role in ('user','assistant','system','tool')),
  content     text not null,
  model       text
);
create index if not exists idx_chat_log_user on chat_log (user_id, session_id, created_at);

-- 3.3 Audit aksi berisiko (HITL trail)
create table if not exists audit (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default timezone('utc', now()),
  user_id     text,
  action      text not null,         -- mis. 'save_memory','send_message'
  payload     jsonb,
  approved_by text                   -- siapa konfirmasi (HITL)
);

-- 3.4 (opsional, multi-user) mirror ingatan dari KV untuk query SQL
create table if not exists memory (
  id          text primary key,      -- = KV id (uuid)
  created_at  timestamptz not null default timezone('utc', now()),
  user_id     text not null,
  text        text not null,
  tags        text[]
);
```

> Kalau hanya butuh "simpan hasil agent" (sesuai file referensi) → cukup tabel `target_intel`.
> Tabel lain = upgrade saat fitur multi-user / audit / riwayat persisten diaktifkan.

---

## 4. Kontrak REST (PostgREST) — dipakai dari Edge

Supabase mengekspos tiap tabel sebagai REST otomatis di `…/rest/v1/<table>`.

```
# TULIS satu baris (return baris hasil)
POST  https://<project>.supabase.co/rest/v1/target_intel
Headers:
  apikey:        <SUPABASE_SERVICE_KEY>
  Authorization: Bearer <SUPABASE_SERVICE_KEY>
  Content-Type:  application/json
  Prefer:        return=representation
Body:  { "user_id":"reza", "source_url":"https://…", "extracted_data": { … } }
→ 201 [ { "id": 12, "created_at":"…", … } ]

# BACA (filter + select + urut)
GET   https://<project>.supabase.co/rest/v1/target_intel?user_id=eq.reza&select=*&order=created_at.desc&limit=20
Headers: apikey, Authorization (service key)
→ 200 [ { … }, { … } ]

# UPSERT (insert / update on conflict primary key)
POST  https://<project>.supabase.co/rest/v1/memory
Headers: …, Prefer: resolution=merge-duplicates,return=representation
Body:  { "id":"<uuid>", "user_id":"reza", "text":"…", "tags":["brand"] }
```

⚠️ `service_role` key = **super-admin**, melewati RLS → **hanya** di Worker/HF secret.

---

## 5. Implementasi EDGE (Hono / Workers) — `fetch` (tanpa SDK)

`@supabase/supabase-js` bisa jalan di Workers, tapi untuk worker tetap ringan kita pakai
PostgREST via `fetch` langsung. Pola helper:

```ts
// src/lib/supabase.ts
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_KEY: string }

export async function sbInsert(env: Env, table: string, row: unknown) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(row),
  })
  if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`)
  return r.json()
}

export async function sbSelect(env: Env, table: string, query = '') {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
    },
  })
  if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`)
  return r.json()
}
```

Endpoint Worker (sinkron memori / simpan intel) — **degradasi anggun** kalau Supabase mati:

```ts
// src/routes/supabase.ts (ringkas)
app.post('/api/intel', async (c) => {
  if (c.req.header('Authorization') !== `Bearer ${c.env.PROXY_TOKEN}`)
    return c.json({ error: 'unauthorized' }, 401)
  const { source_url, extracted_data, raw_text_fallback, user_id } = await c.req.json()
  try {
    const data = await sbInsert(c.env, 'target_intel',
      { source_url, extracted_data, raw_text_fallback, user_id })
    return c.json({ ok: true, saved: data })
  } catch (e) {
    // Supabase down → JANGAN gagalkan chat; lapor jujur
    return c.json({ ok: false, fallback: true, message: 'Vault offline; data tidak tersimpan permanen.' }, 200)
  }
})
```

---

## 6. Security: service_role vs anon + Row Level Security

| Key | Boleh dipakai di | Sifat |
|-----|------------------|-------|
| `service_role` | **Worker secret** / **HF secret** (server-side) | Super-admin, **lewati RLS**. JANGAN ke browser. |
| `anon` (public) | Browser (jika kelak perlu akses langsung) | Tunduk **RLS** — wajib aktifkan policy |

Jika kelak browser mengakses langsung (mis. realtime listener di frontend), aktifkan RLS:

```sql
alter table chat_log enable row level security;

-- Contoh policy: user hanya lihat/insert barisnya sendiri (auth.uid())
create policy "own rows select" on chat_log
  for select using (auth.uid()::text = user_id);
create policy "own rows insert" on chat_log
  for insert with check (auth.uid()::text = user_id);
```

Aturan keras (konsisten SSOT §4–5):
1. `service_role` **hanya** server (Worker/HF secret) — tidak pernah di frontend/git/log.
2. Akses browser langsung → `anon` + RLS ketat, tidak ada akses tanpa policy.
3. Semua secret = `wrangler pages secret put` (Worker) / HF Space secret. Bukan di `wrangler.jsonc`.
4. Aksi tulis berisiko → tetap **HITL** (no YOLO).
5. Key yang pernah ter-share di file upload = **dianggap bocor → rotasi sebelum produksi**.

---

## 7. Implementasi HF SPACE (Python) — `supabase-py`

Untuk hasil swarm CrewAI/LangGraph yang auto-simpan ke Supabase (pola file referensi):

`requirements.txt` (+ tambahan di dok 08):
```
supabase==2.13.0
```

`swarm_brain.py` (inti auto-injection — versi jujur, JSON-safe + fallback):
```python
import os, json
from supabase import create_client, Client

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],   # HF Space secret (server-side)
)

def save_intel(source_url: str, raw_result: str, user_id: str | None = None):
    """Simpan hasil agent ke Supabase. JSON kalau valid, else raw fallback."""
    clean = raw_result.replace("```json", "").replace("```", "").strip()
    try:
        data = json.loads(clean)
        supabase.table("target_intel").insert({
            "user_id": user_id, "source_url": source_url, "extracted_data": data,
        }).execute()
    except Exception:
        supabase.table("target_intel").insert({
            "user_id": user_id, "source_url": source_url, "raw_text_fallback": raw_result,
        }).execute()
```

> Truth-Lock: di file referensi tool ini dibungkus narasi "cyber infiltrator / bypass WAF".
> Yang kita bangun = **penyimpanan hasil kerja agent yang sah** ke DB. Crawl tetap lewat
> jalur legal (`/crawl` REST CF, hormati robots/ToS). Tidak ada captcha-solver/TLS-spoof.

---

## 8. Realtime (opsional)

Supabase Realtime mengirim event saat baris berubah (INSERT/UPDATE/DELETE). Berguna untuk
frontend/bot lain yang ingin bereaksi instan ke `target_intel`/`chat_log` baru.

```js
// klien browser (anon key + RLS) — bukan di Worker
const ch = supabase.channel('intel')
  .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'target_intel' },
      (payload) => render(payload.new))
  .subscribe()
```

⚠️ **Batas jujur**: Realtime free tier punya batas koneksi/throughput. Bukan "tanpa batas".

---

## 9. Secrets (vault — JANGAN commit)

| Secret | Peran | Disimpan di |
|--------|-------|-------------|
| `SUPABASE_URL` | Base project URL (`https://<project>.supabase.co`) | Worker secret + HF secret |
| `SUPABASE_SERVICE_KEY` | service_role (server-side, super-admin) | Worker secret + HF secret |
| `SUPABASE_ANON_KEY` | anon (browser + RLS, opsional) | frontend (kalau dipakai) |

```bash
# Edge (Cloudflare Pages)
wrangler pages secret put SUPABASE_URL
wrangler pages secret put SUPABASE_SERVICE_KEY
# HF Space → Settings → Variables and secrets: SUPABASE_URL, SUPABASE_SERVICE_KEY
```

`.dev.vars` lokal (gitignored):
```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_KEY=<service-role-key>
```

---

## 10. Batas jujur (D-1 Truth-Lock)

| Klaim "V6 Supabase Edition" | Realita jujur |
|---|---|
| "Data persistence otomatis tak terbatas" | ✅ Persisten **nyata**, tapi free tier punya batas storage/row & auto-pause project idle. |
| "Realtime global instan tanpa batas" | ⚠️ Realtime nyata, tapi free tier batasi koneksi/throughput. |
| "Auto-simpan semua hasil cyber-strike" | ⚠️ Yang disimpan = hasil kerja agent **sah**. Tidak ada bypass/WAF-strike (SSOT §5). |
| "Supabase = single brain global" | ⚠️ Supabase = **lemari arsip opsional**. KV tetap sumber kebenaran memori v1; Supabase boleh mati (degradasi anggun). |
| "service_role aman di frontend kalau di-hide" | ❌ DITOLAK. `service_role` **tidak pernah** ke browser. Browser = `anon` + RLS. |

---

## 11. Definition of Done (level Supabase)

- [ ] Project Supabase dibuat; tabel `target_intel` (min) + lainnya bila perlu (SQL §3).
- [ ] `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` = Worker secret (& HF secret bila swarm dipakai).
- [ ] Helper `sbInsert/sbSelect` + endpoint `/api/intel` (atau `/api/memory/sync`) jalan; `curl` OK.
- [ ] Supabase down → endpoint **fallback jujur** (chat tetap jalan, tidak 500).
- [ ] `service_role` tidak pernah di frontend/git/log; (jika browser akses) RLS aktif.
- [ ] Kredensial yang pernah ter-share **dirotasi**.

---
*Konsisten dengan SSOT §4–5, dok 03 §5/§8, dok 06, dok 07 §4.3/§6/§7. Untuk langkah deploy
"push ke Supabase" konkret → skill `sovereign-supabase-vault`.*
