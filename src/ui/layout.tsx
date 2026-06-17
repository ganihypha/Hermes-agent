import type { FC, PropsWithChildren } from 'hono/jsx'

const CDN = {
  tailwind: 'https://cdn.tailwindcss.com',
  fa: 'https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css',
  marked: 'https://cdn.jsdelivr.net/npm/marked@12.0.0/marked.min.js',
  hljs: 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js',
  hljsCss: 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/github-dark.min.css',
  inter: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap'
}

export const Shell: FC<PropsWithChildren<{ title: string; active: 'chat' | 'memory' }>> = ({ title, active, children }) => {
  return (
    <html lang="en" data-theme="hermes-official">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="theme-color" content="#0a0e1a" />
        <title>{title}</title>
        <link rel="manifest" href="/static/manifest.json" />
        <link rel="icon" href="/static/icon.svg" />
        <script src={CDN.tailwind}></script>
        <link href={CDN.fa} rel="stylesheet" />
        <link href={CDN.hljsCss} rel="stylesheet" />
        <link href={CDN.inter} rel="stylesheet" />
        <link href="/static/theme.css" rel="stylesheet" />
      </head>
      <body class="h-full">
        {children}
        <script src={CDN.marked}></script>
        <script src={CDN.hljs}></script>
      </body>
    </html>
  )
}

export const Header: FC<{ active: 'chat' | 'memory' }> = ({ active }) => (
  <header class="theme-panel border-b theme-border sticky top-0 z-20">
    <div class="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
      <div class="flex items-center gap-2">
        <span class="theme-accent-text"><i class="fa-solid fa-hexagon-nodes"></i></span>
        <span class="font-semibold tracking-tight">Hermes</span>
        <span class="text-[11px] theme-muted hidden sm:inline">edge agent</span>
      </div>
      <div class="flex items-center gap-1.5 ml-2">
        <span id="status-dot" class="status-dot status-idle"></span>
        <span id="status-text" class="text-xs theme-muted">idle</span>
      </div>
      <nav class="ml-auto flex items-center gap-1 text-sm">
        <a href="/chat" class={`px-3 py-1.5 rounded-lg ${active === 'chat' ? 'theme-accent-subtle theme-accent-text' : 'theme-muted'}`}>
          <i class="fa-regular fa-comment mr-1"></i>Chat
        </a>
        <a href="/memory" class={`px-3 py-1.5 rounded-lg ${active === 'memory' ? 'theme-accent-subtle theme-accent-text' : 'theme-muted'}`}>
          <i class="fa-solid fa-brain mr-1"></i>Memory
        </a>
        <button id="settings-btn" class="px-3 py-1.5 rounded-lg theme-muted glow">
          <i class="fa-solid fa-gear"></i>
        </button>
      </nav>
    </div>
  </header>
)

export const SettingsModal: FC = () => (
  <div id="settings-modal" class="hidden fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
    <div class="theme-card rounded-2xl border theme-border w-full max-w-md p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-semibold"><i class="fa-solid fa-gear mr-2 theme-accent-text"></i>Settings</h2>
        <button id="settings-close" class="theme-muted"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <label class="block text-sm theme-muted mb-1">PROXY_TOKEN (gate — never your provider key)</label>
      <input id="token-input" type="password" placeholder="dev-token"
        class="w-full theme-card2 border theme-border rounded-lg px-3 py-2 mb-4 text-sm outline-none focus:border-indigo-500" />
      <label class="block text-sm theme-muted mb-1">Theme</label>
      <select id="theme-select" class="w-full theme-card2 border theme-border rounded-lg px-3 py-2 mb-4 text-sm outline-none">
        <option value="hermes-official">Hermes Official (navy + indigo)</option>
        <option value="hermes-os">Hermes OS (electric blue)</option>
      </select>
      <button id="save-settings" class="w-full theme-accent-bg text-white rounded-lg py-2 text-sm font-medium glow">Save</button>
    </div>
  </div>
)
