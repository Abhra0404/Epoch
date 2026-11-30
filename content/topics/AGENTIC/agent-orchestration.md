# Agent Orchestration

**PREREQUISITE TOPICS:** LangGraph, Sequential Workflow, Conditional Workflow  
**LEARNING OUTCOMES:** Understand how complex multi-step tasks are managed, what the Supervisor pattern is, how planners decompose goals, and how state machines prevent chaotic agent behavior.

---

## What is Agent Orchestration?

When an AI system has to solve a complicated, multi-day project (like researching a 50-page legal case, analyzing finances, and creating a slide deck), a single prompt or single agent cannot do it all.

**Agent Orchestration** is the architecture and management layer that coordinates multiple tasks, tools, and subagents to work together smoothly toward a common objective.

Think of it like an **orchestra conductor**:
- The violinists, cellists, and drummers are skilled specialists.
- The conductor ensures everyone plays their part at the right tempo without talking over each other!

---

## The 3 Dominant Orchestration Patterns

### 1. The Supervisor (Manager) Pattern
A central **Supervisor Agent** acts like a project manager:
- It receives the user's high-level request.
- It breaks the work into assignments and hands them to specialized sub-workers (e.g. Researcher, Coder, Reviewer).
- Workers report their findings back to the Supervisor, who synthesizes the final report.

### 2. Plan-and-Solve (The Blueprint Pattern)
- **Phase 1 (Planner):** Before doing any work, the model writes out a numbered step-by-step checklist.
- **Phase 2 (Executor):** The agent works through each item on the checklist, marking steps as completed.
- **Phase 3 (Re-planner):** If an unexpected error happens at step 3, the planner updates the remaining checklist!

### 3. Hierarchical Teams
For massive enterprise systems, supervisors manage sub-supervisors (e.g. Engineering Lead manages Frontend Lead and Backend Lead, who each manage individual coder agents).

---

## Building a Supervisor Orchestrator in Python

```python
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END

class TeamState(TypedDict):
    task: str
    research_notes: str
    code_output: str
    next_worker: str

# 1. Supervisor: Chooses who works next
def supervisor(state: TeamState):
    if not state.get("research_notes"):
        return {"next_worker": "researcher"}
    elif not state.get("code_output"):
        return {"next_worker": "coder"}
    return {"next_worker": "FINISH"}

# 2. Worker 1: Researcher
def researcher(state: TeamState):
    print("Researcher: Gathering API documentation...")
    return {"research_notes": "Found: Stripe API requires POST to /v1/charges"}

# 3. Worker 2: Coder
def coder(state: TeamState):
    print("Coder: Writing integration code using research notes...")
    return {"code_output": "stripe.Charge.create(amount=2000, currency='usd')"}

# 4. Connect graph
builder = StateGraph(TeamState)
builder.add_node("supervisor", supervisor)
builder.add_node("researcher", researcher)
builder.add_node("coder", coder)

builder.add_edge(START, "supervisor")
builder.add_conditional_edges(
    "supervisor",
    lambda state: state["next_worker"],
    {"researcher": "researcher", "coder": "coder", "FINISH": END}
)
builder.add_edge("researcher", "supervisor") # Report back to supervisor!
builder.add_edge("coder", "supervisor")

app = builder.compile()
res = app.invoke({"task": "Build Stripe payment integration"})
print("\nFinal Delivered Code:", res["code_output"])
```

---

## Key Takeaways for Beginners

- **Agent Orchestration** is how you coordinate multiple tools and agents without chaos.
- The **Supervisor pattern** uses a central manager to assign subtasks to specialist workers.
- The **Plan-and-Solve pattern** generates a clear checklist before executing steps.
- Keeps agents organized, accountable, and focused on specific domains.
