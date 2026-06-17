import type { FC } from 'hono/jsx'
import { Shell, Header, SettingsModal } from './layout'

export const ChatPage: FC = () => (
  <Shell title="Hermes — Chat" active="chat">
    <div class="flex flex-col" style="height:100dvh">
      <Header active="chat" />

      <main id="message-list" class="scroll-area flex-1 overflow-y-auto px-4 py-6">
        <div class="max-w-3xl mx-auto flex flex-col gap-4">
          <div id="empty-state" class="text-center mt-10">
            <div class="text-5xl mb-3 theme-accent-text"><i class="fa-solid fa-hexagon-nodes"></i></div>
            <h1 class="text-xl font-semibold mb-1">Hermes Agent</h1>
            <p class="theme-muted text-sm mb-6">Personal edge AI — memory + web tools. Runs on Cloudflare.</p>
            <div class="flex flex-wrap gap-2 justify-center">
              <button class="chip px-3 py-1.5 text-sm" data-suggest="ingat: warna brand utama indigo #6366f1">🧠 ingat: …</button>
              <button class="chip px-3 py-1.5 text-sm" data-suggest="ringkas halaman https://hono.dev">🌐 ringkas halaman…</button>
              <button class="chip px-3 py-1.5 text-sm" data-suggest="Apa itu Cloudflare Workers?">💬 tanya bebas</button>
            </div>
          </div>
        </div>
      </main>

      <footer class="theme-panel border-t theme-border safe-bottom">
        <div class="max-w-3xl mx-auto px-4 py-3">
          <div class="flex items-end gap-2">
            <select id="model-select" title="Model"
              class="theme-card2 border theme-border rounded-lg px-2 py-2 text-xs theme-muted outline-none max-w-[42%] sm:max-w-[200px]">
              <option value="llama-3.3-70b-versatile">Groq · 70B</option>
              <option value="llama-3.1-8b-instant">Groq · 8B fast</option>
              <option value="@cf/meta/llama-3.1-8b-instruct">Workers AI · 8B (free)</option>
              <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">Workers AI · 70B</option>
            </select>
            <textarea id="composer" rows={1} placeholder="Message Hermes…  (Enter to send, Shift+Enter newline)"
              class="flex-1 theme-card2 border theme-border rounded-xl px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500"></textarea>
            <button id="send-btn" class="theme-accent-bg text-white rounded-full w-11 h-11 flex items-center justify-center glow shrink-0">
              <i class="fa-solid fa-arrow-up"></i>
            </button>
          </div>
          <div class="text-[11px] theme-muted mt-1.5 text-center">
            HITL on · risky actions need approval · keys stay server-side (BYOK)
          </div>
        </div>
      </footer>
    </div>
    <SettingsModal />
    <script src="/static/chat.js"></script>
  </Shell>
)

export const MemoryPage: FC = () => (
  <Shell title="Hermes — Memory" active="memory">
    <div class="flex flex-col" style="min-height:100dvh">
      <Header active="memory" />
      <main class="flex-1 px-4 py-6">
        <div class="max-w-3xl mx-auto">
          <div class="flex items-center gap-2 mb-4">
            <h1 class="text-lg font-semibold"><i class="fa-solid fa-brain theme-accent-text mr-2"></i>Memory</h1>
            <span class="text-xs theme-muted" id="mem-count"></span>
            <button id="refresh-mem" class="ml-auto chip px-3 py-1.5 text-sm theme-muted"><i class="fa-solid fa-rotate mr-1"></i>Refresh</button>
          </div>
          <div class="flex gap-2 mb-5">
            <input id="new-mem" placeholder="Add a memory (fact, preference, decision)…"
              class="flex-1 theme-card2 border theme-border rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500" />
            <button id="add-mem" class="theme-accent-bg text-white rounded-lg px-4 text-sm font-medium glow">Save</button>
          </div>
          <div id="mem-list" class="flex flex-col gap-2">
            <div class="theme-muted text-sm text-center py-8">Loading…</div>
          </div>
        </div>
      </main>
      <SettingsModal />
    </div>
    <script src="/static/memory.js"></script>
  </Shell>
)
