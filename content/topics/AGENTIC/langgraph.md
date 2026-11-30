# LangGraph

**PREREQUISITE TOPICS:** Intro to GenAI, Tool Calling  
**LEARNING OUTCOMES:** Understand what an AI Agent is, why simple linear chains aren't enough, how LangGraph builds agent workflows using Nodes, Edges, and State, and how loops let agents correct their own mistakes.

---

## What is an AI Agent?

A standard chatbot answers questions in a single response.
An **AI Agent**, on the other hand, is an autonomous system that can:
1. **Make a plan:** Break a big goal into small steps.
2. **Take actions:** Use tools (search the web, run code, query a database).
3. **Observe results:** Look at what happened.
4. **Loop and self-correct:** If something went wrong, fix the error and try again until the goal is finished!

---

## Why Do We Need LangGraph?

Standard pipelines (like basic LangChain chains) only flow in **one direction** (Input $\to$ Step 1 $\to$ Step 2 $\to$ Output).

In the real world, agents need to **loop**:
- *Write code $\to$ Run tests $\to$ Did it fail? $\to$ Loop back, rewrite code $\to$ Re-run tests $\to$ Success!*

**LangGraph** is a Python library built specifically to design agent workflows that can **loop, maintain memory, branch, and pause for human approval**.

---

## The 3 Core Building Blocks of LangGraph

LangGraph models every workflow as a **Graph**:

```
[ START ] ──> ( Node A: Plan ) ──> [ Edge ] ──> ( Node B: Execute ) ──> [ END ]
```

1. **State:** A shared notebook (dictionary) that holds the ongoing conversation, variables, and history. Every step reads from and writes to this State.
2. **Nodes:** Python functions that do actual work (e.g. calling an LLM, searching a database, running a calculation).
3. **Edges:** The roads connecting nodes:
   - **Normal Edge:** Always goes from Node A to Node B.
   - **Conditional Edge:** An `if/else` fork in the road: *"If the code had an error, go to the Fix Node; otherwise, go to the Finish Node."*

---

## Minimal LangGraph Example in Python

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Define the shared State (our notebook)
class AgentState(TypedDict):
    question: str
    answer: str

# 2. Define our Nodes (the workers)
def step_one(state: AgentState):
    print("Executing Step 1: Analyzing question...")
    return {"answer": f"Processed: {state['question']}"}

def step_two(state: AgentState):
    print("Executing Step 2: Finalizing answer...")
    return {"answer": state["answer"] + " -> Ready for user!"}

# 3. Build the Graph
builder = StateGraph(AgentState)
builder.add_node("analyze", step_one)
builder.add_node("finalize", step_two)

# 4. Connect with Edges
builder.add_edge(START, "analyze")
builder.add_edge("analyze", "finalize")
builder.add_edge("finalize", END)

# 5. Compile and run!
app = builder.compile()
result = app.invoke({"question": "How do agents work?"})
print("\nFinal Result:\n", result["answer"])
```

---

## Key Takeaways for Beginners

- **Agents** don't just chat; they plan, use tools, and loop until a goal is accomplished.
- **LangGraph** enables loops, branching, and state management for agents.
- **State** is the shared memory; **Nodes** do the work; **Edges** control which step runs next.
- It is the industry standard for building robust, multi-step agent systems.
