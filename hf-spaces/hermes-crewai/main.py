"""Hermes CrewAI Multi-Agent Swarm — FastAPI entrypoint (HF Space, port 7860).

Auth via shared PROXY_TOKEN (not a provider key). The edge Worker calls /run
with `{ "topic": "..." }` and degrades gracefully if this Space is asleep.
"""
import os
import uuid

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from crew import run_task

app = FastAPI(title="Hermes CrewAI Gateway")
PROXY_TOKEN = os.environ.get("PROXY_TOKEN", "")
ENGINE = "crewai"


class Req(BaseModel):
    # Accept both `topic` (crewai-native) and `task` (unified swarm) shapes.
    topic: str | None = None
    task: str | None = None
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
    topic = (req.topic or req.task or "").strip()
    out = run_task(topic, context=req.context)
    out["trace_id"] = str(uuid.uuid4())
    return out
