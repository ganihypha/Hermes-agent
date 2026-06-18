"""Reusable LLM client (LangChain layer) — shared by CrewAI & LangGraph spaces.

LangChain = the "glue" between the Groq LLM and tools; NOT the orchestrator.
Key (GROQ_API_KEY) lives ONLY as an HF Space secret, never in the repo.
"""
import os
from langchain_groq import ChatGroq


def get_llm(model: str | None = None, temperature: float = 0.3) -> ChatGroq:
    return ChatGroq(
        api_key=os.environ["GROQ_API_KEY"],
        model=model or os.getenv("MODEL_NAME", "llama-3.3-70b-versatile"),
        temperature=temperature,
    )
