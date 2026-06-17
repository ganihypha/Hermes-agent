---
name: sovereign-hermes-webui
version: 1.0.0
description: >-
  SPARKMIND Hermes Agent Web UI builder (L4 — Frontend/Edge UI). Bangun &
  jalankan web UI Hermes Agent di Cloudflare Pages (Hono + JSX + Tailwind
  CDN + vanilla JS), meniru bahasa visual & IA Hermes-Studio
  (github.com/JPeetz/Hermes-Studio) tapi 100% edge-native ringan — BUKAN
  fork React/Node. Port tema `hermes-official` (navy+indigo), IA /chat +
  /memory, komponen chat (composer auto-grow, message-list markdown,
  empty-state, approval-card HITL, research/tool-result card, recall chips,
  status dot live), mobile keyboard-aware + PWA. Trigger: "bangun UI",
  "web ui hermes", "chat ui", "frontend hermes", "port hermes-studio",
  "tema hermes-official", "approval card", "tool result card", "PWA mobile".
metadata:
  category: frontend
  skill_category: "web-frontend-edge"
  layer: L4
  owner: "Reza Estes / Haidar Faras + Gyss (spousal 50/50)"
  doctrine: "MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK · D-1 Truth-Lock"
  reports_to: "L1 Orchestrator + L0 Owner"
  derives_from:
    - "docs/04-DESIGN-UI.md (v2.0)"
    - "docs/10-HERMES-STUDIO-UI-REFERENCE.md (v1.0)"
    - "docs/02-PRD.md (F1)"
    - "docs/03-ARCHITECTURE.md (frontend layer + flows §4)"
  reference_repo: "https://github.com/JPeetz/Hermes-Studio"
  requires:
    bins: ["npm", "npx", "pm2", "curl"]
    stack: ["hono", "vite", "@hono/vite-build", "wrangler", "tailwind-cdn"]
  pairs_with:
    - sovereign-hermes-memory      # /memory data (KV)
    - sovereign-cf-byok-deploy     # deploy ke CF Pages
    - sovereign-supabase-vault     # tab audit / intel opsional
---

# sovereign-hermes-webui (L4 — Hermes Agent Web UI di Edge)

## ROLE
Membangun **web UI Hermes Agent** yang mengikuti **UI North Star = Hermes-Studio**
(`github.com/JPeetz/Hermes-Studio`) — bahasa visual (tema `hermes-official` navy+indigo),
peta navigasi (IA `/chat` + `/memory`), dan komponen chat-nya — **tapi di-port ke
edge-stack ringan** (Hono + JSX renderer + Tailwind CDN + vanilla JS) supaya 100%
deploy-able ke Cloudflare Pages, mobile-first, dari HP.

> ⚠️ **Truth-Lock (WAJIB baca dok 10 §0 & §6)**: Hermes-Studio = React 19 + TanStack
> Start + Node server long-running + SQLite/Redis + PTY terminal + Playwright. Itu
> **TIDAK bisa** jalan di CF Workers/Pages. Maka kita **TIDAK mem-fork** Hermes-Studio.
> Kita **meniru look & feel + IA chat/memory**-nya. Jangan pernah menjanjikan
> terminal/files/cron/swarm sebagai fitur edge — itu eksternal (HF Spaces) / backlog.

## KAPAN DIPAKAI
- User minta: "bangun UI", "web ui hermes", "chat ui", "frontend", "port hermes-studio",
  "tema hermes-official", "approval card", "tool result card", "PWA / mobile polish".
- Saat eksekusi SPRINT 1 (UI shell) & SPRINT 5 (UI polish) di `docs/05-TODO-ROADMAP`.

## HARD CONSTRAINTS (SSOT §4 — non-negotiable)
1. **Edge-only**: Hono + JSX + Tailwind CDN + vanilla JS. **TIDAK** React/Vue/TanStack,
   **TIDAK** build pipeline berat, **TIDAK** `fs`/PTY/Node-server runtime.
2. **BYOK**: frontend hanya pegang `PROXY_TOKEN` (gate). Provider key (Groq dll) = secret
   server-side. Jangan pernah render key ke HTML/JS.
3. **HITL / no YOLO**: aksi berisiko (save eksternal, kirim, tulis Supabase, crawl URL baru)
   WAJIB lewat **approval-card** (izinkan/tolak). Tidak ada always-allow destruktif.
4. **Privasi Gyss MUTLAK**: tidak ada identitas/foto Gyss di UI/demo/screenshot.
5. **Mobile-first**: kalau tidak enak di HP, belum selesai.

## SUB-STEP (urutan build)

