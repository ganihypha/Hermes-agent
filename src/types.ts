// Cloudflare bindings + environment for Hermes Agent (edge-native)
export type Bindings = {
  // Workers AI (LLM fallback + embeddings)
  AI: Ai
  // KV: raw memory store (source of truth v1)
  HERMES_MEM: KVNamespace
  // Vectorize: semantic recall (topK) — optional at runtime
  HERMES_VEC?: VectorizeIndex
  // Browser Rendering binding (Puppeteer fallback)
  BROWSER?: Fetcher

  // --- Secrets ---
  PROXY_TOKEN?: string
  GROQ_API_KEY?: string
  CLOUDFLARE_ACCOUNT_ID?: string
  CF_BROWSER_TOKEN?: string
  // Optional Supabase archive (F10)
  SUPABASE_URL?: string
  SUPABASE_SERVICE_KEY?: string
}

export type MemoryEntry = {
  id: string
  text: string
  tags: string[]
  ts: number
  user: string
}

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  name?: string
  tool_call_id?: string
}
