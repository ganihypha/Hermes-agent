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

  // --- Optional external HF Spaces (dok 06/07/08) ---
  // Each is a full https URL to the Space, e.g. https://<user>-hermes-crewai.hf.space
  HF_LANGCHAIN_URL?: string
  HF_LANGGRAPH_URL?: string
  HF_CREWAI_URL?: string
  HF_N8N_URL?: string
  N8N_WEBHOOK_TOKEN?: string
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
