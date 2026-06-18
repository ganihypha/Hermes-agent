"""LangGraph state machine with BOUNDED self-healing retry (dok 08 §5.2).

Nodes: work → route. `route` retries on legitimate transient errors while
`retry < MAX_RETRY`, otherwise ends honestly. No infinite loops, no protection
bypass (D-1 Truth-Lock).
"""
from typing import TypedDict

from langgraph.graph import StateGraph, END

from llm_client import get_llm


class State(TypedDict, total=False):
    task: str
    context: dict | None
    result: str
    error: str
    retry: int
    max_retry: int


def _work(state: State) -> State:
    """Attempt the LLM work once. On failure, record error for the router."""
    try:
        llm = get_llm(temperature=0.2 + 0.1 * state.get("retry", 0))
        system = (
            "You are Hermes' resilient worker. Be brutally honest, concise, and never "
            "fabricate. If you cannot answer, say so plainly. Match the user's language."
        )
        ctx = state.get("context") or {}
        ctx_note = f"\n\n[context]: {ctx}" if ctx else ""
        resp = llm.invoke([("system", system), ("user", (state.get("task") or "") + ctx_note)])
        content = getattr(resp, "content", str(resp))
        return {**state, "result": content, "error": ""}
    except Exception as e:  # noqa: BLE001
        return {**state, "error": str(e)}


def _route(state: State) -> str:
    """Conditional edge: retry on transient error (bounded), else finish."""
    err = state.get("error") or ""
    retry = state.get("retry", 0)
    max_retry = state.get("max_retry", 3)
    transient = any(
        k in err.lower() for k in ("rate", "timeout", "429", "503", "502", "overload", "temporarily")
    )
    if err and transient and retry < max_retry:
        return "retry"
    return "finish"


def _bump_retry(state: State) -> State:
    return {**state, "retry": state.get("retry", 0) + 1}


def build_graph():
    g = StateGraph(State)
    g.add_node("work", _work)
    g.add_node("bump", _bump_retry)
    g.set_entry_point("work")
    g.add_conditional_edges("work", _route, {"retry": "bump", "finish": END})
    g.add_edge("bump", "work")
    return g.compile()


_GRAPH = None


def run_task(task: str, context: dict | None = None, max_retry: int = 3) -> dict:
    global _GRAPH
    if _GRAPH is None:
        _GRAPH = build_graph()
    final = _GRAPH.invoke(
        {"task": task, "context": context, "retry": 0, "max_retry": max_retry},
        {"recursion_limit": max_retry * 2 + 5},
    )
    if final.get("error"):
        return {
            "ok": False,
            "error": final["error"],
            "engine": "langgraph",
            "retries": final.get("retry", 0),
        }
    return {
        "ok": True,
        "result": final.get("result", ""),
        "engine": "langgraph",
        "retries": final.get("retry", 0),
    }
