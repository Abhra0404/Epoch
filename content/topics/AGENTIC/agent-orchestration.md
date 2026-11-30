# Agent Orchestration

**PREREQUISITE TOPICS:** LangGraph, Sequential Workflow, Parallel Workflow, Tool Calling & Function Calling  
**LEARNING OUTCOMES:** Understand the role of an agent orchestrator, contrast centralized supervisor and decentralized choreography patterns, implement Plan-and-Execute reasoning architectures, manage isolated context windows to prevent token bloat, and construct production supervisor networks in LangGraph.

---

## What is Agent Orchestration?

In simple agent architectures (such as a basic ReAct loop), a single language model handles all responsibilities: understanding the prompt, planning steps, deciding which tools to call, parsing execution outputs, and formulating the final response.

As workflows scale to enterprise complexity (e.g., generating an entire full-stack software application, conducting a multi-source financial audit, or managing customer onboarding across 10 third-party APIs), **single-agent architectures collapse**:
- **Context Window Exhaustion:** Hundreds of intermediate tool outputs (SQL schemas, API dumps, shell outputs) overwhelm the context window.
- **Cognitive Confusion & Distraction:** An agent tasked with too many conflicting tools (e.g., 50 distinct API functions) suffers from high hallucination rates and selects incorrect tools.
- **Brittle Planning:** If an early action returns unexpected data, a monolithic agent often loses track of its high-level objective and gets trapped in localized loops.

**Agent Orchestration** is the higher-level architectural discipline of coordinating multiple specialized tools, reasoning engines, memory stores, and subagents into a unified, resilient system.

```
+-----------------------------------------------------------------------------------+
|                              AGENT ORCHESTRATOR                                   |
|                                                                                   |
|  [ Planning Engine ] ---> [ Task Decomposer ] ---> [ Dynamic State / Checkpointer]|
+-----------------------------------------------------------------------------------+
                                         |
         +-------------------------------+-------------------------------+
         | Dispatches Subtask 1          | Dispatches Subtask 2          | Dispatches Subtask 3
         v                               v                               v
+------------------+            +------------------+            +------------------+
| Research Agent   |            | Code Gen Agent   |            | Quality QA Agent |
| (Search, Docs)   |            | (Python, Git)    |            | (Linter, Tests)  |
+------------------+            +------------------+            +------------------+
```

---

## Planning & Decomposition Architectures

State-of-the-art orchestration separates **macro-planning** (deciding *what* steps to take) from **micro-execution** (executing a single step with tools).

```
User Goal: "Analyze our competitor's pricing and prepare an executive summary"
                                |
                                v
               +----------------------------------+
               |     PLANNER (Macro-Reasoning)    |
               | Creates explicit step-by-step    |
               | structured plan                  |
               +----------------------------------+
                                |
        +-----------------------+-----------------------+
        | Step 1: Fetch pricing data                   | Step 2: Compare against our rates
        v                                               v
+------------------+                            +------------------+
| EXECUTOR AGENT   |                            | EXECUTOR AGENT   |
| (Focused tools)  |                            | (Focused tools)  |
+------------------+                            +------------------+
        |                                               |
        +-----------------------+-----------------------+
                                |
                                v
               +----------------------------------+
               |    RE-PLANNER / EVALUATOR        |
               | Did Step 1 & 2 succeed?          |
               | Yes -> Proceed to Step 3.        |
               | No  -> Revise remaining plan.    |
               +----------------------------------+
```

### Plan-and-Execute (Wang et al., 2023)
1. **Planner:** An LLM generates a multi-step task list upfront without calling execution tools.
2. **Executor:** A specialized execution agent takes the first step, solves it using localized tools, and returns the result.
3. **Re-Planner:** Inspects the current state, marks Step 1 as completed, and dynamically modifies or prunes the remaining steps based on what was learned.

**Why this outperforms basic ReAct:** Separating planning from execution reduces token consumption by $40-60\%$ and prevents the agent from losing sight of the broader objective when low-level tool calls fail.

---

## Orchestration Patterns: Supervisor vs. Choreography

```
Pattern A: Centralized Supervisor (Hub-and-Spoke)
                       [ Supervisor LLM ]
                         /     |     \
                        v      v      v
                   [Worker 1] [Worker 2] [Worker 3]

Pattern B: Decentralized Choreography (Peer-to-Peer Relay)
           [Worker 1] ----> [Worker 2] ----> [Worker 3]
               ^                                  |
               +----------------------------------+
```

