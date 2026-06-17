# 🛰️ 08 — HF SPACES DEPLOY RUNBOOK

> Canonical · turunan dari `06-EXTERNAL-INTEGRATIONS` & `07-FULLSTACK-HYBRID-ARCHITECTURE` · v1.0 · 2026-06-16
> **Runbook konkret**: Dockerfile + FastAPI gateway + requirements per Space
> (langchain / langgraph / crewai / n8n), keep-alive, secrets, wire-back ke Worker.

---

## 0. Lingkup & prasyarat

Runbook ini = langkah **copy-paste** untuk menaikkan compute eksternal ke **Hugging Face
Spaces (Docker)** dan menyambungkannya ke Worker edge. Dipakai **hanya** saat dok 07 §3
(decision tree) menyimpulkan beban tak muat di edge.

**Prasyarat (vault — JANGAN commit):**
| Secret | Peran | Disimpan di |
|--------|-------|-------------|
| `HF_TOKEN` (role **Write**) | Buat Space + git push | mesin dev / vault lokal |
| `GROQ_API_KEY` | LLM client (CrewAI/LangGraph) | **HF Space secret** |
| `PROXY_TOKEN` | Shared secret gate Worker ↔ Space | HF Space secret **dan** Worker secret (sama persis) |
| `CLOUDFLARE_ACCOUNT_ID` + `CF_BROWSER_TOKEN` | (opsional) tool `cf_crawl` dari Space | HF Space secret |

> ⚠️ Semua kredensial yang pernah muncul di file upload = **dianggap bocor → rotasi dulu**.
> HF free tier **tidur ~48 jam idle** (dok 06 §3.4). Ini eksperimen/training, bukan SLA produksi.

---

## 1. Struktur repo Space (per engine)

Setiap Space = satu repo Docker mandiri. Struktur minimal:

```
<space-repo>/
├── Dockerfile
├── requirements.txt
├── main.py            # FastAPI gateway (entrypoint :7860)
├── llm_client.py      # ChatGroq client reusable (langchain layer)
├── tools.py           # custom tools (cf_crawl, recall) — opsional
├── crew.py            # CrewAI swarm        (HANYA Space crewai)
├── graph.py           # LangGraph state machine (HANYA Space langgraph)
└── README.md          # HF Space card (judul, emoji, sdk: docker)
```

n8n = beda (pakai image resmi, tanpa Python) — lihat §6.

---

## 2. Dockerfile (Python engines: langchain / langgraph / crewai)

```dockerfile
FROM python:3.11-slim
WORKDIR /app

# layer cache: install deps dulu
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# HF Spaces WAJIB expose 7860
ENV PORT=7860
EXPOSE 7860

# entrypoint FastAPI
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
```

`README.md` (HF Space card — wajib agar SDK terdeteksi):
```yaml
---
title: Hermes External Swarm
emoji: 🛰️
colorFrom: indigo
colorTo: slate
sdk: docker
app_port: 7860
pinned: false
---
```

---

## 3. requirements.txt per engine

**Base (semua Python Space):**
```
fastapi==0.115.0
uvicorn[standard]==0.30.6
pydantic==2.9.2
requests==2.32.3
langchain-groq==0.4.0
langchain-core==0.3.40
groq==0.11.0
```

**+ Tambahan CrewAI Space:**
```
crewai==0.80.0
```

**+ Tambahan LangGraph Space:**
```
langgraph==0.2.45
```

**+ Tambahan (opsional) auto-simpan ke Supabase** (lihat dok 09 §7):
```
supabase==2.13.0
```

> Pin versi agar build HF reproducible. Kalau build gagal, cek log build Space dulu
> (biasanya konflik versi langchain-core).

---

## 4. FastAPI gateway — `main.py` (sama untuk crewai & langgraph)

```python
import os
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

# pilih engine sesuai Space:
#   from crew import run_task     # Space crewai
#   from graph import run_task    # Space langgraph
from engine import run_task       # alias salah satu di atas

app = FastAPI(title="Hermes External Gateway")
PROXY_TOKEN = os.environ.get("PROXY_TOKEN", "")

class Req(BaseModel):
    task: str
    context: dict | None = None
    max_retry: int = 3

def _auth(authorization: str):
    if PROXY_TOKEN and authorization != f"Bearer {PROXY_TOKEN}":
        raise HTTPException(status_code=401, detail="unauthorized")

@app.get("/health")
def health():
    return {"ok": True, "engine": os.environ.get("ENGINE", "external")}

@app.post("/run")
def run(req: Req, authorization: str = Header(default="")):
    _auth(authorization)
    return run_task(req.task, context=req.context, max_retry=req.max_retry)
```

