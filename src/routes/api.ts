import { Hono } from 'hono'
import type { Bindings, ChatMessage } from '../types'
import { requireToken } from '../lib/auth'
import { streamChat, DEFAULT_MODEL, WORKERS_AI_DEFAULT } from '../lib/llm'
import { saveMemory, listMemories, deleteMemory, recall } from '../lib/memory'
import { crawlAndSummarize } from '../lib/crawl'
import { buildSystemPrompt } from '../lib/prompt'
import { sbInsert, sbSelect, supabaseConfigured } from '../lib/supabase'

const api = new Hono<{ Bindings: Bindings }>()

// All API + proxy endpoints are gated.
api.use('/v1/*', requireToken)
api.use('/api/memory', requireToken)
api.use('/api/memory/*', requireToken)
api.use('/api/tools/*', requireToken)
api.use('/api/intel', requireToken)

// ---- LLM proxy (OpenAI-compatible) -----------------------------------------

api.get('/v1/models', (c) => {
  return c.json({
    object: 'list',
    data: [
      { id: 'llama-3.3-70b-versatile', object: 'model', owned_by: 'groq' },
      { id: 'llama-3.1-8b-instant', object: 'model', owned_by: 'groq' },
      { id: '@cf/meta/llama-3.1-8b-instruct', object: 'model', owned_by: 'workers-ai' },
      { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', object: 'model', owned_by: 'workers-ai' }
    ]
  })
})

api.post('/v1/chat/completions', async (c) => {
  let body: any
  try { body = await c.req.json() } catch { return c.json({ error: 'invalid json' }, 400) }

  const model: string = body.model || DEFAULT_MODEL
  const incoming: ChatMessage[] = Array.isArray(body.messages) ? body.messages : []

  // Semantic recall: embed last user msg → inject relevant memories.
  const lastUser = [...incoming].reverse().find((m) => m.role === 'user')
  let recalled: string[] = []
  if (lastUser?.content) {
    recalled = (await recall(c.env, lastUser.content)).map((r) => r.text)
  }

  // Prepend / replace system prompt with the Hermes operator prompt + memories.
  const withoutSystem = incoming.filter((m) => m.role !== 'system')
  const messages: ChatMessage[] = [
    { role: 'system', content: buildSystemPrompt(recalled) },
    ...withoutSystem
  ]

  return streamChat(c.env, messages, model)
})

// ---- Memory (KV) -----------------------------------------------------------

api.get('/api/memory', async (c) => {
  return c.json({ memories: await listMemories(c.env) })
})

api.post('/api/memory', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const text = (body.text || '').trim()
  if (!text) return c.json({ error: 'text required' }, 400)
  const tags = Array.isArray(body.tags) ? body.tags : []
  const entry = await saveMemory(c.env, text, tags)
  return c.json({ ok: true, memory: entry })
})

api.delete('/api/memory/:id', async (c) => {
  await deleteMemory(c.env, c.req.param('id'))
  return c.json({ ok: true })
})

api.post('/api/memory/recall', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const q = (body.query || '').trim()
  if (!q) return c.json({ error: 'query required' }, 400)
  return c.json({ matches: await recall(c.env, q, body.topK || 4) })
})

// ---- Web tool: crawl + summarize -------------------------------------------

api.post('/api/tools/crawl', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const url = (body.url || '').trim()
  if (!/^https?:\/\//i.test(url)) return c.json({ error: 'valid http(s) url required' }, 400)
  const result = await crawlAndSummarize(c.env, url, body.question)
  return c.json(result)
})

// ---- Optional Supabase archive (F10) ---------------------------------------

api.post('/api/intel', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  if (!supabaseConfigured(c.env)) {
    // Honest graceful degradation — chat + KV keep working.
    return c.json({ ok: false, archived: false, reason: 'supabase not configured (optional layer offline)' })
  }
  const res = await sbInsert(c.env, 'target_intel', {
    user_id: body.user_id || 'reza',
    source_url: body.source_url || null,
    extracted_data: body.extracted_data || {},
    raw_text_fallback: body.raw_text_fallback || null
  })
  return c.json({ ok: res.ok, archived: res.ok, data: res.data, error: res.error })
})

api.get('/api/intel', async (c) => {
  if (!supabaseConfigured(c.env)) {
    return c.json({ ok: false, rows: [], reason: 'supabase not configured (optional layer offline)' })
  }
  const res = await sbSelect(c.env, 'target_intel', 'order=created_at.desc&limit=20')
  return c.json({ ok: res.ok, rows: res.data || [], error: res.error })
})

// ---- Health ----------------------------------------------------------------

api.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'my-hermes-agnt',
    ts: Date.now(),
    bindings: {
      ai: Boolean(c.env.AI),
      kv: Boolean(c.env.HERMES_MEM),
      vectorize: Boolean(c.env.HERMES_VEC),
      browser: Boolean(c.env.BROWSER)
    },
    providers: {
      groq: Boolean(c.env.GROQ_API_KEY),
      workersAiDefault: WORKERS_AI_DEFAULT
    },
    supabase: supabaseConfigured(c.env),
    externalSpaces: {
      langchain: Boolean(c.env.HF_LANGCHAIN_URL),
      langgraph: Boolean(c.env.HF_LANGGRAPH_URL),
      crewai: Boolean(c.env.HF_CREWAI_URL),
      n8n: Boolean(c.env.HF_N8N_URL)
    }
  })
})

export default api