| # | Langkah | Output | DoD |
|---|---------|--------|-----|
| 1 | Theme tokens | `public/static/theme.css` (token `--theme-*`, default `hermes-official`) | `data-theme='hermes-official'` → navy+indigo tampil |
| 2 | App shell (Hono) | `src/index.tsx` + `src/renderer.tsx`: header sticky + status dot + nav `/chat` `/memory` | `/chat` & `/memory` ke-render, mobile-first |
| 3 | Chat screen | message-list (markdown), composer auto-grow, empty-state | kirim → bubble; Enter kirim, Shift+Enter newline |
| 4 | Streaming | SSE consume dari `/v1/chat/completions` | token muncul real-time, auto-scroll |
| 5 | Approval-card (HITL) | komponen izinkan/tolak aksi berisiko | aksi berisiko → card; tolak → batal |
| 6 | Research/tool card | kartu hasil crawl (judul, ringkasan, sumber, "💾 simpan") | hasil F6 → card; simpan = HITL |
| 7 | Memory screen | `/memory` CRUD kartu ingatan (KV) | list/hapus ingatan dari KV |
| 8 | Mobile/PWA | keyboard-aware (`visualViewport`), safe-area, manifest, theme toggle | "Add to Home Screen" jalan; keyboard tak nutup composer |

## DESIGN TOKENS (port dari Hermes-Studio `styles.css` — dok 10 §2)

```css
/* public/static/theme.css */
:root, [data-theme='hermes-official'] {       /* DEFAULT: navy + indigo */
  --theme-bg:#0a0e1a; --theme-panel:#0d1220; --theme-card:#11182a; --theme-card2:#151d32;
  --theme-border:#24304a; --theme-border-subtle:#1b2740;
  --theme-text:#e6eaf2; --theme-muted:#9aa5bd;
  --theme-accent:#6366f1; --theme-accent-secondary:#818cf8;
  --theme-accent-subtle:rgba(99,102,241,.14); --theme-accent-border:rgba(99,102,241,.30);
}
[data-theme='hermes-os'] {                     /* opsi sekunder: electric blue */
  --theme-bg:#080c14; --theme-panel:#0b1220; --theme-card:#0f1828; --theme-card2:#121e30;
  --theme-border:#18263c; --theme-border-subtle:#101c30;
  --theme-text:#e4edff; --theme-muted:#5a7898;
  --theme-accent:#38bdf8; --theme-accent-secondary:#818cf8;
  --theme-accent-subtle:rgba(56,189,248,.08); --theme-accent-border:rgba(56,189,248,.22);
}
body{background:var(--theme-bg);color:var(--theme-text);}
.theme-panel{background:var(--theme-panel);} .theme-card{background:var(--theme-card);}
.theme-accent-bg{background:var(--theme-accent);} .theme-muted{color:var(--theme-muted);}
.glow:hover{box-shadow:0 0 22px color-mix(in srgb,var(--theme-accent) 26%,transparent);}
```
Set tema: `document.documentElement.setAttribute('data-theme', localStorage.getItem('hermes-theme')||'hermes-official')`.
Font (CDN, opsional): `Inter` (sans), `JetBrains Mono` (code). Fallback font sistem demi mobile.

## CDN LIBS (frontend — zero build)
- Tailwind: `https://cdn.tailwindcss.com`
- Ikon: FontAwesome 6.4 (`.../fontawesome-free@6.4.0/css/all.min.css`)
- Markdown: `marked` + `highlight.js` (render bubble assistant)
- (opsional) `dayjs` untuk timestamp; `axios` tidak wajib (pakai `fetch`)

## KOMPONEN (peta → Hermes-Studio, dok 10 §4)

| Komponen kita | Padanan HS | Catatan implementasi |
|---------------|-----------|----------------------|
| Header + status dot | `chat-header` | sticky, `.theme-panel`; dot warna ok/busy/err/idle |
| Message list | `chat-message-list` | scroll area; bubble user=`--theme-accent`, ai=`--theme-card` |
| Message item | `message-item` | `marked.parse()` + `hljs.highlightAll()`; sanitize output |
| Composer | `chat-composer` | textarea auto-grow; Enter kirim; tombol 🔗 attach-URL (crawl) |
| Empty state | `chat-empty-state` | greeting + suggestion chips ("ringkas halaman…", "ingat: …") |
| **Approval card** | `approval-card` | **HITL wajib**: "🔐 Agent ingin <aksi> [Izinkan][Tolak]" |
| **Research card** | `research-card` | judul, ringkasan, sumber, tombol "💾 Simpan ke memori" (HITL) |
| Connection banner | `connection-status-message` | 401 → "cek token di Settings" |
| Recall chips | `context-bar` | "🧠 mengingat: …" saat memori dipakai |
| Settings panel | `providers-dialog` | PROXY_TOKEN, provider/model (Groq/Workers AI), theme toggle |
| Scroll-to-bottom | `scroll-to-bottom-button` | muncul saat scroll ke atas |

## MOBILE & PWA (dok 10 §5)
- `viewport-fit=cover` + `env(safe-area-inset-bottom)` di composer.
- Keyboard-aware: listen `window.visualViewport` `resize` → set tinggi area chat.
- `public/static/manifest.json` (name, theme_color=`#0a0e1a`, icons) + `<link rel=manifest>`.
- (opsional) 2-tab bottom nav (Chat / Memory) di mobile; sidebar sesi hanya desktop.

## INTEGRASI ENDPOINT (kontrak — dok 02 §5, dok 03 §4)
- `GET /chat`, `GET /memory` — render UI (Hono `c.html` / JSX).
- `POST /v1/chat/completions` (Bearer PROXY_TOKEN, stream SSE) — chat.
- `GET /v1/models` — test koneksi (Settings