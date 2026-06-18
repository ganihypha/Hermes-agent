"""Custom tools for the LangChain layer (dok 06 §4).

Legal, ToS-respecting only. No captcha bypass, no fingerprint spoof (D-1 Truth-Lock).
These tools are reused by CrewAI / LangGraph spaces via import.
"""
import os
import requests


def cf_crawl(url: str) -> str:
    """Crawl a URL to clean markdown via Cloudflare Browser Rendering REST.

    Falls back to a plain GET + naive strip if CF creds are absent. Honors ToS.
    """
    acct = os.getenv("CLOUDFLARE_ACCOUNT_ID")
    token = os.getenv("CF_BROWSER_TOKEN")
    if acct and token:
        try:
            r = requests.post(
                f"https://api.cloudflare.com/client/v4/accounts/{acct}/browser-rendering/markdown",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                },
                json={"url": url},
                timeout=30,
            )
            if r.ok:
                data = r.json()
                md = data.get("result") or data.get("markdown") or ""
                if md:
                    return str(md)[:12000]
        except Exception as e:  # noqa: BLE001
            print("cf_crawl rest failed:", e)

    # last resort: plain fetch
    try:
        r = requests.get(url, headers={"User-Agent": "HermesAgent/1.0 (+hf)"}, timeout=20)
        if r.ok:
            import re

            text = re.sub(r"<script[\s\S]*?</script>", " ", r.text, flags=re.I)
            text = re.sub(r"<style[\s\S]*?</style>", " ", text, flags=re.I)
            text = re.sub(r"<[^>]+>", " ", text)
            text = re.sub(r"\s+", " ", text).strip()
            return text[:12000]
    except Exception as e:  # noqa: BLE001
        print("cf_crawl fetch failed:", e)
    return ""


def http_fetch(url: str) -> str:
    """Fetch raw text from a URL (small, ToS-respecting)."""
    try:
        r = requests.get(url, headers={"User-Agent": "HermesAgent/1.0 (+hf)"}, timeout=20)
        return r.text[:12000] if r.ok else f"HTTP {r.status_code}"
    except Exception as e:  # noqa: BLE001
        return f"error: {e}"
