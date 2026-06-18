import { Hono } from 'hono'
import type { Bindings } from '../types'
import { requireToken } from '../lib/auth'

/**
 * /api/ext/* — External multi-space orchestration router (dok 06/07/08).
 *
 * The Worker edge stays the single orchestrator. Heavy / Python / long-running
 * work is delegated to HF Spaces (Docker) over REST with a shared PROXY_TOKEN.
 * Every call degrades gracefully: if a Space is asleep/offline, we return a
 * 200 with `{ ok:false, fallback:true }` so the edge keeps working (Truth-Lock).
 *
 * Spaces (set as Worker secrets / vars — never in git):
 *   HF_LANGCHAIN_URL  → tool-augmented single-LLM gateway
 *   HF_LANGGRAPH_URL  → self-healing state machine (retry ≤3)
 *   HF_CREWAI_URL     → multi-agent crew (researcher → writer)
 *   HF_N8N_URL        → n8n automation (webhook trigger)
 */

const ext = new Hono<{ Bindings: Bindings }>()

ext.use('/api/ext/*', requireToken)

const TIMEOUT_MS = 60_000

type SpaceKey = 'langchain' | 'langgraph' | 'crewai' | 'n8n'

function spaceUrl(env: Bindings, key: SpaceKey): string | undefined {
  switch (key) {
    case 'langchain':
      return env.HF_LANGCHAIN_URL
    case 'langgraph':
      return env.HF_LANGGRAPH_URL
    case 'crewai':
      return env.HF_CREWAI_URL
    case 'n8n':
      return env.HF_N8N_URL
  }
}

/** Generic POST to an HF Space /run endpoint with honest fallback. */
async function callSpace(
  env: Bindings,
  key: SpaceKey,
  path: string,
  payload: unknown
): Promise<Response> {
  const base = spaceUrl(env, key)
  if (!base) {
    return jsonFallback(
      key,
      `Space "${key}" belum dikonfigurasi (set HF_${key.toUpperCase()}_URL). Jalur edge tetap jalan.`
    )
  }
  try {
    const r = await fetch(`${base.replace(/\/+$/, '')}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.PROXY_TOKEN || 'dev-token'}`
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    const text = await r.text()
    let data: unknown
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }
    if (!r.ok) {
      return new Response(
        JSON.stringify({ ok: false, engine: key, status: r.status, error: data }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }
    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (e: any) {
    // Space asleep / cold-start timeout / network — honest graceful degradation.
    return jsonFallback(
      key,
      `Swarm "${key}" sedang offline/tidur (${String(e?.name || e)}). Gunakan jalur edge ringan.`
    )
  }
}

function jsonFallback(engine: string, message: string): Response {
  return new Response(
    JSON.stringify({ ok: false, fallback: true, engine, message }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  )
}

// ---- Health/status of all external spaces ----------------------------------

ext.get('/api/ext/status', async (c) => {
  const keys: SpaceKey[] = ['langchain', 'langgraph', 'crewai', 'n8n']
  const results = await Promise.all(
    keys.map(async (key) => {
      const base = spaceUrl(c.env, key)
      if (!base) return { engine: key, configured: false, online: false }
      try {
        const r = await fetch(`${base.replace(/\/+$/, '')}/health`, {
          signal: AbortSignal.timeout(8_000)
        })
        return { engine: key, configured: true, online: r.ok }
      } catch {
        return { engine: key, configured: true, online: false }
      }
    })
  )
  return c.json({ ok: true, spaces: results, ts: Date.now() })
})

// ---- LangChain tools gateway -----------------------------------------------
ext.post('/api/ext/langchain', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  return callSpace(c.env, 'langchain', '/run', {
    task: body.task || body.prompt || '',
    context: body.context ?? null
  })
})

// ---- LangGraph self-healing state machine ----------------------------------
ext.post('/api/ext/langgraph', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  return callSpace(c.env, 'langgraph', '/run', {
    task: body.task || '',
    context: body.context ?? null,
    max_retry: typeof body.max_retry === 'number' ? body.max_retry : 3
  })
})

// ---- CrewAI multi-agent swarm ----------------------------------------------
ext.post('/api/ext/crewai', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  return callSpace(c.env, 'crewai', '/run', {
    topic: body.topic || body.task || ''
  })
})

// ---- Unified "swarm" entry: pick engine, default crewai --------------------
ext.post('/api/ext/swarm', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const engine = (body.engine as SpaceKey) || 'crewai'
  if (engine === 'n8n') return c.json({ ok: false, error: 'use /api/ext/n8n for webhooks' }, 400)
  const payload =
    engine === 'crewai'
      ? { topic: body.topic || body.task || '' }
      : { task: body.task || body.topic || '', context: body.context ?? null, max_retry: body.max_retry ?? 3 }
  return callSpace(c.env, engine, '/run', payload)
})

// ---- n8n webhook trigger ----------------------------------------------------
ext.post('/api/ext/n8n', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const path = (body.path || '').toString().replace(/^\/+/, '')
  if (!path) return c.json({ ok: false, error: 'webhook path required' }, 400)
  const base = c.env.HF_N8N_URL
  if (!base) return jsonFallback('n8n', 'HF_N8N_URL belum dikonfigurasi.')
  try {
    const r = await fetch(`${base.replace(/\/+$/, '')}/webhook/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${c.env.N8N_WEBHOOK_TOKEN || c.env.PROXY_TOKEN || 'dev-token'}`
      },
      body: JSON.stringify(body.payload ?? {}),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    const text = await r.text()
    return new Response(text, {
      status: r.ok ? 200 : 200,
      headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json' }
    })
  } catch (e: any) {
    return jsonFallback('n8n', `n8n offline (${String(e?.name || e)}).`)
  }
})

// ---- n8n callback receiver (n8n → Worker) ----------------------------------
ext.post('/api/ext/n8n-callback', async (c) => {
  // Shared-secret gated by requireToken already. Persist callback to KV best-effort.
  const body = await c.req.json().catch(() => ({}))
  try {
    if (c.env.HERMES_MEM) {
      const id = `n8n-cb:${Date.now()}`
      await c.env.HERMES_MEM.put(id, JSON.stringify({ ...body, ts: Date.now() }), {
        expirationTtl: 86400
      })
    }
  } catch {
    /* non-fatal */
  }
  return c.json({ ok: true, received: true })
})

export default ext
