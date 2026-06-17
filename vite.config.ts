import build from '@hono/vite-build/cloudflare-pages'
import devServer from '@hono/vite-dev-server'
import adapter from '@hono/vite-dev-server/cloudflare'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      // Optional Puppeteer fallback — only used at runtime when BROWSER binding
      // + package are present. Keep it external so the bundle stays light.
      external: ['@cloudflare/puppeteer']
    }
  },
  plugins: [
    build(),
    devServer({
      adapter,
      entry: 'src/index.tsx'
    })
  ]
})
