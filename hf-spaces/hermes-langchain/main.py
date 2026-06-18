"""Hermes LangChain Tools Gateway — FastAPI entrypoint (HF Space, port 7860).

Single-LLM, tool-augmented answers. Auth via shared PROXY_TOKEN (not a provider key).
"""
import os
import uuid

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from llm_client import get_llm
from tools import cf_crawl, http_fetch

app = FastAPI(title="Hermes LangChain Gateway")
PROXY_TOKEN = os.environ.get("PROXY_TOKEN", "")
ENGINE = "langchain"


class Req(BaseModel):
    task: str
    context: dict | None = None


def _auth(authorization: str) -> None:
    if PROXY_TOKEN and authorization != f"Bearer {PROXY_TOKEN}":
        raise HTTPException(status_code=401, detail="unauthorized")


@app.get("/health")
def health():
    return {"ok": True, "engine": ENGINE}


@app.post("/run")
def run(req: Req, authorization: str = Header(default="")):
    _auth(authorization)
    trace_id = str(uuid.uuid4())

    # Lightweight tool pre-step: if task contains a URL, crawl it as context.
    tool_note = ""
    import re

    urls = re.findall(r"https?://[^\s)]+", req.task or "")
    if urls:
        crawled = cf_crawl(urls[0])
        if crawled:
            tool_note = f"\n\n[Tool cf_crawl({urls[0]}) result, first 4k chars]:\n{crawled[:4000]}"

    llm = get_llm()
    system = (
        "You are Hermes' LangChain tool-runner. Be brutally honest (no fabrication), "
        "concise, and cite only what the provided tool context shows. Match the user's language."
    )
    user = (req.task or "") + tool_note
    try:
        resp = llm.invoke([("system", system), ("user", user)])
        result = getattr(resp, "content", str(resp))
        return {
            "ok": True,
            "result": result,
            "engine": ENGINE,
            "tools_used": ["cf_crawl"] if urls else [],
            "trace_id": trace_id,
        }
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "error": str(e), "engine": ENGINE, "trace_id": trace_id}