### 1. Centralized Supervisor Pattern (Hub-and-Spoke)
A single "Manager" or "Supervisor" agent sits at the center of the graph:
- It maintains the overarching goal and task state.
- After each worker completes a task, control returns back to the Supervisor.
- The Supervisor decides which specialized worker to invoke next, or whether to synthesize the final answer.
- **Advantage:** Maximum control, clear governance, deterministic audit trails, easy error recovery.

### 2. Decentralized Choreography (Peer-to-Peer)
Individual agents hand off control directly to one another without consulting a central manager:
- Agent A finishes drafting code and directly invokes Agent B (QA Tester).
- If tests fail, Agent B directly calls Agent A with the error log.
- **Advantage:** Highly dynamic, mimics human team dialogues.
- **Drawback:** Higher risk of infinite loops, harder to predict execution costs and paths.

---

## Context Window Isolation & Memory Boundary Management

A major failure mode in naive multi-agent implementations is **Context Bloat**: passing the entire historical conversation transcript between all agents.

If Worker 1 queries an internal database and receives a $10,000$-token JSON response, passing that raw output to Worker 2 and Worker 3 consumes massive token bandwidth, inflates latency, and dilutes the attention of subsequent models.

```
[ UNISOLATED (Anti-Pattern) ]
User Query ---> Worker 1 (10k tokens) ---> Worker 2 (receives 10k tokens) ---> Worker 3 (receives 15k tokens)

[ CONTEXT ISOLATION (Production Pattern) ]
User Query ---> [ Worker 1 Context ] (Uses 10k tokens internally)
                      |
                      v Emits concise summary artifact (200 tokens)
               [ Supervisor Context ]
                      |
                      v Passes only relevant summary
                [ Worker 2 Context ] (Starts fresh with 200 tokens)
```

In production orchestration, **each subagent maintains an isolated scratchpad context window**. Workers return only synthesized semantic artifacts (summaries, clean JSON objects, file paths) to the orchestrator, keeping parent context clean and bounded.

---

## Supervisor Implementation in LangGraph

```python
from typing import TypedDict, Annotated, Sequence, Literal
from pydantic import BaseModel, Field
from langchain_core.messages import BaseMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langchain_openai import ChatOpenAI

# 1. State Schema
class TeamState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    next_worker: str

# 2. Supervisor Routing Schema
class RouterSchema(BaseModel):
    next_step: Literal["researcher", "coder", "FINISH"] = Field(
        description="Choose the next specialized worker to act, or FINISH if the goal is complete."
    )

model = ChatOpenAI(model="gpt-4o", temperature=0)
supervisor_llm = model.with_structured_output(RouterSchema)

# 3. Supervisor Node
def supervisor_node(state: TeamState) -> dict:
    prompt = (
        "You are the team supervisor managing a Researcher and a Coder. "
        "Review the conversation history and select the next worker to act, or FINISH."
    )
    decision = supervisor_llm.invoke([{"role": "system", "content": prompt}] + list(state["messages"]))
    return {"next_worker": decision.next_step}

# 4. Specialized Worker Nodes
def researcher_node(state: TeamState) -> dict:
    # Uses search tools internally in isolation
    return {"messages": [HumanMessage(content="Researcher: Found relevant Python libraries and documentation.")]}

def coder_node(state: TeamState) -> dict:
    # Writes implementation code in isolation
    return {"messages": [HumanMessage(content="Coder: Implemented the solution in Python successfully.")]}

# 5. Graph Assembly
workflow = StateGraph(TeamState)
workflow.add_node("supervisor", supervisor_node)
workflow.add_node("researcher", researcher_node)
workflow.add_node("coder", coder_node)

workflow.add_edge(START, "supervisor")

# Conditional routing from supervisor
workflow.add_conditional_edges(
    "supervisor",
    lambda state: state["next_worker"],
    {
        "researcher": "researcher",
        "coder": "coder",
        "FINISH": END
    }
)

# Control returns back to supervisor after worker completes
workflow.add_edge("researcher", "supervisor")
workflow.add_edge("coder", "supervisor")

app = workflow.compile()
```

---

## Circuit Breakers & Deadlock Detection

Orchestrators must defend against runtime failure modes:
1. **Ping-Pong Oscillation:** Agent A and Agent B pass the same problem back and forth without resolving it.
2. **Deadlock:** Worker A waits for an artifact from Worker B, while Worker B is paused waiting for Worker A.

### Orchestration Circuit Breaker Rules:
- **Maximum Step Counter:** A hard ceiling on total graph node transitions (e.g., abort if total transitions $> 20$).
- **No-Progress Detection:** If the state hash remains identical across two supervisor cycles, terminate immediately with an error log.