`llm_client.py` (reusable — langchain layer):
```python
import os
from langchain_groq import ChatGroq

def get_llm(model: str = "llama-3.3-70b-versatile"):
    return ChatGroq(
        api_key=os.environ["GROQ_API_KEY"],  # HF Space secret
        model=model,
        temperature=0.3,
    )
```

---

## 5. Engine layer

### 5.1 CrewAI — `crew.py`
```python
from crewai import Agent, Task, Crew, Process
from llm_client import get_llm

llm = get_llm()

def run_task(task: str, context=None, max_retry=3) -> dict:
    researcher = Agent(role="Researcher", goal="Riset akurat & sitasi",
                       backstory="Analis teliti.", llm=llm, verbose=False)
    writer = Agent(role="Writer", goal="Sintesis ringkas & jujur",
                   backstory="Penulis padat.", llm=llm, verbose=False)
    t1 = Task(description=task, agent=researcher, expected_output="Temuan + sumber")
    t2 = Task(description="Sintesis temuan jadi jawaban ringkas.",
              agent=writer, expected_output="Jawaban final")
    crew = Crew(agents=[researcher, writer], tasks=[t1, t2],
                process=Process.sequential)
    try:
        out = crew.kickoff()
        return {"ok": True, "result": str(out), "engine": "crewai", "retries": 0}
    except Exception as e:
        return {"ok": False, "error": str(e), "engine": "crewai", "retries": 0}
```

### 5.2 LangGraph — `graph.py`
State machine + **self-healing retry TERBATAS (≤3)**. Pola lengkap ada di skill
`sovereign-langgraph-statemachine`. Inti: node `work` → `route` (retry jika error sah &
`retry < MAX_RETRY`, else `END`). **Tidak ada loop tak terbatas; tidak ada bypass proteksi.**

> Pilih **CrewAI** untuk pipeline tim role/goal/task lurus; **LangGraph** untuk alur bercabang
> yang butuh ketahanan retry. Jangan tumpuk dua-duanya tanpa alasan (dok 07 §3).

---

## 6. n8n Space (no-code automation)

n8n **bukan** Python — pakai image resmi. `Dockerfile`:
```dockerfile
FROM n8nio/n8n:latest
ENV N8N_PORT=7860 N8N_PROTOCOL=http N8N_HOST=0.0.0.0
EXPOSE 7860
```
`README.md` card: `sdk: docker`, `app_port: 7860`.

- Auth webhook: aktifkan **Header Auth** di node trigger (`Authorization: Bearer <N8N_WEBHOOK_TOKEN>`).
- ⚠️ **Persistensi**: tanpa volume/DB eksternal, workflow & kredensial **hilang saat Space
  restart**. Untuk serius → DB Postgres eksternal (mis. Supabase) sebagai backend n8n.
- Worker memanggil `POST /webhook/<path>`; n8n bisa callback ke Worker `/api/ext/n8n-callback`.

---

## 7. Deploy: buat Space & push (CLI)

```bash
# 1. Login huggingface (token Write) — JANGAN echo token ke log
export HF_TOKEN="<rotated-write-token>"
pip install -q huggingface_hub
huggingface-cli login --token "$HF_TOKEN" --add-to-git-credential

# 2. Buat Space Docker (private)
huggingface-cli repo create hermes-swarm-crewai --type space --space_sdk docker -y

# 3. Clone, isi file, push
git clone https://huggingface.co/spaces/<user>/hermes-swarm-crewai
cd hermes-swarm-crewai
# ... salin Dockerfile, requirements.txt, main.py, crew.py, llm_client.py, README.md ...
git add .
git commit -m "feat: hermes external swarm (crewai) gateway"
git push                              # build otomatis jalan di HF
```

