import type { Context, Next } from 'hono'
import type { Bindings } from '../types'

/**
 * Bearer auth gate. All /v1/* and /api/* endpoints require
 * `Authorization: Bearer <PROXY_TOKEN>`. The frontend only ever holds the
 * PROXY_TOKEN (a gate) — never a provider key (BYOK, SSOT §4.2).
 *
 * In local dev, if PROXY_TOKEN secret is unset we allow a default
 * "dev-token" so the UI is testable without secrets. In production the
 * secret MUST be set.
 */
export const requireToken = async (
  c: Context<{ Bindings: Bindings }>,
  next: Next
) => {
  const configured = c.env.PROXY_TOKEN || 'dev-token'
  const header = c.req.header('Authorization') || ''
  const token = header.replace(/^Bearer\s+/i, '').trim()
  if (!token || token !== configured) {
    return c.json({ error: 'unauthorized', detail: 'missing or invalid PROXY_TOKEN' }, 401)
  }
  await next()
}
