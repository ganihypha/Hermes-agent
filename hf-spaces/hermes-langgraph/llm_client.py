"""Reusable LLM client (LangChain layer) for the LangGraph space."""
import os
from langchain_groq import ChatGroq


def get_llm(model: str | None = None, temperature: float = 0.3) -> ChatGroq:
    return ChatGroq(
        api_key=os.environ["GROQ_API_KEY"],
        model=model or os.getenv("MODEL_NAME", "llama-3.3-70b-versatile"),
        temperature=temperature,
    )
