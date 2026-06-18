import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Bindings } from './types'
import api from './routes/api'
import ext from './routes/ext'
import { ChatPage, MemoryPage } from './ui/pages'

const app = new Hono<{ Bindings: Bindings }>()

// CORS for API/proxy (own origin in prod; permissive helps local dev tools).
app.use('/v1/*', cors())
app.use('/api/*', cors())

// Mount API + proxy routes, plus the external orchestration router.
app.route('/', api)
app.route('/', ext)

// ---- UI pages --------------------------------------------------------------
app.get('/', (c) => c.redirect('/chat'))
app.get('/chat', (c) => c.html(<ChatPage /> as unknown as string))
app.get('/memory', (c) => c.html(<MemoryPage /> as unknown as string))

export default app
