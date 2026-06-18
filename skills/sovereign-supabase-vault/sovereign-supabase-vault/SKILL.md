---
name: sovereign-supabase-vault
version: 1.0.0
description: >-
  SparkMind Sovereign Supabase Vault — push & baca data ke Supabase
  (managed PostgreSQL + PostgREST + Realtime) sebagai lemari arsip
  relasional Hermes Agent. Dua jalur tulis server-side: (1) Cloudflare
  Worker edge via PostgREST fetch (tanpa SDK, native Workers), (2) HF
  Space Python via supabase-py (auto-simpan hasil swarm CrewAI/LangGraph).
  Pakai saat butuh data relasional/persisten lintas device yang melampaui
  pola KV: riwayat chat (chat_log), hasil crawl/intel (target_intel),
  audit HITL (audit), user/sesi multi-user + RLS. service_role key =
  server-side secret SAJA, tidak pernah ke browser. Degradasi anggun:
  Supabase mati → chat + KV tetap jalan. Trigger: "supabase", "push ke
  supabase", "simpan ke database", "data warehouse", "postgres", "arsip
  relasional", "vault", "chat_log", "target_intel".
metadata:
  category: external
  skill_category: "data-persistence"
  layer: L7-data-vault
  owner: "Reza Estes / Haidar Faras + Gyss (spousal 50/50)"
  doctrine: "MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock"
  canonical_doc: docs/09-SUPABASE-INTEGRATION.md
  requires:
    runtime: "Cloudflare Workers (edge, fetch) ATAU Python 3.11 (HF Space, supabase-py)"
    env: ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]
    optional_env: ["SUPABASE_ANON_KEY"]
  related_skills:
    - sovereign-fullstack-hybrid
    - sovereign-hf-spaces-deploy
    - sovereign-crewai-swarm
    - cf-byok-deploy
---

# sovereign-supabase-vault (L7 — Supabase Vault / Data Warehouse)

## ROLE

Jadikan **Supabase** (PostgreSQL + PostgREST + Realtime) sebagai **lemari arsip
relasional** Hermes Agent. Skill ini = playbook untuk **push (tulis)** dan **baca**
data ke Supabase, dari **edge (Cloudflare Worker)** dan/atau dari **HF Space (Python)**,
dengan disiplin secret yang benar.

> ⚠️ **Truth-Lock**: Supabase = **opsional + degradasi anggun**. KV (`HERMES_MEM`) tetap
> sumber kebenaran memori v1. Kalau Supabase mati, chat + KV memori **harus tetap jalan**
> (endpoint fallback jujur, bukan 500). Free tier punya batas storage/koneksi & auto-pause idle.

## KAPAN DIPAKAI

Pakai saat butuh data **relasional / persisten lintas device** yang melampaui pola KV:
- Riwayat chat lintas device/aplikasi (`chat_log`).
- Hasil crawl/riset/intel agent terstruktur (`target_intel`, JSONB).
- Audit aksi berisiko / jejak HITL (`audit`).
- User & sesi multi-user dengan Row Level Security.
- Realtime listener (bot/frontend lain bereaksi ke baris baru).

**JANGAN** dipakai untuk: fakta cepat key-value (cukup **KV**), recall semantik (cukup
**Vectorize**), atau 1 panggilan LLM (cukup proxy Groq edge). Selalu coba KV dulu.

## DECISION (KV vs Supabase)

```
Butuh simpan data?
   │
   ▼
Key-value sederhana (fakta/ingatan)?  ──YA──►  pakai CF KV (HERMES_MEM)  [stop]
   │ TIDAK
   ▼
Butuh query SQL / relasi / lintas-device / JSONB terstruktur / realtime?
   │
  YA ──►  Supabase (skill ini)        TIDAK ──►  cukup KV / Vectorize
```

## PRASYARAT (vault — JANGAN commit)

| Secret | Peran | Disimpan di |
|--------|-------|-------------|
| `SUPABASE_URL` | `https://<project>.supabase.co` | Worker secret + (jika swarm) HF secret |
| `SUPABASE_SERVICE_KEY` | service_role (super-admin, **lewati RLS**) | Worker secret + (jika swarm) HF secret — **server-side SAJA** |
| `SUPABASE_ANON_KEY` | anon (browser + RLS, opsional) | frontend (kalau realtime/akses browser) |