Set secrets via **HF UI**: Space → *Settings* → *Variables and secrets* →
tambahkan `GROQ_API_KEY`, `PROXY_TOKEN` (+ opsional `CLOUDFLARE_ACCOUNT_ID`, `CF_BROWSER_TOKEN`,
+ opsional `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` untuk auto-simpan hasil swarm → dok 09 §7).
**Jangan** taruh secret di `Dockerfile`/repo.

---

## 8. Verifikasi (smoke test)

```bash
SPACE="https://<user>-hermes-swarm-crewai.hf.space"

# health (tanpa auth)
curl -s "$SPACE/health"
# → {"ok":true,"engine":"crewai"}

# run (dengan shared secret)
curl -s -X POST "$SPACE/run" \
  -H "Authorization: Bearer $PROXY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"task":"Ringkas 3 poin tren edge AI 2026."}'
# → {"ok":true,"result":"...","engine":"crewai","retries":0}

# auth gagal harus 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST "$SPACE/run" \
  -H "Authorization: Bearer salah" -d '{"task":"x"}'
# → 401
```
First request setelah idle bisa lambat (cold start / wake-up). Itu **normal** untuk HF free.

---

## 9. Keep-alive (patch, bukan SLA)

HF free tidur ~48 jam idle. Patch ringan: ping `/health` tiap ~30 menit.
- **cron-job.org** (gratis): job GET `$SPACE/health` interval 30 menit.
- Atau **Cloudflare Cron Trigger** di Worker terpisah: `fetch($SPACE/health)`.

> ⚠️ Truth-Lock: keep-alive **mengurangi** frekuensi tidur, **tidak menjamin** uptime.
> Saat maintenance HF, Space tetap bisa mati. Untuk produksi kritis → VPS/cloud berbayar.

---

## 10. Wire-back ke Worker edge

Di Worker (Hono), tambahkan router `/api/ext/*` yang memanggil Space + fallback jujur:

```ts
// src/routes/ext.ts (ringkas)
app.post('/api/ext/swarm', async (c) => {
  const auth = c.req.header('Authorization')
  if (auth !== `Bearer ${c.env.PROXY_TOKEN}`) return c.json({ error: 'unauthorized' }, 401)

  const body = await c.req.json()
  try {
    const r = await fetch(`${c.env.HF_SWARM_URL}/run`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${c.env.PROXY_TOKEN}`,   // shared secret
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ task: body.task }),
      signal: AbortSignal.timeout(60_000),                // jaga CPU edge
    })
    if (!r.ok) throw new Error(`space ${r.status}`)
    return c.json(await r.json())
  } catch (e) {
    // FALLBACK JUJUR: Space tidur/mati → degradasi anggun (dok 07 §5)
    return c.json({
      ok: false,
      fallback: true,
      message: 'Swarm eksternal sedang offline; gunakan jalur edge ringan.',
    }, 200)
  }
})
```

Secrets Worker (sama persis dengan Space): 
```bash
wrangler pages secret put PROXY_TOKEN
wrangler pages secret put HF_SWARM_URL        # mis. https://<user>-hermes-swarm-crewai.hf.space
```

---

## 11. Checklist runbook (DoD)

- [ ] Token HF yang dipakai = **Write** & **baru/rotated** (bukan token bocor).
- [ ] Space dibuat **private**, SDK **docker**, `app_port: 7860`.
- [ ] `Dockerfile` + `requirements.txt` (pinned) + `main.py` + engine push & build hijau.
- [ ] Secrets di-set via **HF UI** (`GROQ_API_KEY`, `PROXY_TOKEN`), bukan di repo.
- [ ] `GET /health` → 200; `POST /run` butuh `PROXY_TOKEN` (salah → 401).
- [ ] Worker `/api/ext/*` memanggil Space + **fallback jujur** saat offline.
- [ ] `PROXY_TOKEN` Worker == secret Space (sama persis).
- [ ] Keep-alive cron aktif (opsional) — dipahami sebagai patch, bukan SLA.
- [ ] Tidak ada secret di git/frontend/log; kredensial bocor sudah dirotasi.

---
*Konsisten dengan dok 06 (kenapa eksternal) & dok 07 (arsitektur penuh). Untuk keputusan
"kapan pakai ini" + workflow gabungan CF+HF → skill `sovereign-fullstack-hybrid`. Untuk
auto-simpan hasil swarm ke Supabase (`supabase-py`) → dok 09 §7 + skill `sovereign-supabase-vault`.*
