"""Hermes LangGraph State Machine — FastAPI entrypoint (HF Space, port 7860)."""
import os
import uuid

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from graph import run_task

app = FastAPI(title="Hermes LangGraph Gateway")
PROXY_TOKEN = os.environ.get("PROXY_TOKEN", "")
ENGINE = "langgraph"


class Req(BaseModel):
    task: str
    context: dict | None = None
    max_retry: int = 3


def _auth(authorization: str) -> None:
    if PROXY_TOKEN and authorization != f"Bearer {PROXY_TOKEN}":
        raise HTTPException(status_code=401, detail="unauthorized")


@app.get("/health")
def health():
    return {"ok": True, "engine": ENGINE}


@app.post("/run")
def run(req: Req, authorization: str = Header(default="")):
    _auth(authorization)
    out = run_task(req.task, context=req.context, max_retry=max(1, min(req.max_retry, 5)))
    out["trace_id"] = str(uuid.uuid4())
    return out