> 🔐 `service_role` **tidak pernah** ke browser, repo, atau log. Key yang pernah ter-share
> di file upload = **dianggap bocor → rotasi dulu**. `.dev.vars` lokal wajib gitignored.

## LANGKAH 1 — Buat project & tabel (Supabase Dashboard → SQL Editor)

Minimal (sesuai file referensi `supabase.q.q..q..q.txt`), cukup `target_intel`:

```sql
create table if not exists target_intel (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default timezone('utc', now()),
  user_id     text,
  source_url  text not null,
  extracted_data    jsonb,
  raw_text_fallback text
);
create index if not exists idx_target_intel_user on target_intel (user_id, created_at desc);
```

Skema lengkap (`chat_log`, `audit`, `memory`) ada di **`docs/09-SUPABASE-INTEGRATION.md §3`**.

## LANGKAH 2 — Set secrets

```bash
# Edge (Cloudflare Pages) — lewat skill cf-byok-deploy / setup
wrangler pages secret put SUPABASE_URL
wrangler pages secret put SUPABASE_SERVICE_KEY

# HF Space (jika auto-simpan dari swarm) → Settings → Variables and secrets:
#   SUPABASE_URL, SUPABASE_SERVICE_KEY
```

`.dev.vars` lokal (gitignored):
```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_KEY=<service-role-key>
```

## LANGKAH 3a — PUSH dari EDGE (Cloudflare Worker, PostgREST `fetch`)

Tanpa SDK (worker tetap ringan). Helper `src/lib/supabase.ts`:

```ts
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_KEY: string }

const headers = (env: Env, extra: Record<string, string> = {}) => ({
  apikey: env.SUPABASE_SERVICE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
  'Content-Type': 'application/json',
  ...extra,
})

export async function sbInsert(env: Env, table: string, row: unknown) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers(env, { Prefer: 'return=representation' }),
    body: JSON.stringify(row),
  })
  if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`)
  return r.json()
}

export async function sbSelect(env: Env, table: string, query = '') {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: headers(env) })
  if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`)
  return r.json()
}

export async function sbUpsert(env: Env, table: string, row: unknown) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers(env, { Prefer: 'resolution=merge-duplicates,return=representation' }),
    body: JSON.stringify(row),
  })
  if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`)
  return r.json()
}
```

Endpoint Hono `/api/intel` — **degradasi anggun** (Supabase mati → chat tetap jalan):

```ts
import { sbInsert, sbSelect } from '../lib/supabase'

app.post('/api/intel', async (c) => {
  if (c.req.header('Authorization') !== `Bearer ${c.env.PROXY_TOKEN}`)
    return c.json({ error: 'unauthorized' }, 401)
  const { source_url, extracted_data, raw_text_fallback, user_id } = await c.req.json()
  try {
    const saved = await sbInsert(c.env, 'target_intel',
      { source_url, extracted_data, raw_text_fallback, user_id })
    return c.json({ ok: true, saved })
  } catch {
    return c.json({ ok: false, fallback: true, message: 'Vault offline; data tidak tersimpan permanen.' }, 200)
  }
})

app.get('/api/intel', async (c) => {
  if (c.req.header('Authorization') !== `Bearer ${c.env.PROXY_TOKEN}`)
    return c.json({ error: 'unauthorized' }, 401)
  try {
    const rows = await sbSelect(c.env, 'target_intel', 'select=*&order=created_at.desc&limit=20')
    return c.json({ ok: true, rows })
  } catch {
    return c.json({ ok: false, fallback: true, rows: [] }, 200)
  }
})
```

## LANGKAH 3b — PUSH dari HF SPACE (Python, `supabase-py`)

Untuk auto-simpan hasil swarm CrewAI/LangGraph (pola file referensi). `requirements.txt` +=
`supabase==2.13.0`. Helper `vault.py`:

```python
import os, json
from supabase import create_client, Client

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],   # HF Space secret, server-side
)

