# 🖥️ 10 — HERMES-STUDIO UI REFERENCE (Web UI North Star)

> Canonical · turunan dari `00-SSOT`, `02-PRD` & `04-DESIGN-UI` · v1.0 · 2026-06-16
> **Peran**: dokumen ini = **referensi UI utama** untuk web UI Hermes Agent kita.
> Hasil deep-dive repo **[JPeetz/Hermes-Studio](https://github.com/JPeetz/Hermes-Studio)**
> (commit di-clone 2026-06-16) — kita **ambil bahasa visual & IA-nya**, tapi
> **port ke edge-stack ringan** (Hono + Tailwind CDN + vanilla JS), BUKAN copy berat.

---

## 0. Kenapa dokumen ini ada

`04-DESIGN-UI` menyebut Hermes-Studio sebagai inspirasi tapi tidak detail. Karena user
minta UI/front-end kita **mengarah ke Hermes-Studio** sebagai reference, dokumen 10 ini
membongkar Hermes-Studio secara teknis dan menerjemahkannya jadi **spec UI yang bisa kita
bangun di Cloudflare Pages** — tanpa melanggar aturan main edge-native (SSOT §4).

> ⚠️ **Truth-Lock UI**: Hermes-Studio adalah aplikasi **React 19 + TanStack Start + Node
> server (`server-entry.js`) + SQLite/Redis + PTY terminal + Playwright/Puppeteer**. Itu
> butuh server long-running & filesystem → **TIDAK bisa jalan native di CF Workers/Pages**
> (lihat `06-EXTERNAL §1`). Maka kita **TIDAK** mem-fork Hermes-Studio. Kita **meniru bahasa
> visual + peta navigasinya** dengan stack ringan, dan menandai fitur mana yang
> edge-native, mana yang butuh eksternal (HF Spaces), mana yang di-drop.

---

## 1. Apa itu Hermes-Studio (ringkas teknis)

| Aspek | Hermes-Studio (referensi) | Stack kita (target) |
|-------|---------------------------|---------------------|
| Framework | React 19 + TanStack Start/Router (SSR) | **Hono + JSX renderer** (edge) |
| Build | Vite 7 | Vite (`@hono/vite-build`) |
| Styling | Tailwind v4 + CSS theme vars | **Tailwind CDN + CSS theme vars** (port token-nya) |
| Server | `server-entry.js` (Node long-running) | **CF Pages Functions (Hono)** — no long-running |
| Persist | better-sqlite3 + ioredis (fallback file) | **CF KV + Vectorize** (+ Supabase opsional) |
| Terminal | xterm + PTY (`ws`) | ❌ **DROP** (butuh PTY/server) |
| Browser tool | playwright-extra + stealth | **CF Browser Run `/crawl` REST** (legal, edge) |
| Editor | Monaco | ❌ drop (atau textarea ringan) |
| Charts | recharts | Chart.js CDN (kalau perlu) |
| Markdown | react-markdown + shiki + remark-gfm | **marked + highlight.js (CDN)** |
| PWA / mobile | install-as-app, visualViewport keyboard-aware | **kita pertahankan** (mobile-first) |

**Inti yang kita curi (sah & ringan)**: design tokens (tema), peta navigasi (IA),
pola komponen chat (composer, message list, approval card, context bar, research card),
status strip agent, dan polish mobile (keyboard-aware, safe-area).

---

## 2. Design tokens (di-port dari Hermes-Studio `styles.css`)

Hermes-Studio pakai CSS variable `--theme-*` per tema (atribut `data-theme`). Tema
**`hermes-official`** (navy + indigo) **paling cocok** dengan baseline kita (`#0b1020` +
indigo) → jadikan **default**. Tema `hermes-os` (electric blue) = opsi sekunder.

```css
/* default: hermes-official (navy + indigo) — port ke public/static/theme.css */
:root, [data-theme='hermes-official'] {
  --theme-bg: