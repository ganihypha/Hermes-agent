import type { Bindings } from '../types'

/**
 * Minimal Supabase (PostgREST) helper — OPTIONAL archive layer (F10, dok 09).
 * service_role key is server-side ONLY (never to browser). Degrades gracefully:
 * if Supabase is unconfigured/offline, callers fall back honestly.
 */

export function supabaseConfigured(env: Bindings): boolean {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY)
}

function headers(env: Bindings): HeadersInit {
  return {
    'Content-Type': 'application/json',
    apikey: env.SUPABASE_SERVICE_KEY!,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
    Prefer: 'return=representation'
  }
}

export async function sbInsert(
  env: Bindings,
  table: string,
  row: Record<string, unknown>
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  if (!supabaseConfigured(env)) return { ok: false, error: 'supabase not configured' }
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: headers(env),
      body: JSON.stringify(row)
    })
    if (!r.ok) return { ok: false, error: `supabase ${r.status}: ${(await r.text()).slice(0, 200)}` }
    return { ok: true, data: await r.json() }
  } catch (e: any) {
    return { ok: false, error: String(e?.message || e) }
  }
}

export async function sbSelect(
  env: Bindings,
  table: string,
  query = ''
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  if (!supabaseConfigured(env)) return { ok: false, error: 'supabase not configured' }
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}${query ? '?' + query : ''}`, {
      headers: headers(env)
    })
    if (!r.ok) return { ok: false, error: `supabase ${r.status}` }
    return { ok: true, data: await r.json() }
  } catch (e: any) {
    return { ok: false, error: String(e?.message || e) }
  }
}
