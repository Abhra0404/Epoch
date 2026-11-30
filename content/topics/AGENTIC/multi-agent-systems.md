# Multi-Agent Systems

**PREREQUISITE TOPICS:** Agent Orchestration, LangGraph  
**LEARNING OUTCOMES:** Understand what a Multi-Agent System (MAS) is, why multiple specialist agents outperform one giant generalist agent, how agents communicate with each other, and how to avoid consensus deadlocks.

---

## What is a Multi-Agent System?

A **Multi-Agent System (MAS)** is an application where **two or more autonomous AI agents collaborate, debate, or divide labor** to solve complex tasks.

### The Team of Specialists Analogy:
Imagine you want to publish a bestselling book:
- Would you hire one person to write the story, design the cover art, edit grammar, format the typography, and manage marketing?
- Or would you hire a **Team of Specialists** (an Author, an Editor, an Illustrator, and a Marketer)?

In AI, assigning narrow, well-defined personas to multiple agents produces far higher quality and fewer hallucinations than asking one giant prompt to handle everything.

---

## Communication Protocols: How Agents Talk to Each Other

Agents can communicate in three main ways:

1. **Shared Scratchpad (Blackboard):**
   - All agents read from and write to a single shared document or State (like LangGraph's `State`).
   - Agent A writes research; Agent B reads it and writes code.
2. **Direct Peer-to-Peer Messaging:**
   - Agents message each other directly (*"Hey Coder, your function has a syntax error on line 12"*).
3. **Debate & Consensus:**
   - Two agents take opposing sides of an argument (e.g., Bull vs. Bear in stock analysis) to uncover hidden risks before making a final investment decision.

---

## Popular Multi-Agent Frameworks

While you can build multi-agent systems from scratch in LangGraph, several popular open-source libraries specialize in multi-agent workflows:
- **LangGraph:** Best for fine-grained control, state machines, and production reliability.
- **CrewAI:** Highly intuitive, role-based multi-agent framework (*"Crews of agents with roles and goals"*).
- **AutoGen (by Microsoft):** Event-driven conversational multi-agent framework.

---

## Python Example: Two Agents Debating to Improve an Answer

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class DebateState(TypedDict):
    topic: str
    optimist_view: str
    skeptic_view: str
    balanced_verdict: str

def optimist_agent(state: DebateState):
    return {"optimist_view": "AI will dramatically boost productivity and automate boring chores!"}

def skeptic_agent(state: DebateState):
    return {"skeptic_view": "AI creates serious risks around copyright, job displacement, and scams."}

def judge_agent(state: DebateState):
    verdict = (
        f"Topic: {state['topic']}\n"
        f"Balanced Summary: While AI offers great productivity gains ({state['optimist_view']}), "
        f"society must proactively manage security and employment transitions ({state['skeptic_view']})."
    )
    return {"balanced_verdict": verdict}

builder = StateGraph(DebateState)
builder.add_node("optimist", optimist_agent)
builder.add_node("skeptic", skeptic_agent)
builder.add_node("judge", judge_agent)

builder.add_edge(START, "optimist")
builder.add_edge("optimist", "skeptic")
builder.add_edge("skeptic", "judge")
builder.add_edge("judge", END)

app = builder.compile()
res = app.invoke({"topic": "The Impact of Artificial Intelligence"})
print(res["balanced_verdict"])
```

---

## Key Takeaways for Beginners

- **Multi-Agent Systems** use a team of specialized AI workers instead of one generalist.
- Specialized personas reduce hallucinations and increase focus.
- Agents communicate via **shared state**, **direct messages**, or **structured debates**.
- Popular tools for multi-agent applications include **LangGraph**, **CrewAI**, and **AutoGen**.