def save_intel(source_url: str, raw_result: str, user_id: str | None = None):
    """JSON kalau valid, else simpan raw fallback — tidak pernah meledakkan pipeline."""
    clean = raw_result.replace("```json", "").replace("```", "").strip()
    try:
        data = json.loads(clean)
        supabase.table("target_intel").insert(
            {"user_id": user_id, "source_url": source_url, "extracted_data": data}).execute()
    except Exception:
        supabase.table("target_intel").insert(
            {"user_id": user_id, "source_url": source_url, "raw_text_fallback": raw_result}).execute()
```

Panggil `save_intel(...)` di akhir `crew.kickoff()` (lihat dok 09 §7 & skill `sovereign-crewai-swarm`).

## LANGKAH 4 — Verifikasi (smoke test)

```bash
BASE="http://localhost:3000"   # atau URL .pages.dev
# push
curl -s -X POST "$BASE/api/intel" -H "Authorization: Bearer $PROXY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"reza","source_url":"https://example.com","extracted_data":{"title":"hi"}}'
# → {"ok":true,"saved":[{...}]}

# baca
curl -s "$BASE/api/intel" -H "Authorization: Bearer $PROXY_TOKEN"
# → {"ok":true,"rows":[...]}

# auth gagal harus 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST "$BASE/api/intel" -H "Authorization: Bearer salah" -d '{}'
# → 401
```

Verifikasi langsung di Supabase: Dashboard → Table Editor → `target_intel` (baris muncul).

## SECURITY (service_role vs anon + RLS)

| Key | Boleh di | Sifat |
|-----|----------|-------|
| `service_role` | Worker/HF secret (server) | super-admin, **lewati RLS** — JANGAN ke browser |
| `anon` | browser (opsional) | tunduk **RLS** — wajib policy |

Jika browser akses langsung (mis. realtime), aktifkan RLS:
```sql
alter table chat_log enable row level security;
create policy "own select" on chat_log for select using (auth.uid()::text = user_id);
create policy "own insert" on chat_log for insert with check (auth.uid()::text = user_id);
```

## REALTIME (opsional, klien browser — anon key)

```js
supabase.channel('intel')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'target_intel' },
      (p) => render(p.new))
  .subscribe()
```
⚠️ Free tier batasi koneksi/throughput.

## D-1 TRUTH-LOCK (yang TIDAK dijanjikan)

- ❌ `service_role` aman di frontend kalau "di-hide" → **DITOLAK**. Browser = `anon` + RLS.
- ❌ "Data warehouse global tak terbatas / realtime instan tanpa batas" → free tier punya
  batas storage/koneksi & auto-pause idle.
- ❌ "Auto-simpan hasil cyber-strike / bypass WAF" → yang disimpan = hasil kerja agent **sah**;
  crawl tetap via jalur legal (`/crawl` REST CF, hormati robots/ToS). Tidak ada captcha-solver.
- ❌ Supabase jadi single point of failure → **degradasi anggun**: mati → chat + KV tetap jalan.
- ✅ Yang dibangun: arsip relasional persisten yang nyata, query SQL, audit HITL, realtime
  opsional ber-RLS, secret discipline yang benar.

## DEFINITION OF DONE

- [ ] Project Supabase + tabel `target_intel` (min) dibuat (SQL Langkah 1).
- [ ] `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` = Worker secret (& HF secret bila swarm).
- [ ] Helper `sbInsert/sbSelect` + endpoint `/api/intel` jalan; `curl` push & read OK.
- [ ] Supabase down → endpoint **fallback jujur** (200, bukan 500); chat + KV tetap jalan.
- [ ] `service_role` tidak pernah di frontend/git/log; (jika browser akses) RLS aktif.
- [ ] Kredensial yang pernah ter-share **dirotasi**.

---
*Skill ini turunan `docs/09-SUPABASE-INTEGRATION.md`. Konsisten dengan SSOT §4–5, dok 03 §5/§8,
dok 06 §6b, dok 07 §4.3/§6/§7. Edge-native tetap juara; Supabase = arsip opsional.*
