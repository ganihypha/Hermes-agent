import type { Bindings, ChatMessage } from '../types'

export const DEFAULT_MODEL = 'llama-3.3-70b-versatile' // Groq
export const WORKERS_AI_DEFAULT = '@cf/meta/llama-3.1-8b-instruct'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export function isWorkersAiModel(model: string): boolean {
  return model.startsWith('@cf/')
}

/**
 * Stream a chat completion as an SSE-compatible ReadableStream of bytes,
 * routing by model:
 *   - "@cf/*"  → Workers AI (free, edge, no key leak)
 *   - else     → Groq (default, fast)
 * Returns a Response body stream of OpenAI-style SSE chunks.
 */
export async function streamChat(
  env: Bindings,
  messages: ChatMessage[],
  model: string
): Promise<Response> {
  if (isWorkersAiModel(model)) {
    return streamWorkersAi(env, messages, model)
  }
  return streamGroq(env, messages, model)
}

async function streamGroq(
  env: Bindings,
  messages: ChatMessage[],
  model: string
): Promise<Response> {
  if (!env.GROQ_API_KEY) {
    return sseError('GROQ_API_KEY not configured on server. Set it as a secret, or switch to a @cf/* Workers AI model in Settings.')
  }
  const upstream = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.GROQ_API_KEY}`
    },
    body: JSON.stringify({ model, messages, stream: true, temperature: 0.6 })
  })
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '')
    return sseError(`Groq error ${upstream.status}: ${detail.slice(0, 300)}`)
  }
  // Groq already returns OpenAI SSE — pass through.
  return new Response(upstream.body, {
    headers: sseHeaders()
  })
}

async function streamWorkersAi(
  env: Bindings,
  messages: ChatMessage[],
  model: string
): Promise<Response> {
  // Workers AI returns its own SSE stream; re-wrap into OpenAI-style chunks.
  const aiStream: any = await env.AI.run(model as any, {
    messages,
    stream: true
  })
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()
  const reader = (aiStream as ReadableStream).getReader()

  const out = new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
        return
      }
      // Workers AI streams "data: {response: "..."}" lines. Re-emit as OpenAI delta.
      const chunk = decoder.decode(value, { stream: true })
      for (const line of chunk.split('\n')) {
        const t = line.trim()
        if (!t.startsWith('data:')) continue
        const payload = t.slice(5).trim()
        if (payload === '[DONE]') continue
        try {
          const obj = JSON.parse(payload)
          const text = obj.response ?? ''
          if (text) {
            const openai = {
              choices: [{ delta: { content: text }, index: 0, finish_reason: null }]
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(openai)}\n\n`))
          }
        } catch {
          /* ignore malformed line */
        }
      }
    }
  })
  return new Response(out, { headers: sseHeaders() })
}

/** Non-streaming completion (used by the tool-loop). Returns assistant text. */
export async function completeChat(
  env: Bindings,
  messages: ChatMessage[],
  model: string
): Promise<string> {
  if (isWorkersAiModel(model)) {
    const res: any = await env.AI.run(model as any, { messages, stream: false })
    return res?.response ?? ''
  }
  if (!env.GROQ_API_KEY) throw new Error('GROQ_API_KEY not configured')
  const r = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
    body: JSON.stringify({ model, messages, temperature: 0.5 })
  })
  if (!r.ok) throw new Error(`Groq ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const j: any = await r.json()
  return j?.choices?.[0]?.message?.content ?? ''
}

function sseHeaders(): HeadersInit {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  }
}

function sseError(message: string): Response {
  const encoder = new TextEncoder()
  const body = new ReadableStream({
    start(controller) {
      const chunk = { choices: [{ delta: { content: `⚠️ ${message}` }, index: 0, finish_reason: 'stop' }] }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`))
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    }
  })
  return new Response(body, { headers: sseHeaders() })
}
