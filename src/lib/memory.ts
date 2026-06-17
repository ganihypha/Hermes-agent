import type { Bindings, MemoryEntry } from '../types'

const KEY_PREFIX = 'mem:'
const EMBED_MODEL = '@cf/baai/bge-base-en-v1.5' // 768-d; index created accordingly

function uuid(): string {
  return crypto.randomUUID()
}

/** Save a memory: KV (source of truth) + best-effort Vectorize embed. */
export async function saveMemory(
  env: Bindings,
  text: string,
  tags: string[] = [],
  user = 'reza'
): Promise<MemoryEntry> {
  const entry: MemoryEntry = { id: uuid(), text, tags, ts: Date.now(), user }
  await env.HERMES_MEM.put(KEY_PREFIX + entry.id, JSON.stringify(entry))

  // Best-effort semantic index — degrade gracefully if Vectorize/AI absent.
  try {
    if (env.HERMES_VEC && env.AI) {
      const values = await embed(env, text)
      if (values) {
        await env.HERMES_VEC.upsert([
          { id: entry.id, values, metadata: { text, tags: tags.join(','), ts: entry.ts } }
        ])
      }
    }
  } catch (e) {
    console.error('vectorize upsert failed (non-fatal):', e)
  }
  return entry
}

/** List all memories (newest first). */
export async function listMemories(env: Bindings): Promise<MemoryEntry[]> {
  const out: MemoryEntry[] = []
  let cursor: string | undefined
  do {
    const res = await env.HERMES_MEM.list({ prefix: KEY_PREFIX, cursor })
    for (const k of res.keys) {
      const v = await env.HERMES_MEM.get(k.name)
      if (v) {
        try { out.push(JSON.parse(v)) } catch { /* skip */ }
      }
    }
    cursor = res.list_complete ? undefined : res.cursor
  } while (cursor)
  return out.sort((a, b) => b.ts - a.ts)
}

/** Delete one memory by id (KV + Vectorize best-effort). */
export async function deleteMemory(env: Bindings, id: string): Promise<void> {
  await env.HERMES_MEM.delete(KEY_PREFIX + id)
  try {
    if (env.HERMES_VEC) await env.HERMES_VEC.deleteByIds([id])
  } catch (e) {
    console.error('vectorize delete failed (non-fatal):', e)
  }
}

/** Embed text via Workers AI bge. Returns vector or null. */
export async function embed(env: Bindings, text: string): Promise<number[] | null> {
  try {
    const res: any = await env.AI.run(EMBED_MODEL, { text: [text] })
    const vec = res?.data?.[0]
    return Array.isArray(vec) ? vec : null
  } catch (e) {
    console.error('embed failed:', e)
    return null
  }
}

/**
 * Semantic recall: embed query → Vectorize topK → return matching memories.
 * Degrades gracefully (returns []) if Vectorize/AI unavailable.
 */
export async function recall(
  env: Bindings,
  query: string,
  topK = 4
): Promise<{ text: string; score: number; id: string }[]> {
  try {
    if (!env.HERMES_VEC || !env.AI) return []
    const values = await embed(env, query)
    if (!values) return []
    const res = await env.HERMES_VEC.query(values, { topK, returnMetadata: true })
    return (res.matches || [])
      .filter((m: any) => m.score > 0.4)
      .map((m: any) => ({
        id: m.id,
        score: m.score,
        text: String(m.metadata?.text || '')
      }))
      .filter((m) => m.text)
  } catch (e) {
    console.error('recall failed (non-fatal):', e)
    return []
  }
}
