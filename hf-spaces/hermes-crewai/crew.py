"""CrewAI multi-agent swarm (dok 08 §5.1).

Sequential pipeline: Researcher → Writer. CrewAI = the COMMANDER that splits one
goal into specialist agents; LLM is pulled via LangChain ChatGroq (blazing fast).

Guardrails (D-1 Truth-Lock):
  - allow_delegation=False    → no runaway delegation loops that burn tokens.
  - max_iter / max_execution  → bounded work, no infinite spin.
  - output = DRAFT, not final truth → caller must still verify.
  - external side-effects stay out of the crew (HITL only).
"""
import os

from crewai import Agent, Crew, Process, Task

from llm_client import get_llm

_llm = None


def _get_llm():
    global _llm
    if _llm is None:
        _llm = get_llm()
    return _llm


def build_crew(topic: str) -> Crew:
    llm = _get_llm()
    researcher = Agent(
        role="Senior Researcher",
        goal=f"Kumpulkan fakta akurat & terverifikasi tentang: {topic}",
        backstory=(
            "Analis brutal-honest. Tidak mengarang sumber; jika tidak yakin, "
            "katakan tidak yakin. Match the user's language."
        ),
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=4,
    )
    writer = Agent(
        role="Technical Writer",
        goal="Sintesis temuan researcher jadi laporan ringkas & jujur",
        backstory="Penulis padat, tanpa hype kosong. Match the user's language.",
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=4,
    )

    t1 = Task(
        description=f"Riset mendalam: {topic}",
        expected_output="Bullet temuan + sumber (jika ada)",
        agent=researcher,
    )
    t2 = Task(
        description="Ringkas temuan jadi laporan markdown singkat (<300 kata).",
        expected_output="Laporan final markdown",
        agent=writer,
        context=[t1],
    )

    return Crew(
        agents=[researcher, writer],
        tasks=[t1, t2],
        process=Process.sequential,
        verbose=False,
    )


def run_task(topic: str, context: dict | None = None, max_retry: int = 0) -> dict:
    """Run the crew once. Honest result envelope (matches edge contract)."""
    if not topic or not topic.strip():
        return {"ok": False, "error": "topic kosong", "engine": "crewai", "retries": 0}
    try:
        out = build_crew(topic).kickoff()
        return {"ok": True, "result": str(out), "engine": "crewai", "retries": 0}
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "error": str(e), "engine": "crewai", "retries": 0}
