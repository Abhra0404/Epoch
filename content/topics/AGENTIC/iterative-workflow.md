# Iterative Workflow

**PREREQUISITE TOPICS:** LangGraph, Conditional Workflow  
**LEARNING OUTCOMES:** Understand what an iterative workflow is, how self-correction and reflection loops work, how to set maximum loop limits to prevent infinite loops, and how to build an agent that reviews and fixes its own work.

---

## What is an Iterative Workflow?

When a human writes an important document or writes code, they rarely get it 100% perfect on the first draft.
They write a draft, read it over, spot mistakes, rewrite it, and repeat until it is polished.

An **Iterative Workflow** brings this exact **generate $\to$ evaluate $\to$ refine loop** to AI!

```
         ┌────────────────────────────────────────┐
         │                                        │
         ▼                                        │ (If score < 8, loop back!)
[ Generator: Write Code ] ──> [ Evaluator: Run Tests ]
                                                  │
                                                  ▼ (If tests pass)
                                               [ END ]
```

Instead of accepting whatever the LLM spits out first, an **Evaluator / Critic** checks the quality. If it fails, the agent receives clear feedback and fixes its own mistakes in a loop!

---

## The Evaluator-Optimizer Pattern

The most popular iterative design pattern consists of two roles:
1. **The Generator (Worker):** Produces the draft or code.
2. **The Critic (Evaluator):** Inspects the work against specific standards (e.g., *"Did the code compile?"*, *"Is the tone polite?"*, *"Does it answer all user questions?"*).

If the Critic is satisfied $\implies$ Proceed to `END`.  
If the Critic finds flaws $\implies$ Send specific critique back to the Generator to try again!

---

## The Danger of Infinite Loops!

What happens if the model gets stuck on a difficult bug and keeps failing?
Without a guardrail, the agent will loop forever, burning money on API tokens!

**The Golden Rule:** Always maintain a `loop_count` variable in your state and enforce a **Maximum Retry Limit** (e.g. 3 or 5 tries). If the limit is reached, gracefully stop and ask a human for help.

---

## Minimal Python Example: Self-Correcting Code Writer

```python
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END

class CodeState(TypedDict):
    task: str
    code: str
    feedback: str
    iterations: int

# 1. Generator Node: Writes or refines code
def generate_code(state: CodeState):
    iters = state.get("iterations", 0) + 1
    # On first try it has a bug, on second try it fixes it
    if iters == 1:
        code = "def add(a, b): return a - b  # Bug!"
    else:
        code = "def add(a, b): return a + b  # Fixed!"
    return {"code": code, "iterations": iters}

# 2. Evaluator Node: Runs automated tests
def evaluate_code(state: CodeState):
    if "return a + b" in state["code"]:
        return {"feedback": "PASSED"}
    return {"feedback": "FAILED: addition test returned wrong answer."}

# 3. Router: Loop back if failed (up to 3 tries)
def should_continue(state: CodeState) -> Literal["generate", END]:
    if state["feedback"] == "PASSED" or state["iterations"] >= 3:
        return END
    print(f"Test failed! Looping back to fix code (Attempt {state['iterations']})...")
    return "generate"

# Build Graph
builder = StateGraph(CodeState)
builder.add_node("generate", generate_code)
builder.add_node("evaluate", evaluate_code)

builder.add_edge(START, "generate")
builder.add_edge("generate", "evaluate")
builder.add_conditional_edges("evaluate", should_continue, {"generate": "generate", END: END})

app = builder.compile()
result = app.invoke({"task": "Write an addition function"})
print(f"\nFinal Code Output:\n{result['code']}\nTotal iterations: {result['iterations']}")
```

---

## Key Takeaways for Beginners

- **Iterative workflows** allow AI agents to critique and refine their own work in a loop.
- The **Evaluator-Optimizer** pattern dramatically reduces hallucinations and coding bugs.
- Always enforce a **maximum iteration limit** to prevent costly infinite loops.
