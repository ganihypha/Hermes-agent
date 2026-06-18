"""Reusable LLM client (LangChain layer) — shared by the CrewAI space.

LangChain ChatGroq = the "glue" between the Groq LLM and CrewAI agents; it is
NOT the orchestrator (CrewAI is). Key (GROQ_API_KEY) lives ONLY as an HF Space
secret, never in the repo.
"""
import os

from langchain_groq import ChatGroq


def get_llm(model: str | None = None, temperature: float = 0.2) -> ChatGroq:
    # CrewAI routes LLM calls through litellm; the "groq/" prefix tells it the
    # provider explicitly so it does not guess from the bare model name.
    name = model or os.getenv("MODEL_NAME", "llama-3.3-70b-versatile")
    if not name.startswith("groq/"):
        name = f"groq/{name}"
    return ChatGroq(
        api_key=os.environ["GROQ_API_KEY"],
        model=name,
        temperature=temperature,
    )
