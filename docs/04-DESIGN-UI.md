# 🎨 04 — DESIGN / UI

> Canonical · turunan dari `02-PRD` · v2.0 · 2026-06-16
> Baseline: live UI di `my-hermes-agnt.pages.dev/chat` (dipertahankan & ditingkatkan)
> **v2.0**: UI North Star resmi = **Hermes-Studio** (`github.com/JPeetz/Hermes-Studio`).
> Token, IA, & komponen di-port dari sana (versi edge-ringan). **Detail teknis & pemetaan
> jujur ada di dokumen baru `10-HERMES-STUDIO-UI-REFERENCE.md`** — baca dok 10 bersama dok ini.
> Implementasi → skill **`sovereign-hermes-webui`**.

---

## 1. Design principles

1. **Mobile-first.** Dirancang untuk layar HP dulu; desktop = bonus.
2. **Dark, calm, focused.** Latar gelap navy (`#0a0e1a`), aksen indigo (`#6366f1`).
   Tidak ramai. (Selaras tema **`hermes-official`** Hermes-Studio — lihat dok 10 §2.)
3. **Zero-friction.** Buka → langsung bisa chat (setelah set token sekali).
4. **Honest status.** Indikator status koneksi/agent jelas (idle/busy/ok/err).
5. **Progressive disclosure.** Settings & tools disembunyikan sampai dibutuhkan.
6. **"Studio look, edge body."** Tiru bahasa visual + IA Hermes-Studio, tapi jalankan
   100% di CF Pages (ringan). Fitur server-heavy Hermes-Studio (terminal/files/cron/swarm)
   **tidak** dibangun di edge — lihat batas jujur dok 10 §6.

## 2. Design tokens (selaras Hermes-Studio `hermes-official`)

Token diberi **nilai hex presisi** + nama variabel `--theme-*` agar selaras 1:1 dengan
Hermes-Studio (`src/styles.css`). Nama lama tetap valid sebagai alias. Default tema =
**`hermes-official`** (navy + indigo). Set via `data-theme` di `<html>`. Detail + tema
sekunder `hermes-os` (electric blue) ada di **dok 10 §2**.

| Token (baru) | Alias lama | Nilai | Pakai |
|--------------|-----------|-------|-------|
| `--theme-bg` | `--bg` | `#0a0e1a` | Background utama (navy gelap) |
| `--theme-panel` | `--surface` | `#0d1220` | Header, sidebar, composer |
| `--theme-card` | `--bubble-ai` | `#11182a` | Bubble assistant, tool/memory card |
| `--theme-card2` | — | `#151d32` | Nested card / hover |
| `--theme-accent` | `--accent` | `#6366f1` | Bubble user, ikon, tombol primer (indigo) |
| `--theme-accent-secondary` | — | `#818cf8` | Aksen sekunder, glow |
| `--theme-accent-subtle` | — | `rgba(99,102,241,.14)` | Latar chip/badge aktif |
| `--theme-accent-border` | — | `rgba(99,102,241,.30)` | Border aktif + glow hover |
| `--theme-border` | — | `#24304a` | Garis pemisah |
| `--theme-border-subtle` | — | `#1b2740` | Garis halus |
| `--theme-text` | `--text` | `#e6eaf2` | Teks utama |
| `--theme-muted` | `--muted` | `#9aa5bd` | Teks sekunder |
| status | — | emerald/amber/rose/slate | ok/busy/err/idle (dot live) |
| Radius | — | `rounded-2xl` bubble · `rounded-xl` card · `rounded-full` send | Lembut |
| Font | — | `Inter` (sans) · `JetBrains Mono` (code) — CDN, fallback sistem | Selaras HS, mobile-safe |
| Ikon | — | FontAwesome 6.4 (CDN) | Konsisten |
| Glow hover | — | `0 0 22px color-mix(in srgb, var(--theme-accent) 26%, transparent)` | Aksen "cinematic" ala HS |

## 3. Layout (mobile-first)

```
┌─────────────────────────────┐
│ ☰ Herm