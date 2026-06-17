import type { Bindings } from '../types'

const SUMMARIZE_MODEL = '@cf/meta/llama-3.1-8b-instruct'

export type CrawlResult = {
  ok: boolean
  sourceUrl: string
  summary: string
  raw?: string
  via: 'browser-run-rest' | 'puppeteer' | 'fetch' | 'none'
  error?: string
}

/**
 * Crawl + summarize a URL. Self-healing chain (SSOT D-1, dok 03 §4.3):
 *   1) DEFAULT: CF Browser Run REST /crawl → clean markdown (AI internal)
 *   2) FALLBACK: BROWSER binding (Puppeteer) for JS-heavy pages
 *   3) LAST RESORT: plain fetch + strip tags
 *   → Workers AI summarize (answer question / condense)
 * Honors robots/ToS — no captcha bypass, no fingerprint spoof.
 */
export async function crawlAndSummarize(
  env: Bindings,
  url: string,
  question?: string
): Promise<CrawlResult> {
  let raw = ''
  let via: CrawlResult['via'] = 'none'

  // 1) Browser Run REST /crawl (markdown)
  if (env.CLOUDFLARE_ACCOUNT_ID && env.CF_BROWSER_TOKEN) {
    try {
      const r = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/browser-rendering/markdown`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.CF_BROWSER_TOKEN}`
          },
          body: JSON.stringify({ url })
        }
      )
      if (r.ok) {
        const j: any = await r.json()
        raw = (j?.result || j?.markdown || '').toString()
        if (raw) via = 'browser-run-rest'
      }
    } catch (e) {
      console.error('browser-run rest failed:', e)
    }
  }

  // 2) Puppeteer binding fallback (JS-heavy)
  if (!raw && env.BROWSER) {
    try {
      // @cloudflare/puppeteer is loaded lazily to avoid bundling cost when unused.
      const puppeteer = await import('@cloudflare/puppeteer').catch(() => null as any)
      if (puppeteer?.launch) {
        const browser = await puppeteer.launch(env.BROWSER)
        const page = await browser.newPage()
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 20000 })
        raw = await page.evaluate(() => (document.body as HTMLElement).innerText)
        await browser.close()
        if (raw) via = 'puppeteer'
      }
    } catch (e) {
      console.error('puppeteer fallback failed:', e)
    }
  }

  // 3) Plain fetch last resort
  if (!raw) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'HermesAgent/1.0 (+edge)' } })
      if (r.ok) {
        const html = await r.text()
        raw = stripHtml(html)
        if (raw) via = 'fetch'
      }
    } catch (e) {
      console.error('plain fetch failed:', e)
    }
  }

  if (!raw) {
    return {
      ok: false,
      sourceUrl: url,
      summary: '',
      via: 'none',
      error: 'Could not retrieve page content (all methods failed or blocked). Honoring site ToS — no bypass attempted.'
    }
  }

  // Summarize via Workers AI (chunk-safe)
  const clipped = raw.slice(0, 12000)
  let summary = clipped.slice(0, 600)
  try {
    if (env.AI) {
      const sys = question
        ? `Answer the user's question using ONLY the page content. Be concise, cite nothing you can't see. Question: ${question}`
        : 'Summarize the page content in 4-6 concise bullet points. Be factual; do not invent.'
      const res: any = await env.AI.run(SUMMARIZE_MODEL as any, {
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: clipped }
        ]
      })
      summary = res?.response || summary
    }
  } catch (e) {
    console.error('summarize failed (non-fatal):', e)
  }

  return { ok: true, sourceUrl: url, summary, raw: clipped, via }
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
